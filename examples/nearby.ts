// The nearest locations to a named location, and to a coordinate. Nearest
// first; a location is never one of its own neighbours.
import { Ourea } from 'ensemble-weather';

const ourea = new Ourea();

// The five nearest public locations to Mt. Hood Meadows (default 3, at most 20).
const near = await ourea.getNearby('or/mt-hood-meadows', { limit: 5 });
console.log(`Nearest to ${near.origin.name}:`);
for (const place of near.items) {
  console.log(`  ${place.state}/${place.slug}  ${place.name}, ${String(place.distanceKm)} km`);
}

// The nearest locations to a coordinate (no credentials needed).
const point = await ourea.getPointNearby({ lat: 45.33, lon: -121.66 });
console.log(`Nearest to ${String(point.lat)}, ${String(point.lon)}:`);
for (const place of point.items) {
  console.log(`  ${place.state}/${place.slug}  ${place.name}, ${String(place.distanceKm)} km`);
}
