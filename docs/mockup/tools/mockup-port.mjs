import fs from 'node:fs';
import path from 'node:path';

/** Port the game's pure drawing and text builders (and the game's style.css) from src/web/ into docs/mockup/js/game-port.js and docs/mockup/css/game.css, so the mockup draws what the page draws: `node docs/mockup/tools/mockup-port.mjs` after changing them. */

const ROOT = path.resolve(import.meta.dirname, '..', '..', '..');
const MOCKUP = path.join(ROOT, 'docs/mockup');
const src = (p) => fs.readFileSync(path.join(ROOT, 'src/web', p), 'utf8');

function port(name, file, prelude = '', extra = []) {
  const code = src(file);
  const exports = [...code.matchAll(/^export (?:const|function|let) (\w+)/gm)].map((m) => m[1]);
  const body = code.split('\n').filter((l) => !/^import /.test(l)).join('\n').replace(/^export /gm, '').trim();
  const names = [...exports, ...extra];
  return `/** Ported from src/web/${file} (keep in step; generated, do not edit by hand): ${names.join(', ')}. */\nconst ${name} = (() => {\n${prelude}${body}\nreturn { ${names.join(', ')} };\n})();`;
}

const random = src('core/business/random.js');
const mulberry = random.slice(random.indexOf('function mulberry32'), random.indexOf('/** A seeded random in [0, 1) from text'));
const roadTest = src('features/game/business/road-test.js');
const num = (n) => roadTest.match(new RegExp(`export const ${n} = (\\d+);`))[1];

const breach = roadTest.slice(roadTest.indexOf('const BREACH'), roadTest.indexOf('/** The road the drive follows'));
const theory = roadTest.match(/^export const THEORY_TEXT = .*$/m)[0].replace('export ', '');
const causes = roadTest.slice(roadTest.indexOf('const CAUSES'), roadTest.indexOf('\n', roadTest.indexOf('const causeOf'))).replaceAll('export ', '').trim();
const road = `/** Ported from src/web/features/game/business/road-test.js (keep in step; generated, do not edit by hand): GAME_ROAD, THEORY_TEXT, THEORY_CAUSE, causeOf. */\nconst ROAD = (() => {\n${theory}\n${causes}\n${breach.replace('export ', '').trim()}\nreturn { GAME_ROAD, THEORY_TEXT, THEORY_CAUSE, causeOf };\n})();`;
const situations = [roadTest.match(/^const SITUATIONS = .*$/m)[0], roadTest.slice(roadTest.indexOf('export const isSituation'), roadTest.indexOf('\n}\n', roadTest.indexOf('export function windowOf')) + 2).replaceAll('export ', '').trim()].join('\n');
const gearAdvice = [...['GEAR_KMH', 'GEAR_SLACK'].map((n) => roadTest.match(new RegExp(`^export const ${n} = .*$`, 'm'))[0]),
  roadTest.slice(roadTest.indexOf('export function gearAdvice'), roadTest.indexOf('\n}\n', roadTest.indexOf('export function gearAdvice')) + 2)].join('\n').replaceAll('export ', '');
const blocks = [
  road,
  port('GARA', 'features/garage/business/game-unlocks.js', "const isTable = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);\nconst readMaps = (maps) => (isTable(maps) ? maps : {});\n"),
  port('MAP_ART', 'features/game/game-maps-art.js', `${mulberry.trim()}\n`),
  port('SPRITES', 'features/game/game-sprites.js', 'const { DEFAULTS, itemOf } = GARA;\n'),
  port('RUN_ART', 'features/game/game-art.js'),
  port('ROAD_ART', 'features/game/game-road-art.js'),
  port('TRAFFIC', 'features/game/game-traffic.js'),
  port('DRIVE', 'features/game/game-drive.js', `${['GAME_WINDOW', 'SCENE_LEAD', 'SURPRISE_LEAD', 'SETTLE_SECONDS', 'MOVE_OFF_GEAR'].map((n) => `const ${n} = ${num(n)};`).join('\n')}\nconst EDGE = 2;\n${situations}\n${gearAdvice}`, ['isSituation']),
];

fs.writeFileSync(path.join(MOCKUP, 'js/game-port.js'), `${blocks.join('\n')}\n`);
fs.writeFileSync(path.join(MOCKUP, 'css/game.css'), `/* Ported from src/web/features/game/style.css (keep in step). */\n${src('features/game/style.css').trim().replaceAll('background: var(--accent-fill); color: var(--bg);', 'background: var(--accent-fill); color: var(--on-accent);')}\n`);

