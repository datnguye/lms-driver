import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLAYS, READOUTS, bendLimit, brakeHeat, doorHits, holdsBend, launchAt, sightStop, stopMetres, wheelAngles } from '../../../../../src/web/features/visual/business/readouts.js';

const CASES = [
  ['engine', { v: 0, opt: 'petrol' }, '1. Nạp|vòng thứ 1|bugi'], ['engine', { v: 400, opt: 'diesel' }, '3. Nổ|vòng thứ 2|tự cháy'],
  ['oil', { v: 50, opt: 'first' }, 'chưa biết'], ['oil', { v: 10, opt: 'wiped' }, 'Thiếu dầu'], ['oil', { v: 50, opt: 'wiped' }, 'Đúng mức'], ['oil', { v: 90, opt: 'wiped' }, 'Thừa dầu'],
  ['drive', { v: 0, opt: '1' }, '145 vòng/phút|nối'], ['drive', { v: 0, opt: 'R' }, 'quay lùi'], ['drive', { v: 0, opt: 'N' }, 'không được kéo'], ['drive', { v: 50, opt: 'N' }, 'không được kéo|đang trượt'], ['drive', { v: 50, opt: '1' }, 'bắt đầu kéo'], ['drive', { v: 90, opt: '1' }, 'không được kéo|ngắt'],
  ['steer', { v: 0, opt: 'ok' }, 'thẳng|thẳng|nhẹ'], ['steer', { v: 360, opt: 'fail' }, '27°|22°|nặng'],
  ['brake', { v: 0, opt: 'none' }, 'đang lăn|còn lái|tắt'], ['brake', { v: 40, opt: 'none' }, 'chậm lại|còn lái|sáng'], ['brake', { v: 90, opt: 'none' }, 'bó cứng|không ăn lái'], ['brake', { v: 90, opt: 'abs' }, 'vẫn lăn|còn lái'],
  ['power', { opt: 'off' }, 'đang cấp điện|chưa làm việc|cạn dần'], ['power', { opt: 'run' }, 'được nạp|nuôi cả xe|không sao'],
  ['crash', { v: 0, opt: 'glass' }, 'nhiều lớp'], ['crash', { v: 0, opt: 'none' }, 'chưa bị giữ|chưa động'], ['crash', { v: 80, opt: 'none' }, 'lao về phía trước|vô lăng'], ['crash', { v: 80, opt: 'belt' }, 'giữ trên ghế|một đoạn'], ['crash', { v: 80, opt: 'both' }, 'giữ trên ghế|túi khí'],
  ['lamps', { opt: 'temp' }, 'quá nóng|Không mở nắp'], ['road', { opt: 'age' }, '25 năm'], ['dash', { opt: 'oil' }, 'Áp suất dầu|tắt máy'],
  ['seat', { v: 0, opt: 'seat' }, 'quá sát'], ['seat', { v: 50, opt: 'seat' }, 'vừa'], ['seat', { v: 90, opt: 'seat' }, 'quá xa'], ['seat', { v: 0, opt: 'hands' }, '9 đến 10|2 đến 4'], ['seat', { v: 0, opt: 'pedals' }, 'phanh và ga|không dùng'], ['seat', { v: 0, opt: 'handbrake' }, 'khóa hãm'],
  ['launch', { v: 0, opt: 'manual' }, 'đạp hết côn|đứng yên'], ['launch', { v: 90, opt: 'manual' }, 'nhả hết côn|đang lăn'], ['launch', { v: 80, opt: 'rush' }, 'đứng im|chết máy'], ['launch', { v: 20, opt: 'auto' }, 'phanh chân|đứng yên'],
  ['hill', { v: 20, opt: 'high' }, 'yếu dần'], ['hill', { v: 100, opt: 'low' }, 'còn mát|ghìm nhiều'], ['hill', { v: 80, opt: 'high' }, 'đang nóng lên|ghìm ít'], ['hill', { v: 100, opt: 'neutral' }, 'quá nóng|không ghìm'],
  ['curve', { v: 50, opt: 'dry' }, 'bám đường|60 km/h'], ['curve', { v: 50, opt: 'mud' }, 'văng ra ngoài|30 km/h'],
  ['rough', { v: 40, opt: 'ditch' }, 'bánh trước'], ['rough', { v: 50, opt: 'water' }, 'đều ga'],
  ['sight', { v: 40, opt: 'near' }, '✓ kịp|50 m'], ['sight', { v: 80, opt: 'near' }, 'không kịp|50 m'],
  ['door', { v: 0, opt: 'bike' }, 'đang tới gần|đóng'], ['door', { v: 30, opt: 'bike' }, 'đang tới gần|hé'], ['door', { v: 90, opt: 'bike' }, 'đâm vào cửa|rộng'], ['door', { v: 90, opt: 'clear' }, 'không có|rộng'],
  ['moto', { v: 40, opt: 'front' }, 'm|bó cứng'],
  ['prior', { v: 0, opt: 'fire' }, 'chưa xe nào|kéo thanh'], ['prior', { v: 20, opt: 'fire' }, 'chữa cháy'], ['light', { v: 50, opt: 'left' }, 'và|.|xe khách'], ['light', { v: 0, opt: 'left' }, 'chưa xe nào|.|Phải dừng.*xe khách'],
  ['rail', { v: 50, opt: 'train' }, '.|.'], ['ban', { opt: 'left' }, '.'],
];
for (const [id, state, want] of CASES) {
  test(`${id} ${JSON.stringify(state)} says ${want}`, () => {
    const said = READOUTS[id](state).map((pair) => pair.join(': '));
    want.split('|').forEach((part, i) => assert.match(said[i], new RegExp(part), `${said}`));
  });
}

test('the inner wheel turns more than the outer one, and more grip or less speed stops sooner', () => {
  const { inner, outer } = wheelAngles(-450);
  assert.ok(inner > outer && outer > 0);
  assert.ok(stopMetres(50, 0.7) < stopMetres(50, 0.4) && stopMetres(40, 0.7) < stopMetres(50, 0.7));
  assert.ok(sightStop({ v: 50, opt: 'fog' }) > sightStop({ v: 50, opt: 'near' }));
  assert.ok(bendLimit('dry') > bendLimit('wet') && bendLimit('wet') > bendLimit('mud') && holdsBend({ v: 20, opt: 'mud' }));
});

test('the pedals move between the steps of moving off; the brakes stay cool going up; an empty road hits nobody', () => {
  assert.deepEqual(launchAt({ v: 37.5, opt: 'manual' }), { clutch: 100, brake: 50, gas: 15, hand: 0, went: 0 });
  assert.equal(launchAt({ v: 0, opt: 'auto' }).brake, 100);
  assert.equal(brakeHeat({ v: 40, opt: 'neutral' }), 0);
  assert.equal(doorHits({ v: 90, opt: 'clear' }), false);
});

test('only what has a readout plays', () => assert.ok(Object.keys(PLAYS).every((id) => id in READOUTS)));
