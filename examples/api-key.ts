// Sending an API key, and what an invalid key returns. The client reads the
// key from OUREA_API_KEY (or the apiKey option) and sends it as X-API-Key;
// never hard-code it. Exits quietly without one.
import { AuthenticationError, Ourea } from 'ensemble-weather';

if (!process.env.OUREA_API_KEY) {
  console.log('api-key: set OUREA_API_KEY to your API key to run this example; skipping.');
  process.exit(0);
}

// Your key, from the environment.
const ourea = new Ourea();
const forecast = await ourea.getForecast('or/mt-hood-meadows');
console.log(`${String(ourea)}: ${forecast.location.name}, HTTP ${String(forecast.meta.status)}`);

// A wrong key is 401 INVALID_API_KEY, never a silent downgrade to anonymous.
const wrong = new Ourea({ apiKey: 'not-a-real-key' });
try {
  await wrong.getForecast('or/mt-hood-meadows');
} catch (error) {
  if (!(error instanceof AuthenticationError)) throw error;
  console.log(`HTTP ${String(error.status)} ${error.message}`);
}
