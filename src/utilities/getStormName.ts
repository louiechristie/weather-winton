import { Temporal } from 'temporal-polyfill/full';
import stormsFromEric from '../../data/storms-from-eric.json' with {
  type: 'json',
};
import type { PublishedStorm } from './parseStormSummary';

export const getStormNameFromPublishedStorms = (
  date: Temporal.Instant,
  isWindy: boolean,
  isTakeRaincoat: boolean,
  storms: PublishedStorm[]
) => {
  if (!isWindy && !isTakeRaincoat) {
    return null;
  }

  const milliseconds = date.epochMilliseconds;
  const storm = storms.find(({ startDate, endDateExclusive }) => {
    const stormStart = Temporal.Instant.from(`${startDate}T00:00:00Z`);
    const stormEnd = Temporal.Instant.from(`${endDateExclusive}T00:00:00Z`);

    return (
      milliseconds >= stormStart.epochMilliseconds &&
      milliseconds < stormEnd.epochMilliseconds
    );
  });

  return storm?.name ?? null;
};

const getStormName = (
  date: Temporal.Instant,
  isWindy: boolean,
  isTakeRaincoat: boolean
) => {
  let isBefore =
    date.epochMilliseconds <
    Temporal.Instant.from('2025-12-08T00+00:00[Europe/London]')
      .epochMilliseconds;
  let isAfter =
    date.epochMilliseconds >=
    Temporal.Instant.from('2025-12-12T00+00:00[Europe/London]')
      .epochMilliseconds;

  if (!isBefore && !isAfter && (isWindy || isTakeRaincoat)) {
    return 'Bram';
  }

  isBefore =
    date.epochMilliseconds <
    Temporal.Instant.from('2025-12-31T00+00:00[Europe/London]')
      .epochMilliseconds;
  isAfter =
    date.epochMilliseconds >=
    Temporal.Instant.from('2026-01-11T00+00:00[Europe/London]')
      .epochMilliseconds;

  if (!isBefore && !isAfter && (isWindy || isTakeRaincoat)) {
    return 'Goretti';
  }

  let stormStartDate = Temporal.Instant.from(
    '2026-01-20T00+00:00[Europe/London]'
  );
  let stormEndDate = Temporal.Instant.from(
    '2026-01-26T00+00:00[Europe/London]'
  );

  let dateIsAfterStormStart =
    date.epochMilliseconds >= stormStartDate.epochMilliseconds;
  let dateIsBeforeStormEnd =
    date.epochMilliseconds < stormEndDate.epochMilliseconds;

  if (
    dateIsAfterStormStart &&
    dateIsBeforeStormEnd &&
    (isWindy || isTakeRaincoat)
  ) {
    return 'Ingrid';
  }

  stormStartDate = Temporal.Instant.from('2026-01-26T00+00:00[Europe/London]');
  stormEndDate = Temporal.Instant.from('2026-01-28T00+00:00[Europe/London]');

  dateIsAfterStormStart =
    date.epochMilliseconds >= stormStartDate.epochMilliseconds;
  dateIsBeforeStormEnd =
    date.epochMilliseconds < stormEndDate.epochMilliseconds;

  if (
    dateIsAfterStormStart &&
    dateIsBeforeStormEnd &&
    (isWindy || isTakeRaincoat)
  ) {
    return 'Chandra';
  }

  stormStartDate = Temporal.Instant.from('2026-04-02T00+00:00[Europe/London]');
  stormEndDate = Temporal.Instant.from('2026-04-07T00+00:00[Europe/London]');

  dateIsAfterStormStart =
    date.epochMilliseconds >= stormStartDate.epochMilliseconds;
  dateIsBeforeStormEnd =
    date.epochMilliseconds < stormEndDate.epochMilliseconds;

  if (
    dateIsAfterStormStart &&
    dateIsBeforeStormEnd &&
    (isWindy || isTakeRaincoat)
  ) {
    return 'Dave';
  }

  stormStartDate = Temporal.Instant.from('2026-10-20T00+00:00[Europe/London]');
  stormEndDate = Temporal.Instant.from('2026-10-24T00+00:00[Europe/London]');

  dateIsAfterStormStart =
    date.epochMilliseconds >= stormStartDate.epochMilliseconds;
  dateIsBeforeStormEnd =
    date.epochMilliseconds < stormEndDate.epochMilliseconds;

  if (
    dateIsAfterStormStart &&
    dateIsBeforeStormEnd &&
    (isWindy || isTakeRaincoat)
  ) {
    return 'Austen';
  }

  stormStartDate = Temporal.Instant.from('2026-10-22T00+00:00[Europe/London]');
  stormEndDate = Temporal.Instant.from('2026-10-27T00+00:00[Europe/London]');

  dateIsAfterStormStart =
    date.epochMilliseconds >= stormStartDate.epochMilliseconds;
  dateIsBeforeStormEnd =
    date.epochMilliseconds < stormEndDate.epochMilliseconds;

  if (
    dateIsAfterStormStart &&
    dateIsBeforeStormEnd &&
    (isWindy || isTakeRaincoat)
  ) {
    return 'Boelo';
  }

  return getStormNameFromPublishedStorms(
    date,
    isWindy,
    isTakeRaincoat,
    stormsFromEric
  );
};

export default getStormName;
