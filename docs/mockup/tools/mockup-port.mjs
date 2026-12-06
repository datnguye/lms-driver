import fs from 'node:fs';
import path from 'node:path';

/** Port the game's pure drawing and text builders (and game.css) from src/web/ into docs/mockup/lms.html, so the mockup draws what the page draws: `node docs/mockup/tools/mockup-port.mjs` after changing them. */

const ROOT = path.resolve(import.meta.dirname, '..', '..', '..');
const FILE = path.join(ROOT, 'docs/mockup/lms.html');
const src = (p) => fs.readFileSync(path.join(ROOT, 'src/web', p), 'utf8');

function port(name, file, prelude = '', extra = []) {
  const code = src(file);
  const exports = [...code.matchAll(/^export (?:const|function|let) (\w+)/gm)].map((m) => m[1]);
  const body = code.split('\n').filter((l) => !/^import /.test(l)).join('\n').replace(/^export /gm, '').trim();
  const names = [...exports, ...extra];
  return `/** Ported from src/web/${file} (keep in step; generated, do not edit by hand): ${names.join(', ')}. */\nconst ${name} = (() => {\n${prelude}${body}\nreturn { ${names.join(', ')} };\n})();`;
}

const random = src('business/random.js');
const mulberry = random.slice(random.indexOf('function mulberry32'), random.indexOf('/** A seeded random in [0, 1) from text'));
const roadTest = src('business/road-test.js');
const num = (n) => roadTest.match(new RegExp(`export const ${n} = (\\d+);`))[1];

const breach = roadTest.slice(roadTest.indexOf('const BREACH'), roadTest.indexOf('/** The road the drive follows'));
const theory = roadTest.match(/^export const THEORY_TEXT = .*$/m)[0].replace('export ', '');
const causes = roadTest.slice(roadTest.indexOf('const CAUSES'), roadTest.indexOf('\n', roadTest.indexOf('const causeOf'))).replaceAll('export ', '').trim();
const road = `/** Ported from src/web/business/road-test.js (keep in step; generated, do not edit by hand): GAME_ROAD, THEORY_TEXT, THEORY_CAUSE, causeOf. */\nconst ROAD = (() => {\n${theory}\n${causes}\n${breach.replace('export ', '').trim()}\nreturn { GAME_ROAD, THEORY_TEXT, THEORY_CAUSE, causeOf };\n})();`;
const situations = [roadTest.match(/^const SITUATIONS = .*$/m)[0], roadTest.slice(roadTest.indexOf('export const isSituation'), roadTest.indexOf('\n}\n', roadTest.indexOf('export function windowOf')) + 2).replaceAll('export ', '').trim()].join('\n');
const blocks = [
  road,
  port('GARA', 'business/game-unlocks.js', "const isTable = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);\nconst readMaps = (maps) => (isTable(maps) ? maps : {});\n"),
  port('MAP_ART', 'presentation/game-maps-art.js', `${mulberry.trim()}\n`),
  port('SPRITES', 'presentation/game-sprites.js', 'const { DEFAULTS, itemOf } = GARA;\n'),
  port('RUN_ART', 'presentation/game-art.js'),
  port('ROAD_ART', 'presentation/game-road-art.js'),
  port('TRAFFIC', 'presentation/game-traffic.js'),
  port('DRIVE', 'presentation/game-drive.js', `${['GAME_WINDOW', 'SCENE_LEAD', 'SURPRISE_LEAD', 'SETTLE_SECONDS', 'MOVE_OFF_GEAR'].map((n) => `const ${n} = ${num(n)};`).join('\n')}\nconst EDGE = 2;\n${situations}\n`, ['isSituation']),
];

let html = fs.readFileSync(FILE, 'utf8');
const lines = html.split('\n');
const first = lines.findIndex((l) => /^const (ROAD|GARA|MAP_ART) = \(\(\) => \{/.test(l));
const start = lines.lastIndexOf('<script>', first);
const last = lines.findIndex((l, i) => i > first && l === '</script>');
lines.splice(start + 1, last - start - 1, ...blocks.join('\n').split('\n'));
html = lines.join('\n');

const cssStart = html.indexOf('/* Ported from src/web/assets/game.css (keep in step). */');
const cssEnd = html.indexOf('/* Ported from src/web/assets/game-hub.css');
html = `${html.slice(0, cssStart)}/* Ported from src/web/assets/game.css (keep in step). */\n${src('assets/game.css').trim().replaceAll('background: var(--accent-fill); color: var(--bg);', 'background: var(--accent-fill); color: var(--on-accent);')}\n${html.slice(cssEnd)}`;
fs.writeFileSync(FILE, html);
console.log('ported', blocks.length, 'blocks');
