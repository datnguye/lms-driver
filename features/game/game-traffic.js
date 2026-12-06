/**
 * Xe cùng chiều in Chạy Bằng Lái: decoration only, never a rule or a fault. Cars and motorbikes of the same direction come from behind (or from ahead when the learner is faster) and pass
 * in a lane that is free: never the learner's lane, the oncoming car's lane or the lane of the car to overtake; they move over when their lane is taken, keep their distance in a lane,
 * and wait before the line of a traffic light, a crossing, a give-way line or a hazard that is not over yet. Pure but for `stepTraffic` updating its list in place.
 */

const BEHIND = 40;
const AHEAD = 110;
const GAP = 10;
const HOLD = new Set(['light', 'pedestrian', 'minorRoad', 'hazard']);
const STOP_BEFORE = 5;
const LANE_SPEED = 1.6;
const LANES = 3;
const COLOURS = 5;

/** A new traffic list for a run, its own seeded `random`. */
export const newTraffic = (random) => ({ cars: [], wait: 1.5, random });

/** The lanes no passing car may be in now: the learner's, lane 0 while a car comes the other way, the lane of the car to overtake. */
export function blockedLanes(drive, events) {
  const blocked = new Set([drive.lane]);
  for (const event of events) {
    if (event.done) continue;
    if (event.id === 'oncoming') blocked.add(0);
    if (event.id === 'overtake' && event.lane !== undefined) blocked.add(event.lane);
  }
  return blocked;
}

/** The free lane nearest `lane`, or `lane` when every lane is taken. */
export function freeLane(lane, blocked) {
  for (const delta of [0, 1, -1, 2, -2]) {
    const each = lane + delta;
    if (each >= 0 && each < LANES && !blocked.has(each)) return each;
  }
  return lane;
}

/** The metre a car must not pass: before the next line that holds it, or behind the next car in its lane (a little closer while that car moves on, never nearer than `GAP` once settled). */
function limitOf(car, cars, events) {
  let limit = Infinity;
  for (const event of events) {
    if (HOLD.has(event.id) && !event.done && event.line - STOP_BEFORE >= car.metre - 1) limit = Math.min(limit, event.line - STOP_BEFORE);
  }
  for (const other of cars) {
    if (other !== car && other.lane === car.lane && other.metre > car.metre) limit = Math.min(limit, other.metre - GAP + other.speed * 0.3);
  }
  return limit;
}

function spawn(traffic, drive, blocked) {
  const { random } = traffic;
  traffic.wait = 2.5 + random() * 4;
  const cruise = 9 + random() * 5;
  const lane = freeLane(Math.floor(random() * LANES), blocked);
  const behind = drive.speed / 3.6 < cruise - 1;
  const metre = drive.distance + (behind ? -BEHIND + 2 : AHEAD - 2);
  const kind = random() < 0.45 ? 'bike' : 'car';
  const colour = Math.floor(random() * COLOURS);
  if (blocked.has(lane) || traffic.cars.some((car) => car.lane === lane && Math.abs(car.metre - metre) < GAP * 1.5)) return;
  traffic.cars.push({ metre, lane, x: lane, speed: behind ? cruise : Math.max(0, drive.speed / 3.6 - 3), cruise: behind ? cruise : Math.max(0, drive.speed / 3.6 - 3), kind, colour });
}

/** Move the traffic on by `dt` seconds around `drive`, with `events` the scenery list on the road (`sceneryOf`). */
export function stepTraffic(traffic, drive, events, dt) {
  const blocked = blockedLanes(drive, events);
  traffic.wait -= dt;
  if (traffic.wait <= 0) spawn(traffic, drive, blocked);
  const { cars } = traffic;
  for (let i = cars.length - 1; i >= 0; i -= 1) {
    const car = cars[i];
    if (!blocked.has(car.lane)) continue;
    car.lane = freeLane(car.lane, blocked);
    if (blocked.has(car.lane) || (car.lane !== car.x && Math.abs(car.metre - drive.distance) < GAP)) cars.splice(i, 1);
  }
  for (const car of cars) {
    const room = limitOf(car, cars, events) - car.metre;
    car.speed = Math.max(0, Math.min(car.cruise, room * 2));
    car.metre += car.speed * dt;
    const step = LANE_SPEED * dt;
    car.x += Math.max(-step, Math.min(step, car.lane - car.x));
  }
  for (let i = cars.length - 1; i >= 0; i -= 1) {
    const ahead = cars[i].metre - drive.distance;
    if (ahead > AHEAD || ahead < -BEHIND - 5) cars.splice(i, 1);
  }
  return traffic;
}
