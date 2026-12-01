// Forecasts at every named elevation of a ski area. `elevations: 'all'` adds
// one full forecast per base, mid or summit point; name them instead
// (['base', 'summit']) to pay for fewer.
import { Ourea, median } from 'ensemble-weather';

const ourea = new Ourea();
const forecast = await ourea.getForecast('or/mt-hood-meadows', { elevations: 'all' });

console.log(`${forecast.location.name} at ${String(forecast.location.elevation)} m`);
for (const e of forecast.elevations ?? []) {
  const first = e.hourly?.[0];
  const t = first === undefined ? 'no hours' : `${String(median(first.ensemble.temperature))} now`;
  console.log(`  ${e.displayName ?? e.name} (${String(e.height)} m): ${t}`);
}
