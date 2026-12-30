import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { z } from 'zod';
// Node runs this script directly with experimental TypeScript support.
// @ts-expect-error because the Node command requires the .ts extension
import { parseStormSummary } from '../src/utilities/parseStormSummary.ts';

const wikipediaResponseSchema = z.object({
  parse: z.object({
    wikitext: z.object({
      '*': z.string(),
    }),
  }),
});

const url = new URL('https://en.wikipedia.org/w/api.php');
url.search = new URLSearchParams({
  action: 'parse',
  page: '2026–27 European windstorm season',
  prop: 'wikitext',
  section: '24',
  format: 'json',
}).toString();

const response = await fetch(url, {
  headers: {
    'User-Agent':
      'WeatherWinton/0.49.6 (https://github.com/louiechristie/weather-winton)',
  },
  signal: AbortSignal.timeout(15_000),
});

if (!response.ok) {
  throw new Error(
    `Wikipedia storm Summary request failed: ${response.status} ${response.statusText}`
  );
}

const wikipediaResponse = wikipediaResponseSchema.parse(await response.json());
const storms = parseStormSummary(wikipediaResponse.parse.wikitext['*']);
const outputPath = resolve('data/storms-from-eric.json');

await writeFile(outputPath, `${JSON.stringify(storms, null, 2)}\n`);
console.log(`Generated ${storms.length} storm name(s) from the Summary table.`);
