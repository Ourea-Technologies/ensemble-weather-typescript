// Catch errors by type and code, and read the rate-limit state the API
// reports. Runs with or without OUREA_API_KEY (a free API key, 1,000
// coordinate forecasts a month).
import {
  OutsideCoverageError,
  Ourea,
  OureaError,
  PermissionError,
  RateLimitError,
} from 'ensemble-weather';

const ourea = new Ourea({ maxRetries: 2 }); // reads OUREA_API_KEY, if set

// A Pro-only option: per-model breakdowns. A free key or no key gets
// 403 PRO_REQUIRED; a Pro key gets the forecast.
try {
  await ourea.getForecast('or/mt-hood-meadows', { models: true });
  console.log('models: served (a Pro key)');
} catch (error) {
  if (!(error instanceof PermissionError)) throw error;
  console.log(`Per-model breakdowns need Pro: ${error.message}`);
}

// A forecast by coordinates. A free key has 1,000 a month; past that the API
// answers 429 MONTHLY_QUOTA_EXCEEDED until 00:00 UTC on the 1st, and
// retryAfter is the seconds until then. With no key it is 403 PRO_REQUIRED.
try {
  await ourea.getPointForecast({ lat: 45.33, lon: -121.67 });
  console.log('coordinates: served');
} catch (error) {
  if (error instanceof RateLimitError && error.code === 'MONTHLY_QUOTA_EXCEEDED') {
    console.log(`Monthly coordinate allowance used up; resets in ${String(error.retryAfter)} s`);
  } else if (error instanceof RateLimitError) {
    console.log(`Rate limited; retry after ${String(error.retryAfter)} s`);
  } else if (error instanceof PermissionError) {
    console.log(`No key: ${error.message}`);
  } else {
    throw error;
  }
}

try {
  await ourea.getPointForecast({ lat: 51.5, lon: -0.1 }); // London: outside the CONUS domain
} catch (error) {
  if (error instanceof OutsideCoverageError) {
    console.log(`Outside coverage, HTTP ${String(error.status)}: ${error.message}`);
    console.log(`  request ${String(error.requestId)}; see ${String(error.docUrl)}`);
  } else if (error instanceof PermissionError) {
    console.log(`No key: ${String(error.code)}`); // anonymous: PRO_REQUIRED comes first
  } else if (error instanceof OureaError) {
    console.log(`Other Ourea error, category ${error.category}: ${error.message}`);
  } else {
    throw error;
  }
}

const forecast = await ourea.getForecast('or/mt-hood-meadows');
const limit = forecast.meta.rateLimit ?? ourea.rateLimit;
console.log(
  limit === undefined
    ? 'No rate-limit headers on this response (an edge-cacheable anonymous response carries none).'
    : `Rate limit: ${String(limit.remaining)} of ${String(limit.limit)} left, resets in ${String(limit.reset)} s (${String(limit.policy)})`,
);
