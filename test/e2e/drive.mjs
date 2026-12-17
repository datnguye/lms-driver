import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { GAME_ROAD, gameRoad } from '../../src/web/features/game/business/road-test.js';

/** A careful learner for the Chạy Bằng Lái e2e journeys: on the page's fake clock it reads the command bubble and the dashboard, does what each command or situation asks, and judges each Đúng/Sai gate. */

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const DATA = path.resolve(ROOT, process.env.LMS_DATA ?? '../lms-data');
const WAITS = ['light', 'pedestrian', 'minorRoad'];
const read = (...parts) => JSON.parse(fs.readFileSync(path.join(DATA, ...parts), 'utf8'));

/** Bộ câu biển báo, the same for every module. */
export const SIGNS = read('signs.json');

/** What the learner needs of module `id` under rule set `rule` (its id): the names of the commands and situations of the road the game drives (`gameRoad`), the gear the start asks for. */
export function course(id, rule) {
  const module = read(id, 'module.json');
  const road = module.rules.find((r) => r.id === rule)?.road;
  const driven = gameRoad(road ?? GAME_ROAD);
  const events = [...driven.commands, ...driven.situations];
  return { road, idOf: (name) => events.find((e) => e.name === name)?.id ?? null, startGear: road?.commands[0].gear ?? 1 };
}

/** Stop the page's fake clock where it is now (a few seconds on), so game time moves only by `page.clock.runFor`: the installed clock would otherwise flow with real time between steps and a slow machine would drive late. */
export async function freeze(page) {
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 5000);
}

/** The sign on the board, the statement shown about it (1-based, verbatim) and the gate of the right judgement: 1 (Đúng) when the statement is true, else 2 (Sai). */
export async function boardTruth(page) {
  const text = await page.textContent('.game-shown-text');
  const image = await page.getAttribute('.game-board .game-sign', 'src');
  const sign = SIGNS.find((each) => image.endsWith(`signs/${each.image}`));
  const shown = sign.statements.findIndex((statement) => statement.text === text) + 1;
  assert.ok(shown, `${sign.id}: the board shows one of the sign's statements verbatim`);
  return { sign, shown, truth: sign.statements[shown - 1].right ? 1 : 2 };
}

/** Judge the gate on the board right or wrong by key, twice (pick, go). */
export async function judgeGate(page, right) {
  const { truth } = await boardTruth(page);
  const key = String(right ? truth : 3 - truth);
  await page.keyboard.press(key);
  await page.keyboard.press(key);
}

/** The page as the learner sees it. */
export const glance = (page) => page.evaluate(() => {
  const $ = (id) => document.getElementById(id);
  const cmd = $('game-cmd');
  return {
    kmh: Number($('game-kmh')?.textContent ?? 0),
    gear: $('game-gear')?.textContent ?? '',
    ahead: Boolean(cmd && !cmd.hidden && cmd.classList.contains('ahead')),
    cmd: cmd && !cmd.hidden && !cmd.classList.contains('idle') && !cmd.classList.contains('ahead') ? { name: cmd.querySelector('b')?.textContent, m: Number(cmd.querySelector('.game-cmd-m b')?.textContent ?? 0), dir: cmd.querySelector('.game-cmd-dir')?.textContent ?? '' } : null,
    gate: Boolean(document.querySelector('#game-board:not([hidden]) #game-go')),
    over: Boolean(document.querySelector('.game-over')) || !document.querySelector('.game-play'),
  };
});

/**
 * Drive on the fake clock until `done(glance)` or the end: obey every command and situation (`skip` lists the ids to ignore, to commit their faults), judge every gate with `right(n)` (n from 1),
 * `step` ms of game time between looks near a stop line (more elsewhere), `react()` ms of game time before acting on each new command, situation or gate (a person's reaction). Returns the last glance.
 */
