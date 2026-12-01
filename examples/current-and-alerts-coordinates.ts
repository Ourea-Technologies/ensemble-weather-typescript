// Current conditions and active alerts at coordinates (Pro): the same bodies
// as the named-location calls, for any point. Reads the key from
// OUREA_API_KEY and exits quietly without one.
import { Ourea } from 'ensemble-weather';

if (!process.env.OUREA_API_KEY) {
  console.log(
    'current-and-alerts-coordinates: set OUREA_API_KEY to a Pro key to run this example; skipping.',
  );
  process.exit(0);
}

const ourea = new Ourea();
const point = { lat: 45.33, lon: -121.71 };
const [current, alerts] = await Promise.all([
  ourea.getPointCurrent(point),
  ourea.getPointAlerts(point),
]);

if (current.now === null) {
  console.log('No current conditions are available right now.');
} else {
  const c = current.now;
  console.log(
    `${current.location.name} now: ${String(c.temperature)} (${current.units}), ${c.text}, source ${c.source}`,
  );
}
console.log(`${String(alerts.count)} active alert(s)`);
for (const alert of alerts.items)
  console.log(`  ${alert.severity}: ${alert.headline} (until ${alert.expires})`);
