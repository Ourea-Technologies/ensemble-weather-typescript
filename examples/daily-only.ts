// Daily summaries only: the cheap request for daily views. `hourly: false`
// serves the daily rows and the snow outlook without computing any hourly point.
import { Ourea, range } from 'ensemble-weather';

const ourea = new Ourea();
// Seven local days, no hourly series.
const forecast = await ourea.getForecast('or/mt-hood-meadows', { hourly: false, maxDays: 7 });

console.log(`${forecast.location.name}, daily (${forecast.units}):`);
for (const day of forecast.series.daily ?? []) {
  const snow = day.totalSnowfall === undefined ? undefined : range(day.totalSnowfall, 'p10', 'p90');
  console.log(
    `  ${day.date}  ${day.conditionText}: high ${String(day.high.p50)}, low ${String(day.low.p50)}` +
      (snow === undefined ? '' : `, snow ${String(snow.low)} to ${String(snow.high)}`),
  );
}
const outlook = forecast.series.snowOutlook;
if (outlook !== undefined) console.log(`Snow, next 7 days: ${String(outlook.next7d)}`);
