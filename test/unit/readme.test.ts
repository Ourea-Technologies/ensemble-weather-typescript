// SPDX-License-Identifier: BSD-2-Clause
// The README quickstart is examples/point-forecast.ts, and its no-key snippet
// is examples/quickstart.ts, byte for byte, so neither can rot.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { SPEC } from '../helpers.js';

const root = join(SPEC, '..');
const readme = readFileSync(join(root, 'README.md'), 'utf8');
const blocks = [...readme.matchAll(/```ts\n([\s\S]*?)```/g)].map((m) => m[1]);
const example = (name: string): string => readFileSync(join(root, 'examples', name), 'utf8');

it('the README quickstart leads with examples/point-forecast.ts', () => {
  expect(blocks[0]).toBe(example('point-forecast.ts'));
});

it("the README's no-key snippet is examples/quickstart.ts", () => {
  expect(blocks[1]).toBe(example('quickstart.ts'));
});