/** Học bằng hình whole, pages and handlers too: `VISUAL_CTX` and `VISUAL_APP` put the mockup's state where the page looks for its own. */
const visual = (name, file, uses = '', extra = []) => port(name, `features/visual/${file}`, uses, extra);
const learn = src('features/learn/learn-page.js');
const stages = src('features/learn/business/stages.js');
const cut = (code, start) => code.slice(code.indexOf(start), code.indexOf('\n}\n', code.indexOf(start)) + 2).replace('export ', '');
const pageCode = src('features/visual/index.js').replace('export default {', 'const page = {').replace(/^ {2}css: .*\n/m, '');
const visualBlocks = [
  `/** What the page's Học bằng hình reads, from the mockup's state. */
const VISUAL_CTX = {
  ui: { get visual() { return S.visual; }, set visual(v) { S.visual = v; }, get learn() { return S.pickNow && { id: S.pickNow.id, chosen: S.pickNow.n }; } },
  progress: { weak: () => ({ learned: S.learned, lastAt: new Map(S.later.map((id, i) => [id, i + 1])) }), selectedRule: (m) => selectedRule(m) },
};
const VISUAL_APP = { ui: VISUAL_CTX.ui, ctx: VISUAL_CTX, module: () => mod(S.route.split('/')[2]), render: () => { custom(); render(); } };`,
  visual('VISUAL_SCENES', 'business/scenes.js'),
  visual('VISUAL_MOTION', 'business/motion.js'),
  visual('VISUAL_READ', 'business/readouts.js', 'const { SCENES } = VISUAL_SCENES;\nconst { turnAt, turnsOf } = VISUAL_MOTION;\n'),
  visual('VISUAL_RULES', 'business/visual.js', `const { READOUTS } = VISUAL_READ;\nconst isText = (value) => typeof value === 'string' && value.trim() !== '';\n${cut(stages, 'export function stageLeft')}\n`),
  visual('VISUAL_DRAW', 'figures/draw.js'),
  visual('VISUAL_SCENERY', 'figures/scenery.js', 'const { box, dot, line, n1, oval } = VISUAL_DRAW;\n'),
  visual('VISUAL_PAINT', 'figures/paint.js', `${mulberry.trim()}\n`),
  ...['car', 'lamps', 'drive', 'scene'].map((file) => visual(`VISUAL_${file.toUpperCase()}`, `figures/${file}.js`, 'const { arrow, beams, body, box, carBody, dot, grade, line, lit, n1, oval, RAD, rider, RIDES, ring, rolled, shadow, sideBody, sideCar, studio, text, trike, tube, wheel } = VISUAL_DRAW;\nconst { cloudShade, ground, house, landscape, pine, rain, trees } = VISUAL_SCENERY;\n' + { car: 'const { GEARS, STROKES, brakeState, clutchState, strokeAt, wheelAngles } = VISUAL_READ;\n', drive: 'const { SIGHTS, bendLimit, brakeHeat, doorHits, goesDown, holdsBend, launchAt, motoStop, seatState, sightStop } = VISUAL_READ;\n', scene: 'const { CENTRE, LENGTHS, RING, ROADS, frame, trailerAt } = VISUAL_MOTION;\nconst { SCENES } = VISUAL_SCENES;\n', lamps: '' }[file])),
  visual('VISUAL', 'view.js', `const { PLAYS, READOUTS } = VISUAL_READ;
const { sliderOf, sliderSay, sliderText, visualLessons } = VISUAL_RULES;
const FIGURES = { ...VISUAL_CAR.CAR_FIGURES, ...VISUAL_LAMPS.LAMP_FIGURES, ...VISUAL_DRIVE.DRIVE_FIGURES, ...VISUAL_SCENE.SCENE_FIGURES };
const questionOf = qById;
const askFriendButton = askBtn;
const questionHtml = (ctx, m, q, label) => globalThis.questionHtml(m, q, label);
const optionsHtml = (q, chosen, mode) => globalThis.optionsHtml(VISUAL_APP.module(), q, chosen, mode);
const askGoogleLink = (ctx, m, { question, chosen }) => \`<a class="btn" href="\${esc(askGoogleUrl(m, question, chosen))}" target="_blank" rel="noopener">Hỏi Google</a>\`;
${cut(learn, 'export function answeredHtml')}
${learn.match(/^export const answerForm = .*$/m)[0].replace('export ', '')}
`),
];
const pageBlock = `/** Ported from src/web/features/visual/index.js (keep in step; generated, do not edit by hand): page. */
const VISUAL_PAGE = (() => {
const { PLAYS, READOUTS } = VISUAL_READ;
const { glideStep, playStep, sliderOf, sliderSay, sliderText } = VISUAL_RULES;
const { figureHtml, playLabel, readoutHtml, visualListView, visualView } = VISUAL;
const { layPaints } = VISUAL_PAINT;
const $ = (id) => document.getElementById(id);
const route = () => S.route.slice(2).split('/');
const plainKey = () => false;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
${pageCode.split('\n').filter((l) => !/^import /.test(l)).join('\n').trim()}
return { page };
})();`;
fs.writeFileSync(path.join(MOCKUP, 'js/visual-port.js'), `${[...visualBlocks, pageBlock].join('\n')}\n`);
fs.writeFileSync(path.join(MOCKUP, 'css/visual.css'), `/* Ported from src/web/features/visual/style.css (keep in step). */\n${src('features/visual/style.css').trim()}\n`);
console.log('ported', blocks.length + visualBlocks.length + 1, 'blocks');
