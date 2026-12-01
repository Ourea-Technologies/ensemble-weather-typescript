// ETag revalidation: a 304 instead of the body when nothing changed. The
// client's ETag cache is on by default: a repeated call sends the stored ETag
// back as If-None-Match, and a 304 returns the stored body without
// downloading it again. `meta` shows what happened.
import { Ourea } from 'ensemble-weather';

const ourea = new Ourea();

const first = await ourea.getForecast('or/mt-hood-meadows', { nowcast: false });
console.log(`ETag: ${String(first.meta.etag)}`);

// The same request again. HTTP 304 while the served cycle is unchanged; 200
// with a fresh body after it.
const again = await ourea.getForecast('or/mt-hood-meadows', { nowcast: false });
console.log(String(again.meta.status));
console.log(
  again.meta.revalidated
    ? 'Not modified: the body came from the local cache.'
    : 'Modified: a fresh body was downloaded.',
);
