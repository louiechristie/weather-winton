import { parseStormSummary } from './parseStormSummary';

describe('parseStormSummary', () => {
  test('returns Eric and later published rows, estimating an open-ended row', () => {
    const wikitext = `=== Summary ===
{| class="wikitable"
! Name
! Dates active
|-
| Before
|1–3 Oct
|-
| Also before
|4–8 Oct
|-
| Yet another
|9–15 Oct
|-
| One more
|16–24 Oct
|-
| Eric
|30 Dec-present
|-
| Chloe
|2–5 Jan
|}`;

    expect(parseStormSummary(wikitext)).toEqual([
      {
        name: 'Eric',
        startDate: '2026-12-30',
        endDateExclusive: '2027-01-05',
      },
      {
        name: 'Chloe',
        startDate: '2027-01-02',
        endDateExclusive: '2027-01-06',
      },
    ]);
  });

  test('throws when Eric is not in the Summary table', () => {
    const wikitext = `{|
! Name
! Dates active
|-
| Before
|1–3 Oct
|}`;

    expect(() => parseStormSummary(wikitext)).toThrow(
      'Storm Eric was not found in the Summary table'
    );
  });

  test('handles a published storm date range that crosses into January', () => {
    const wikitext = `=== Summary ===
{| class="wikitable"
! Name
! Dates active
|-
| Previous
|1–3 Oct
|-
| Eric
|30 Dec-present
|-
| Chloe
|31 Dec–2 Jan
|}`;

    expect(parseStormSummary(wikitext)[1]).toEqual({
      name: 'Chloe',
      startDate: '2026-12-31',
      endDateExclusive: '2027-01-03',
    });
  });
});
