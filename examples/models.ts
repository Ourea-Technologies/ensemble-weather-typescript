// Per-model breakdowns, the runs a forecast can pin, and a pinned run (Pro).
// Reads the key from OUREA_API_KEY and exits quietly without one.
import { Ourea, median } from 'ensemble-weather';

if (!process.env.OUREA_API_KEY) {
  console.log('models: set OUREA_API_KEY to a Pro key to run this example; skipping.');
  process.exit(0);
}

const ourea = new Ourea();

// Per-model statistics at every hour (`modelMeans`).
const forecast = await ourea.getForecast('or/mt-hood-meadows', { models: true });
const hour = forecast.series.timeseries?.[0];
console.log(`Temperature by model at ${String(hour?.validTime)}:`);
for (const m of hour?.modelMeans ?? []) {
  const t = m.temperature === undefined ? 'not served' : String(median(m.temperature));
  console.log(`  ${m.id}: ${t}`);
}

// The runs a forecast can pin, and what is served now. Await for one page;
// `for await` it for every run.
const runs = await ourea.getRuns();
console.log(`Served: ${String(runs.served?.initializedAt)}`);
for (const run of runs.items) console.log(`  available: ${run.initializedAt}`);

// A pinned historical run (served from its init). The run must still be
// available: pick one from the list above in your own code.
const pinned = await ourea.getForecast('or/mt-hood-meadows', { run: '2026-11-15T00:00:00Z' });
console.log(`Pinned run: ${pinned.modelRun.initializedAt}`);
