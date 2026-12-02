# ensemble-weather

Official TypeScript/JavaScript SDK for the [Ourea](https://oureawx.com) probabilistic weather API.

[![CI](https://github.com/Ourea-Technologies/ensemble-weather-typescript/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Ourea-Technologies/ensemble-weather-typescript/actions/workflows/ci.yml?query=branch%3Amain)
[![Security](https://github.com/Ourea-Technologies/ensemble-weather-typescript/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/Ourea-Technologies/ensemble-weather-typescript/actions/workflows/security.yml?query=branch%3Amain)
[![npm](https://img.shields.io/npm/v/ensemble-weather)](https://www.npmjs.com/package/ensemble-weather)
[![Node.js](https://img.shields.io/node/v/ensemble-weather)](https://www.npmjs.com/package/ensemble-weather)
[![License: BSD-2-Clause](https://img.shields.io/badge/license-BSD--2--Clause-blue)](LICENSE)
[![Docs](https://img.shields.io/badge/docs-docs.oureawx.com-informational)](https://docs.oureawx.com/typescript)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/Ourea-Technologies/ensemble-weather-typescript/badge)](https://scorecard.dev/viewer/?uri=github.com/Ourea-Technologies/ensemble-weather-typescript)

Forecasts for the contiguous United States from a blend of up to five ensemble
weather models, with every hour's full distribution. Zero runtime
dependencies; runs in Node.js 18+, browsers, Deno, Bun and Cloudflare Workers.

## Install

```sh
npm install ensemble-weather
```

## Quickstart

A forecast at any coordinates in the forecast domain (CONUS), with a free API
key. Create an account at https://oureawx.com/register, then make a key at
https://oureawx.com/account, and export it:

```sh
export OUREA_API_KEY=ow_...
```

This is [`examples/point-forecast.ts`](examples/point-forecast.ts), which CI
runs on every change:

```ts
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
```

A free key gets **1,000 forecasts by coordinates per UTC calendar month**,
shared by the account's keys. Past that, the call throws a `RateLimitError`
with `code === 'MONTHLY_QUOTA_EXCEEDED'` (a `429`) until 00:00 UTC on the 1st;
its `retryAfter` is the seconds until then. A Pro key is unmetered.

### No key: named locations

No signup and no key: forecasts for named locations (ski areas, passes,
towns) are open to anonymous calls. This is
[`examples/quickstart.ts`](examples/quickstart.ts):

```ts
// Quickstart: an anonymous forecast for Mt. Hood Meadows, Oregon (no API key).
// Prints the next 24 hours' temperature as a p10-p90 range, and the chance
// of at least 6 in (15 cm) of snow in the next 24 hours.
import { Ourea, atLeast, inches, range } from 'ensemble-weather';

const ourea = new Ourea();
const forecast = await ourea.getForecast('or/mt-hood-meadows', {
  prob: [atLeast('snowfall', inches(6), { window: { hours: 24 } })],
});

const degrees = forecast.units === 'imperial' ? '°F' : forecast.units === 'kelvin' ? 'K' : '°C';
console.log(`${forecast.location.name}: temperature over the next 24 h (p10 to p90)`);
for (const hour of forecast.series.timeseries?.slice(0, 25) ?? []) {
  const t = range(hour.ensemble.temperature, 'p10', 'p90');
  if (t) console.log(`  ${hour.validTime}  ${String(t.low)} to ${String(t.high)} ${degrees}`);
}

const snow = forecast.probabilities?.[0];
if (snow?.value != null) {
  const percent = Math.round(snow.value * 100);
  console.log(
    `Chance of 6 in (15 cm) or more of snow in the next 24 h: ${String(percent)}% (${String(snow.members)} members)`,
  );
} else {
  console.log('The chance of 6 in of snow is not available for this window yet.');
}
```

It has no type annotations, so it runs unchanged as `quickstart.mjs` on
Node.js 18+, and as TypeScript. CommonJS works too:
`const { Ourea } = require('ensemble-weather')`.

## Authentication

Pass a key to the constructor, or set the `OUREA_API_KEY` environment variable:

```ts
const ourea = new Ourea({ apiKey: 'ow_...' }); // or: OUREA_API_KEY=ow_... node app.js
```

|                                                      | Anonymous                  | Free key                   | Pro key                                                               |
| ---------------------------------------------------- | -------------------------- | -------------------------- | --------------------------------------------------------------------- |
| Named-location forecasts, current conditions, alerts | 10-day horizon, latest run | 10-day horizon, latest run | 15-day horizon, past runs, per-model breakdowns, all member variables |
| Forecasts at any coordinates (`getPointForecast`)    | no                         | 1,000 per month            | yes, unmetered                                                        |
| Current conditions and alerts at coordinates         | no                         | no                         | yes                                                                   |
| Search and catalog                                   | yes                        | yes                        | yes, larger list budgets                                              |

Get a key: create an account at https://oureawx.com/register, then make a
key at https://oureawx.com/account. The free key's 1,000 forecasts by
coordinates reset at 00:00 UTC on the 1st of each month; past them the API
answers `429 MONTHLY_QUOTA_EXCEEDED`. A key on a Plus or Founder account is a
free key.

See [pricing](https://oureawx.com/pricing). Search, catalog details and
attribution are always sent **without** the key, even when you have one, so
every caller shares one edge-cache entry; catalog list pages and forecasts are
sent with it. Set `sendKeyOnOpenRoutes: true` to attribute every request to
your key. The key is never logged, never in an error message, and never sent
to another host on a redirect. In a browser, keep keys server-side.

## Probabilities, not single numbers

Every forecast value is a distribution (`Quantiles`: mean, p10, p25, p50, p75,
p90, min, max). Ask the server for the probabilities and totals you need:

```ts
import { atLeast, atMost, fahrenheit, inches, windowTotal, range } from 'ensemble-weather';

// The chance of a threshold, over a window, with its reference class.
const f = await ourea.getForecast('or/mt-hood-meadows', {
  prob: [
    atLeast('snowfall', inches(12), { window: { hours: 72 } }),
    atMost('temperature', fahrenheit(32), {
      window: { startHours: 6, endHours: 18 },
      aggregation: 'all',
    }),
  ],
  totals: [windowTotal('snowfall', { hours: 72 })],
});
for (const p of f.probabilities ?? []) {
  console.log(p.variable, p.op, p.threshold, p.windowEndHours, p.value, p.members);
}

// A storm total: the distribution of each member's own total over the window.
const storm = f.windowTotals?.[0]?.quantiles; // null (see nullReason) when the window is not covered

// Quantiles: the served ranges, by name.
const hour = f.series.timeseries?.[0];
const spread = hour && range(hour.ensemble.temperature, 'p10', 'p90');
```

The SDK never sums, averages or interpolates quantiles, and never derives a
probability from them: the server computes every probability and window total
from the full ensemble (summing hourly quantiles gives a wrong storm total).
Thresholds you give in another unit (`inches(6)` on a metric request) are
converted exactly before sending; response values are always in the request's
units. Each answer echoes its canonical `term`, which the SDK matches to put
answers back in the order you asked; a `null` probability (or window total)
carries its `nullReason` (`window_not_covered`, `too_few_members`,
`variable_unavailable`) and never means 0. Wind direction is circular, so
`ensemble.windDirection` is not quantiles but a `CircularStats` (`mean`,
`stddev`, and the clockwise `sector50` / `sector90` arcs, whose `to` may be
less than `from`). More at
[docs.oureawx.com/concepts/probabilities](https://docs.oureawx.com/concepts/probabilities).

## Names that differ from the API's JSON

Fields arrive in camelCase (`elevation_m` becomes `elevationM`). A JSON
field that repeats a word of the type holding it would read twice
(`forecast.forecast`, `current.current`, `probability.probability`), so the
SDK names it differently. There is one table for every Ourea SDK
(ensemble-weather-spec BEHAVIOR.md 3.0). Every other field keeps its JSON
name in camelCase.

**GeoJSON is passed through untouched.** The bodies of `getAlertOutlines`
and `getAvalancheZones` keep every key exactly as the API sends it, so they
go straight to a map library: no camelCase and no renames (for example
`properties.forecast_url` and `properties.danger_level`).

| Type                         | JSON field                                   | SDK field                      |
| ---------------------------- | -------------------------------------------- | ------------------------------ |
| `ForecastResponse`           | `forecast`                                   | `series`                       |
| `ForecastResponse`           | `elevation_forecasts`                        | `elevations`                   |
| `CurrentResponse`            | `current`                                    | `now`                          |
| `CurrentConditions`          | `condition`                                  | `code`                         |
| `CurrentConditions`          | `condition_text`                             | `text`                         |
| `CurrentConditions`          | `condition_icon`                             | `icon`                         |
| `CurrentStation`             | `station_id`                                 | `id`                           |
| `ProbabilityResult`          | `probability`                                | `value`                        |
| `ProbabilityThresholds`      | `daily_precipitation_probability`            | `dailyPrecipitation`           |
| `ProbabilityThresholds`      | `daily_precipitation_occurrence_probability` | `dailyPrecipitationOccurrence` |
| `ProbabilityThresholds`      | `daily_snow_probability`                     | `dailySnow`                    |
| `WindowTotal`                | `window_start_hours`                         | `startHours`                   |
| `WindowTotal`                | `window_end_hours`                           | `endHours`                     |
| `ModelMembers`               | `members`                                    | `items`                        |
| `MemberForecast`             | `member_id`                                  | `id`                           |
| `MemberPlume`                | `members`                                    | `pool`                         |
| `AlertsResponse`             | `alerts`                                     | `items`                        |
| `AlertsResponse`             | `alert_count`                                | `count`                        |
| `LocationsResponse`          | `locations`                                  | `items`                        |
| `NearbyLocationsResponse`    | `location`                                   | `origin`                       |
| `NearbyLocationsResponse`    | `locations`                                  | `items`                        |
| `NearbyPointResponse`        | `locations`                                  | `items`                        |
| `RunsResponse`               | `runs`                                       | `items`                        |
| `ElevationForecast`          | `elevation`                                  | `height`                       |
| `ElevationSummary`           | `elevation`                                  | `height`                       |
| `SnowTrendResponseElevation` | `elevation`                                  | `height`                       |
| `CatalogElevation`           | `elevation_m`                                | `heightM`                      |
| `CatalogStation`             | `source_station_id`                          | `sourceId`                     |
| `CatalogStation`             | `station_status`                             | `status`                       |
| `CatalogStation`             | `station_url`                                | `url`                          |
| `CatalogNearbyStation`       | `station_status`                             | `status`                       |
| `CatalogTemplateSummary`     | `template_variant`                           | `variant`                      |
| `CatalogResolvedEntry`       | `resolved_locale`                            | `locale`                       |
| `SensorObservation`          | `observation_time`                           | `observedAt`                   |
| `PassHour`                   | `snow_level_above_pass`                      | `snowLevelMargin`              |
| `PassStatusSegment`          | `status`                                     | `state`                        |
| `PassStatusSegment`          | `status_text`                                | `text`                         |
| `AvalancheForecast`          | `forecast_url`                               | `url`                          |
| `SeasonTotal`                | `total`                                      | `amount`                       |
| `SnowTrendDay`               | `snow`                                       | `amount`                       |

## Every route

| Method on `Ourea`                                                                                         | Route                                                                                                              | Access         |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------- |
| `getForecast`, `getPointForecast`                                                                         | a named location's forecast; one at coordinates                                                                    | anonymous; key |
| `getCurrent`, `getPointCurrent`                                                                           | current conditions (a mountain pass also gets `pass`)                                                              | anonymous; Pro |
| `getAlerts`, `getPointAlerts`                                                                             | active alerts                                                                                                      | anonymous; Pro |
| `getNearby`, `getPointNearby`                                                                             | nearby locations                                                                                                   | anonymous      |
| `searchLocations`                                                                                         | search by name, optionally `sort` by a metric and `near` a point                                                   | anonymous      |
| `explore`                                                                                                 | places ranked by a metric (`snow_5d`, `base_depth`, `season_precip`, ...); await a page or `for await` every place | anonymous      |
| `getSeason`                                                                                               | observed season-to-date precipitation and snowfall                                                                 | anonymous      |
| `getSnowTrend`                                                                                            | each recent run's daily snowfall, run by run                                                                       | Plus or Pro    |
| `getSnowpack`, `getSnowpackPlume`                                                                         | the modelled snowpack and its snow-depth plume (beta)                                                              | anonymous      |
| `getAlertOutlines`, `getAvalancheZones`                                                                   | GeoJSON for maps: alert outlines, avalanche zones and ratings                                                      | anonymous      |
| `listLocations`, `listCatalogLocations`, `getCatalogLocation`, `listCatalogStations`, `getCatalogStation` | locations and the catalog                                                                                          | anonymous      |
| `getRuns`, `getComposition`, `getAttribution`                                                             | served runs, the blend's models and members, data credits                                                          | anonymous      |

`members: 'plume'` on a forecast returns the plume view: columns in
`forecast.plume`, ready to draw.

## More examples

| Example                                                                           | Shows                                                                                                                                          |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [`point-forecast.ts`](examples/point-forecast.ts)                                 | the quickstart above: a forecast at coordinates with elevation (free key from `OUREA_API_KEY`)                                                 |
| [`quickstart.ts`](examples/quickstart.ts)                                         | a named location, anonymous (no key)                                                                                                           |
| [`chance-of-snow.ts`](examples/chance-of-snow.ts)                                 | several `prob` terms in one call, with their windows and member counts                                                                         |
| [`storm-total.ts`](examples/storm-total.ts)                                       | `totals` window distributions for precipitation and snowfall                                                                                   |
| [`search-and-catalog.ts`](examples/search-and-catalog.ts)                         | search, then page through the catalog with the cursor                                                                                          |
| [`current-and-alerts.ts`](examples/current-and-alerts.ts)                         | current conditions and active alerts for a location                                                                                            |
| [`error-handling.ts`](examples/error-handling.ts)                                 | `PRO_REQUIRED` on a Pro-only option (`models: true`), recognising `MONTHLY_QUOTA_EXCEEDED`, an out-of-coverage error; reading rate-limit state |
| [`units.ts`](examples/units.ts)                                                   | the same forecast in metric and imperial                                                                                                       |
| [`snow-report.ts`](examples/snow-report.ts)                                       | `explore` rankings, a season to date, and the run-by-run snow trend                                                                            |
| [`forecast-by-location.ts`](examples/forecast-by-location.ts)                     | a named location's forecast by state and slug, hourly and daily                                                                                |
| [`horizon.ts`](examples/horizon.ts)                                               | `maxHours`, `maxDays` and `includePast`, and what `applied` served                                                                             |
| [`daily-only.ts`](examples/daily-only.ts)                                         | daily rows and the snow outlook only (`hourly: false`)                                                                                         |
| [`elevations.ts`](examples/elevations.ts)                                         | a forecast at every named elevation of a ski area                                                                                              |
| [`plume.ts`](examples/plume.ts)                                                   | every member, every hour (`members: true`, base layer only)                                                                                    |
| [`nowcast.ts`](examples/nowcast.ts)                                               | the base forecast with the live nowcast hours laid over it                                                                                     |
| [`models.ts`](examples/models.ts)                                                 | per-model means, the available runs and a pinned run (Pro key)                                                                                 |
| [`current-and-alerts-coordinates.ts`](examples/current-and-alerts-coordinates.ts) | current conditions and alerts at coordinates (Pro key)                                                                                         |
| [`nearby.ts`](examples/nearby.ts)                                                 | the nearest locations to a location and to a coordinate                                                                                        |
| [`catalog-detail.ts`](examples/catalog-detail.ts)                                 | catalog detail of a location, the state lists and a station                                                                                    |
| [`etag.ts`](examples/etag.ts)                                                     | ETag revalidation: the second call is a 304 from the local cache                                                                               |
| [`api-key.ts`](examples/api-key.ts)                                               | sending a key, and the `AuthenticationError` a wrong key raises                                                                                |
| [`attribution.ts`](examples/attribution.ts)                                       | every data source with its licence, credit and notices                                                                                         |

Run them all against a local mock of the API with `npm run build && npm run examples`.

## Errors, retries and rate limits

Every error is an `OureaError` with a stable `category`. HTTP errors are
`ApiError`s carrying `status`, `code` (verbatim, even when new), `message`,
`requestId`, `docUrl` (the code's documentation page), `param` (the parameter
a 400 is about, when named) and, on 429, `retryAfter` seconds:

| Class                  | Category           | When                                                               |
| ---------------------- | ------------------ | ------------------------------------------------------------------ |
| `AuthenticationError`  | `authentication`   | invalid or missing key (401)                                       |
| `PermissionError`      | `permission`       | your plan does not allow it, e.g. `PRO_REQUIRED` (403)             |
| `NotFoundError`        | `not_found`        | no such location or station (404, 410)                             |
| `InvalidRequestError`  | `invalid_request`  | the server rejected a parameter (400)                              |
| `OutsideCoverageError` | `outside_coverage` | `OUTSIDE_COVERAGE` (404): the point is outside the domain          |
| `RateLimitError`       | `rate_limited`     | over a budget (429), including `MONTHLY_QUOTA_EXCEEDED`            |
| `UnavailableError`     | `unavailable`      | the server could not answer (5xx)                                  |
| `ConnectionError`      | `connection`       | no response: DNS, TLS, reset, or the 30 s per-attempt timeout      |
| `UsageError`           | `usage`            | refused before sending: an invalid term, an unserved quantile pair |

```ts
try {
  await ourea.getPointForecast({ lat: 51.5, lon: -0.1 });
} catch (error) {
  if (error instanceof OutsideCoverageError) console.log(error.code, error.message);
  else throw error;
}
```

Connection errors (except TLS verification failures), 429, 502, 503 and 504
are retried up to `maxRetries` (default 2) times, waiting exactly `Retry-After`
(on 429, 503 and 504) when the server sends one of 60 s or less (more than that is returned
immediately as the error), else full-jitter backoff from 0.5 s up to 8 s.
So `MONTHLY_QUOTA_EXCEEDED`, whose `Retry-After` is the seconds until the
month turns, is thrown at once rather than waited out. Nothing else is retried. Every call takes `{ signal }` to cancel it.

Each result has a non-enumerable `meta` with `rateLimit` (`limit`,
`remaining`, `reset`, `policy` from the `RateLimit-*` headers), `requestId`
and `revalidated`; `ourea.rateLimit` holds the last response's state. Read
them rather than hard-coding limits. Repeated calls revalidate a local ETag
cache (on by default; `cache: false` or your own `CacheStore`), so an
unchanged forecast costs a `304`.

## Documentation

- Guides and concepts: [docs.oureawx.com](https://docs.oureawx.com)
- This SDK's guide: [docs.oureawx.com/typescript](https://docs.oureawx.com/typescript)
- API reference (TypeDoc): [jsDocs.io](https://www.jsdocs.io/package/ensemble-weather), or `npm run docs` locally
- The OpenAPI spec this SDK targets (API v1, contract 1.0.0): [ensemble-weather-spec](https://github.com/Ourea-Technologies/ensemble-weather-spec/blob/main/openapi/v1/openapi.yaml), pinned in [`spec/`](spec/README.md)

## Supported versions

Node.js 18, 20, 22 and 24 (tested in CI), current Deno and Bun (smoke-tested
in CI), Cloudflare Workers and evergreen browsers (anything with `fetch`).
TypeScript 5.0 or newer for the types. This is version 0.x; the API may change
before 1.0.

## Contributing, security, licence

- Contributing: [CONTRIBUTING.md](CONTRIBUTING.md)
- Security: report vulnerabilities privately as described in [SECURITY.md](SECURITY.md)
- Licence: [BSD-2-Clause](LICENSE), Copyright (c) 2026 Ourea Technologies
