// Location info from the catalog (beta): one location's row with its
// elevations, photos, webcams and nearby stations; one page of the Oregon
// catalog; then the same for observation stations.
import { Ourea } from 'ensemble-weather';

const ourea = new Ourea();

// One location's catalog detail (an open route: sent without the key).
const meadows = await ourea.getCatalogLocation('mt-hood-meadows');
console.log(`${meadows.name} (${meadows.type}), ${String(meadows.elevationM)} m`);
for (const e of meadows.elevations) console.log(`  elevation ${e.label}: ${String(e.heightM)} m`);
console.log(
  `  ${String(meadows.webcams.length)} webcam(s), ${String(meadows.photos.length)} photo(s)`,
);
for (const s of meadows.nearbyStations) console.log(`  station ${s.slug} (${s.network})`);

// Catalog locations in Oregon, 20 to a page. Await it for one page; iterate it
// with `for await` to follow nextCursor through the rest.
const page = await ourea.listCatalogLocations({ admin1: 'US-OR' });
console.log(
  `Oregon: ${String(page.items.length)} locations, next cursor ${String(page.nextCursor)}`,
);

// Observation stations in Oregon, then one station's detail by a slug the list returned.
const stations = await ourea.listCatalogStations({ admin1: 'US-OR' });
console.log(`Oregon: ${String(stations.items.length)} stations on the first page`);
const first = stations.items[0];
if (first !== undefined) {
  const station = await ourea.getCatalogStation(first.slug);
  console.log(
    `${station.slug}: ${station.name}, ${String(station.network)}, ${String(station.elevationM)} m`,
  );
}
