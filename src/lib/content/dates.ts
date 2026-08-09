import { siteConfig } from '../../config/site';
import { calendarDateSchema } from './schemas';

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const publicationDateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: siteConfig.timeZone,
});

export function formatPublicationDate(value: Date): string {
  if (!Number.isFinite(value.getTime())) {
    throw new Error('Invalid publication date: expected a valid Date.');
  }

  return publicationDateFormatter.format(value);
}

export function formatCalendarDate(value: string): string {
  const calendarDate = calendarDateSchema.parse(value);
  const [year, month, day] = calendarDate.split('-');
  const monthLabel = MONTH_LABELS[Number(month) - 1];

  if (!year || !day || !monthLabel) {
    throw new Error(`Invalid calendar date "${value}".`);
  }

  return `${Number(day)} ${monthLabel} ${year}`;
}

export function formatCalendarRange(startedOn: string, completedOn?: string): string {
  const start = formatCalendarDate(startedOn);

  if (completedOn === undefined) {
    return `Started ${start}`;
  }

  return `${start}–${formatCalendarDate(completedOn)}`;
}