export async function obey(page, { idOf, startGear }, { right = () => true, skip = [], done = () => false, step = 100, limit = 20000, react = () => 0 } = {}) {
  let lane = 2;
  let blinker = null;
  let gates = 0;
  let seen = '';
  let handled = '';
  const press = async (key, times = 1) => { for (let i = 0; i < times; i += 1) await page.keyboard.press(key); };
  const run = (ms) => page.clock.runFor(ms);
  const signal = async (side) => { if (blinker !== side) { await press(side === 'left' ? 'q' : 'e'); blinker = side; } };
  const unsignal = async () => { if (blinker) { await press(blinker === 'left' ? 'q' : 'e'); blinker = null; } };
  const toLane = async (target) => { while (lane !== target) { await press(lane > target ? 'ArrowLeft' : 'ArrowRight'); lane += lane > target ? -1 : 1; await run(1700); } };
  const stop = async () => {
    await page.keyboard.down(' ');
    for (let i = 0; i < 60 && (await glance(page)).kmh > 0; i += 1) await run(50);
    await page.keyboard.up(' ');
  };
  const tap = async () => { await page.keyboard.down(' '); await run(100); await page.keyboard.up(' '); };
  const moveOff = async () => { await press('ArrowDown', 5); await press('ArrowUp', 2); };
  const keepRight = async () => { if (!lane) { await signal('right'); await press('ArrowRight'); lane = 1; await unsignal(); } };
  const swerve = async (side) => {
    const [out, back] = side === 'left' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    await signal(side);
    await press(out);
    await signal(side === 'left' ? 'right' : 'left');
    await press(back);
    await unsignal();
  };
  await run(50);
  for (let i = 0; i < limit; i += 1) {
    const now = await glance(page);
    if (now.over || done(now)) return now;
    if (now.gate) {
      const board = await page.textContent('#game-qn');
      if (!(await page.$('.game-verdict')) && board !== seen) {
        seen = board;
        gates += 1;
        await run(react());
        const said = right(gates);
        if (said !== null) await judgeGate(page, said);
      }
      await run(step);
      continue;
    }
    const id = now.cmd && idOf(now.cmd.name);
    if (now.ahead) await signal('right');
    if (!now.cmd) {
      if (now.kmh === 0 && handled) await moveOff();
      if (!handled && !now.kmh) { await press('ArrowUp', 2); handled = 'go'; }
      await run(step * 3);
      continue;
    }
    const key = `${now.cmd.name}:${now.cmd.dir}`;
    const first = key !== handled;
    handled = key;
    if (skip.includes(id)) { await run(step); continue; }
    if (first) await run(react());
    if (id === 'start' && first) { await press('b'); await signal('left'); await press('k'); await press('ArrowUp', startGear); }
    else if (id === 'start' && now.kmh && now.cmd.m <= 5) await unsignal();
    else if (id === 'gearUp' && first) await press('ArrowUp');
    else if (id === 'gearDown' && first) await press('ArrowDown');
    else if (WAITS.includes(id) && now.kmh) {
      const v = now.kmh / 3.6;
      if (now.cmd.m <= (v * v) / 16 + v * 0.2 + 2) await stop();
    } else if (WAITS.includes(id) && !now.kmh) {
      while ((await glance(page)).cmd?.name === now.cmd.name) await run(250);
      await moveOff();
    } else if (id === 'oncoming' && first) { await tap(); await keepRight(); await run(1700); }
    else if (id === 'overtake' && first) { await press('h'); await swerve('left'); }
    else if (id === 'laneChange' && first) {
      await swerve(now.cmd.dir.includes('trái') ? 'left' : 'right');
    } else if ((id === 'turnLeft' || id === 'turnRight') && first) {
      await tap();
      await signal(id === 'turnLeft' ? 'left' : 'right');
      await toLane(id === 'turnLeft' ? 0 : 2);
      blinker = null;
    } else if ((id === 'hazard' || id === 'finish') && first) {
      await signal('right');
      if (id === 'finish') await press('ArrowDown');
      await toLane(2);
      await run(400);
      await stop();
      await press('ArrowDown', 5);
      await press('k');
      if (id === 'hazard') await press('z');
      if (id === 'hazard') await press('t');
      while ((await glance(page)).cmd?.name === now.cmd.name) await run(250);
      if (id === 'hazard') { await press('k'); await press('z'); await unsignal(); await press('ArrowUp', 2); }
    }
    await run(WAITS.includes(id) ? step : step * 2);
  }
  return glance(page);
}
