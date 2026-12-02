// A forecast at coordinates with an elevation, with a free API key (1,000
// coordinate forecasts a month). Make one at https://oureawx.com/account and
// export it as OUREA_API_KEY; without one this example says so and exits 0.
import { Ourea, median } from 'ensemble-weather';

const apiKey = process.env.OUREA_API_KEY; // free API key, 1,000 coordinate forecasts a month
if (!apiKey) {
  console.log('point-forecast: set OUREA_API_KEY to your free API key to run this example.');
  process.exit(0);
}

const ourea = new Ourea({ apiKey });
const forecast = await ourea.getPointForecast(
  { lat: 45.3311, lon: -121.6649, elevationM: 1661 },
  { maxHours: 48 },
);

console.log(
  `Resolved to ${String(forecast.point?.lat)}, ${String(forecast.point?.lon)} at ${String(forecast.point?.elevation)} m`,
);
for (const hour of forecast.series.timeseries?.slice(0, 6) ?? []) {
  console.log(
    `  ${hour.validTime}  median ${String(median(hour.ensemble.temperature))} ${forecast.units}  ${hour.conditionText}`,
  );
}
