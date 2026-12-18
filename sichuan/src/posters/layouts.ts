import type {PosterLayout} from './DayPoster';
// Per-day tuning so every full schedule fits one 4:5 poster without dropping below 25px body text.
export const POSTER_LAYOUTS: Record<number, Partial<PosterLayout>> = {
  1: {thumbs: 3, thumbW: 128}, 2: {}, 3: {}, 4: {}, 5: {}, 6: {}, 7: {thumbs: 3, thumbW: 128}, 8: {thumbs: 1},
};
