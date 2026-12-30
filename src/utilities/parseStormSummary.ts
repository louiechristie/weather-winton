export type PublishedStorm = {
  name: string;
  startDate: string;
  endDateExclusive: string;
};

type StormRow = {
  name: string;
  startDate: string;
  endDate: string | null;
};

const monthNumbers: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

const seasonYear = 2026;

const getDateForMonth = (day: number, month: number, year: number) =>
  new Date(Date.UTC(year, month, day));

const parseDatePart = (
  value: string,
  monthHint?: number,
  yearHint?: number
) => {
  const match = value.trim().match(/^(\d{1,2})(?:\s+([A-Za-z]+))?(?:\s+(\d{4}))?$/);

  if (!match) {
    throw new Error(`Invalid storm date: ${value}`);
  }

  const day = Number(match[1]);
  const monthName = match[2]?.toLowerCase();
  const month = monthName ? monthNumbers[monthName] : monthHint;

  if (month === undefined) {
    throw new Error(`Storm date has no month: ${value}`);
  }

  const year =
    match[3] === undefined
      ? yearHint ?? (month >= 8 ? seasonYear : seasonYear + 1)
      : Number(match[3]);
  const date = getDateForMonth(day, month, year);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`Invalid storm date: ${value}`);
  }

  return date;
};

const parseDateCell = (cell: string, rowName: string): StormRow => {
  const match = cell.match(
    /^\|\s*(?:data-sort-value="([^"]+)"\s*\|\s*)?(.+?)\s*$/
  );

  if (!match) {
    throw new Error(`Missing date cell for storm ${rowName}`);
  }

  const [, sortValue, rawDisplayValue] = match;
  const displayValue = rawDisplayValue.replace(/&nbsp;/g, ' ').trim();
  const range = displayValue.match(/^(.+?)\s*[–—-]\s*(.+)$/);
  const startValue = range?.[1] ?? displayValue;
  const endValue = range?.[2];

  let startDate = sortValue
    ? parseDatePart(sortValue)
    : undefined;

  if (!startDate && startValue) {
    const endForMonthHint =
      endValue && !/^present$/i.test(endValue)
        ? parseDatePart(endValue)
        : undefined;
    const startIncludesMonth = /^\d{1,2}\s+[A-Za-z]+/.test(startValue);
    startDate = parseDatePart(
      startValue,
      endForMonthHint?.getUTCMonth(),
      startIncludesMonth ? undefined : endForMonthHint?.getUTCFullYear()
    );
  }

  if (!startDate) {
    throw new Error(`Missing start date for storm ${rowName}`);
  }

  if (!endValue || /^present$/i.test(endValue)) {
    return {
      name: rowName,
      startDate: startDate.toISOString().slice(0, 10),
      endDate: null,
    };
  }

  const endDate = parseDatePart(
    endValue,
    startDate.getUTCMonth(),
    startDate.getUTCFullYear()
  );
  if (endDate.getTime() < startDate.getTime()) {
    endDate.setUTCFullYear(endDate.getUTCFullYear() + 1);
  }

  return {
    name: rowName,
    startDate: startDate.toISOString().slice(0, 10),
    endDate: endDate.toISOString().slice(0, 10),
  };
};

const parseRows = (wikitext: string): StormRow[] => {
  const tableStart = wikitext.indexOf('{|');
  const tableEnd = wikitext.indexOf('\n|}', tableStart);

  if (tableStart === -1 || tableEnd === -1) {
    throw new Error('Could not find the storm Summary table');
  }

  return wikitext
    .slice(tableStart, tableEnd)
    .split(/\n\|-\s*\n/)
    .slice(1)
    .map((row) => {
      const cells = row
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.startsWith('|'));
      const rawName = cells[0]?.replace(/^\|\s*/, '').trim();
      const name = rawName?.replace(/^\[\[(?:[^|\]]+\|)?([^\]]+)\]\]$/, '$1');

      if (!name || !cells[1]) {
        throw new Error(`Could not read storm row: ${row}`);
      }

      return parseDateCell(cells[1], name);
    });
};

const daysBetween = (startDate: string, endDate: string) =>
  (Date.parse(`${endDate}T00:00:00Z`) -
    Date.parse(`${startDate}T00:00:00Z`)) /
  86_400_000;

const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);

export const parseStormSummary = (wikitext: string): PublishedStorm[] => {
  const rows = parseRows(wikitext);
  const ericIndex = rows.findIndex(
    (storm) => storm.name.toLowerCase() === 'eric'
  );

  if (ericIndex === -1) {
    throw new Error('Storm Eric was not found in the Summary table');
  }

  const previousLengths = rows
    .slice(0, ericIndex)
    .filter((storm): storm is StormRow & { endDate: string } =>
      Boolean(storm.endDate)
    )
    .map((storm) => daysBetween(storm.startDate, storm.endDate) + 1);

  return rows.slice(ericIndex).map((storm) => {
    let endDate = storm.endDate;

    if (!endDate) {
      if (previousLengths.length === 0) {
        throw new Error(
          `Cannot estimate an end date for ${storm.name}: no completed storms precede it`
        );
      }

      const averageLength =
        previousLengths.reduce((total, length) => total + length, 0) /
        previousLengths.length;
      endDate = addDays(storm.startDate, Math.max(1, Math.round(averageLength)) - 1);
    }

    const result = {
      name: storm.name,
      startDate: storm.startDate,
      endDateExclusive: addDays(endDate, 1),
    };

    if (storm.endDate) {
      previousLengths.push(daysBetween(storm.startDate, storm.endDate) + 1);
    }

    return result;
  });
};
