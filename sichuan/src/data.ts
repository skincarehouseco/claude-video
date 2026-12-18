import itinerary from '../data/itinerary.json';
import sources from '../data/photo_sources.json';
import assign from '../data/photo_assignments.json';
import type {IconName} from './components/Icons';

export type Row = {time: string; activity: string; transport: string[]; conditional?: boolean};
export type Highlight = {time: string; text: string; icon: IconName; tag?: string};
export type Day = {
  day: number; weekday: string; date: string; dateShort: string; title: string; theme: string;
  schedule: Row[]; hotel: string | null; hotelNameNote?: string; night: string | null; footer?: string;
  note: string; conditionNote?: string;
  video: {location: string; highlights: Highlight[]; special: string; transport: string[]};
};
export type Photo = {file: string; place: string; author: string; license: string; source: string; illustrative?: boolean; season?: string; focus?: string};

export const TRIP = itinerary.trip;
export const ACCOM = itinerary.accommodation;
export const DAYS = itinerary.days as unknown as Day[];
export const ESSENTIALS = itinerary.essentials;
export const OPTIONALS = itinerary.optionalActivities;
export const PHOTOS = sources as unknown as Record<string, Photo>;
export const DAY_PHOTOS = assign.days as unknown as Record<string, {hero: string; support: string[]; video: string[]}>;
export const COVER = assign.cover as {hero: string; highlights: {photo: string; label: string; day: string}[]};
export const ESSENTIALS_PHOTO = assign.essentials as string;
export const VIDEO_PHOTOS = assign.video as {intro: string; map: string; outro: string[]};

export const creditLine = (ids: string[]) =>
  'Photos: ' + ids.map((id) => {
    const p = PHOTOS[id];
    return `${p.place} – ${p.author}, ${p.license}${p.illustrative ? ' (illustrative)' : ''}${p.season ? ` (${p.season} photo)` : ''}`;
  }).join(' · ');
