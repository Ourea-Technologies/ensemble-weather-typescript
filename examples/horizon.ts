// Choosing the horizon: maxHours, maxDays and includePast. maxHours counts
// from the current hour and is clamped to the tier (Free 240, Pro 360);
// `applied` says what was served.
import { Ourea } from 'ensemble-weather';

const ourea = new Ourea();

// The whole Free horizon: the current hour plus the next 240.
const long = await ourea.getForecast('or/mt-hood-meadows', { maxHours: 240 });
console.log(
  `maxHours 240: ${String(long.series.timeseries?.length)} hours, applied ${JSON.stringify(long.applied)}`,
);

// Three local days of daily rows, whatever maxHours is.
const days = await ourea.getForecast('or/mt-hood-meadows', { maxDays: 3 });
console.log(`maxDays 3: ${String(days.series.daily?.length)} daily rows`);

// From the run's init instead of now, past hours included.
const past = await ourea.getForecast('or/mt-hood-meadows', { includePast: true, maxHours: 48 });
const first = past.series.timeseries?.[0];
console.log(
  `includePast: first hour ${String(first?.validTime)} (lead ${String(first?.leadTimeHours)} h), run ${past.modelRun.initializedAt}`,
);
