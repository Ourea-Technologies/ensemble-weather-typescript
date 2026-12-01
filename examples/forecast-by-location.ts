// The forecast for a named location: its state and slug. The default request
// is the current hour plus the next 24, metric, with the daily rows.
import { Ourea, range } from 'ensemble-weather';

const ourea = new Ourea();
// GET /api/v1/locations/or/mt-hood-meadows (or pass { state: 'or', slug: 'mt-hood-meadows' }).
const forecast = await ourea.getForecast('or/mt-hood-meadows');

console.log(
  `${forecast.location.name}, run ${forecast.modelRun.initializedAt} (${forecast.units})`,
);
for (const hour of forecast.series.timeseries?.slice(0, 6) ?? []) {
  const t = range(hour.ensemble.temperature, 'p10', 'p90');
  console.log(
    `  ${hour.validTime}  ${String(t?.low)} to ${String(t?.high)}  ${hour.conditionText}`,
  );
}
for (const day of forecast.series.daily?.slice(0, 3) ?? []) {
  console.log(
    `  ${day.date}  high ${String(day.high.p50)}, low ${String(day.low.p50)}  ${day.conditionText}`,
  );
}
