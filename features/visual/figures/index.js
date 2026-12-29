import { CAR_FIGURES } from './car.js';
import { DRIVE_FIGURES } from './drive.js';
import { LAMP_FIGURES } from './lamps.js';
import { SCENE_FIGURES } from './scene.js';

/** Every figure of Học bằng hình by lesson id: `{ v, opt }` in, the inside of a 400×270 SVG out. Its keys are those of `READOUTS`. */
export const FIGURES = { ...CAR_FIGURES, ...DRIVE_FIGURES, ...LAMP_FIGURES, ...SCENE_FIGURES };
