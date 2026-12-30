import { Temporal } from 'temporal-polyfill/full';
import getStormName, {
  getStormNameFromPublishedStorms,
} from './getStormName';

describe('get storm name', () => {
  test('should return null, when date is 7 December 2025', () => {
    const instant = Temporal.Instant.from('2025-12-07T00:00:00Z');

    expect(getStormName(instant, false, false)).toEqual(null);
  });

  test('should return Bram, when date is 8 December 2025 and weather is wet but not windy', () => {
    const instant = Temporal.Instant.from('2025-12-08T00:00:00Z');

    expect(getStormName(instant, false, true)).toEqual('Bram');
  });

  test('should return Bram, when date is 9 December 2025, and weather is windy and wet', () => {
    const instant = Temporal.Instant.from('2025-12-09T00:00:00Z');

    expect(getStormName(instant, true, true)).toEqual('Bram');
  });

  test('should return null, when date is 10 December 2025, and is not wet or windy ', () => {
    //www.theweathernetwork.com/en/news/weather/forecasts/wind-speed-cheat-sheet-how-to-gauge-wind-speed-damaging-gusts-hurricane-force
    const instant = Temporal.Instant.from('2025-12-07T00:00:00Z');

    expect(getStormName(instant, false, false)).toEqual(null);
  });

  test('should return null, when date is 12 December 2025, even if wet and windy', () => {
    const instant = Temporal.Instant.from('2025-12-12T00:00:00Z');

    expect(getStormName(instant, false, true)).toEqual(null);
  });

  test('should return Ingrid, when date is 21 January 2026, and weather is windy and wet', () => {
    const instant = Temporal.Instant.from('2026-01-21T00:00:00Z');

    expect(getStormName(instant, true, true)).toEqual('Ingrid');
  });

  test('should return Ingrid, when date is 27 January 2026, and weather is windy and wet', () => {
    const instant = Temporal.Instant.from('2026-01-27T00:00:00Z');

    expect(getStormName(instant, true, true)).toEqual('Chandra');
  });

  test('should return Dave, when date is 4 April 2026, and weather is windy', () => {
    const instant = Temporal.Instant.from('2026-04-04T22:00:00Z');

    expect(getStormName(instant, true, true)).toEqual('Dave');
  });

  test('should return Austen, when date is 23 October 2026, and weather is windy', () => {
    const instant = Temporal.Instant.from('2026-10-23T00:00:00Z');

    expect(getStormName(instant, true, false)).toEqual('Austen');
  });

  test('should return Boelo, when date is 24 October 2026, and weather is wet but not windy', () => {
    const instant = Temporal.Instant.from('2026-10-24T00:00:00Z');

    expect(getStormName(instant, false, true)).toEqual('Boelo');
  });

  test('should return Eric, when date is 30 December 2026, and weather is windy', () => {
    const instant = Temporal.Instant.from('2026-12-30T00:00:00Z');

    expect(getStormName(instant, true, false)).toEqual('Eric');
  });

  test('should return Eric on the predicted final day, 4 January 2027', () => {
    const instant = Temporal.Instant.from('2027-01-04T00:00:00Z');

    expect(getStormName(instant, false, true)).toEqual('Eric');
  });

  test('should return null after the predicted end date, 5 January 2027', () => {
    const instant = Temporal.Instant.from('2027-01-05T00:00:00Z');

    expect(getStormName(instant, true, true)).toEqual(null);
  });

  test('should return a published future storm within its active dates', () => {
    const instant = Temporal.Instant.from('2027-01-03T00:00:00Z');

    expect(
      getStormNameFromPublishedStorms(instant, false, true, [
        {
          name: 'Chloe',
          startDate: '2027-01-02',
          endDateExclusive: '2027-01-06',
        },
      ])
    ).toEqual('Chloe');
  });

  test('should not return a published future storm outside its active dates', () => {
    const instant = Temporal.Instant.from('2027-01-06T00:00:00Z');

    expect(
      getStormNameFromPublishedStorms(instant, true, true, [
        {
          name: 'Chloe',
          startDate: '2027-01-02',
          endDateExclusive: '2027-01-06',
        },
      ])
    ).toEqual(null);
  });
});
