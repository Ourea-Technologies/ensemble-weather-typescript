// Plumes: every ensemble member, every hour. The cacheable plume request:
// members over the whole Free horizon (240 h), base layer only (no nowcast),
// no daily rows.
import { Ourea } from 'ensemble-weather';

const ourea = new Ourea({ units: 'imperial' });
const forecast = await ourea.getForecast('or/mt-hood-meadows', {
  members: true,
  maxHours: 240,
  nowcast: false,
  daily: false,
});

const hours = forecast.series.timeseries ?? [];
console.log(
  `${forecast.location.name}: ${String(hours.length)} hours from run ${forecast.modelRun.initializedAt}, ${String(forecast.modelRun.totalMembers)} members`,
);
// Members come on the grid's 6-hourly steps. Anonymous and Free callers get
// them as one unlabelled pool (membersView 'pool'); Pro gets them by model.
const steps = hours.filter((h) => h.members !== undefined);
console.log(`${String(steps.length)} member steps, view ${String(forecast.membersView)}`);
const step = steps[0];
for (const group of step?.members ?? []) {
  const temps = group.items.slice(0, 8).map((m) => String(m.temperature));
  console.log(
    `  ${String(step?.validTime)} ${group.id}, ${String(group.items.length)} members: ${temps.join(', ')}, ...`,
  );
}
