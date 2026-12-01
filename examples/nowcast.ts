// The base forecast plus the live nowcast overlay. `nowcast: false` is the
// pure model forecast (cacheable for the whole cycle); current conditions with
// `include: ['nowcast_hours']` are the live band to lay over it.
import { Ourea, median } from 'ensemble-weather';

const ourea = new Ourea();

// Layer A: the base forecast, no live observations.
const base = await ourea.getForecast('or/mt-hood-meadows', { nowcast: false });
// Layer B: the observation-blended hours; for the valid times it covers, it wins over the base.
const live = await ourea.getCurrent('or/mt-hood-meadows', { include: ['nowcast_hours'] });

const overlay = new Map((live.nowcastHours ?? []).map((h) => [h.validTime, h]));
console.log(`${String(overlay.size)} nowcast hour(s) over run ${base.modelRun.initializedAt}`);
for (const hour of base.series.timeseries?.slice(0, 6) ?? []) {
  const shown = overlay.get(hour.validTime) ?? hour;
  const layer = overlay.has(hour.validTime) ? 'nowcast' : 'base';
  console.log(`  ${hour.validTime}  ${String(median(shown.ensemble.temperature))} (${layer})`);
}
