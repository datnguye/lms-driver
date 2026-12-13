/** module.json `simulator` for a C/D class: b's two rule sets with the 10-exercise numbering and the class's time, speed and gear-change numbers. */
const clone = (v) => JSON.parse(JSON.stringify(v));

/** b's exercise number for each C/D exercise number; bài 7 is b's 7 (ghép dọc, C1) or 8 (ghép ngang, C, D1, D2, D). */
const fromB = (park) => ({ 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: park === 'reverse' ? 7 : 8, 8: 9, 9: 10, 10: 11 });

function rule(bRule, k) {
  const map = fromB(k.park);
  const r = clone(bRule);
  r.minutes = k.minutes;
  r.speedLimit = k.speed;
  r.automatic = null;
  for (const f of r.general) {
    if (f.id === 'speed') Object.assign(f, { text: `Quá ${k.speed} km/h`, limit: { kmh: k.speed }, exempt: [9] });
    if (f.id === 'overtime') Object.assign(f, { text: `Tổng thời gian quá ${k.minutes} phút`, limit: { seconds: k.minutes * 60 } });
  }
  r.exercises = Object.entries(map).map(([no, bNo]) => {
    const e = clone(bRule.exercises.find((x) => x.no === bNo));
    e.no = Number(no);
    if (e.id === 'gearChange') {
      for (const f of e.faults) {
        if (f.id === 'gear') f.text = 'Không lên số 3 hoặc về số 2 đúng đoạn';
        if (f.id === 'gearSpeed') Object.assign(f, { text: `Không vượt ${k.speed} km/h rồi giảm đúng đoạn`, limit: { kmh: k.speed } });
      }
    }
    return e;
  });
  return { id: r.id, name: r.name, effective: r.effective, source: r.source, minutes: r.minutes, start: r.start, passMark: r.passMark, speedLimit: r.speedLimit, automatic: r.automatic, stopTolerance: r.stopTolerance, amber: r.amber, general: r.general, extra: r.extra, exercises: r.exercises };
}

/** The voice block: b's lines, names renumbered (next-N files copied from b's, see voiceFiles). */
function voice(bVoice, k) {
  const map = fromB(k.park);
  const v = clone(bVoice);
  v.names = Object.fromEntries(Object.entries(map).filter(([no]) => no !== '1').map(([no, bNo]) => [no, bVoice.names[bNo]]));
  return v;
}

/** Which b/voice file each C/D voice file is a copy of (same text, same car number 17). */
export function voiceFiles(k) {
  const map = fromB(k.park);
  const own = ['welcome', 'start', 'pass', 'fail', 'fault-line', 'fault-stopShort', 'fault-timeout30', 'fault-speedChange'].map((f) => [f, f]);
  return Object.fromEntries([...own, ...Object.entries(map).filter(([no]) => no !== '1').map(([no, bNo]) => [`next-${no}`, `next-${bNo}`])]);
}

export function simulator(id, k, b) {
  return { name: `Sa hình hạng ${k.name}`, beta: true, courses: [{ id: 'mau', file: 'course.json' }], voice: voice(b.voice, k), rules: b.rules.map((r) => rule(r, k)) };
}
