/** The API speaks UTC. People see and type the time on their own clock. */

const READABLE = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
const DAY = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

/** For example `29 Dec 2026, 15:15`. */
export function readable(utc: string): string {
  return READABLE.format(new Date(utc));
}

const TIME = new Intl.DateTimeFormat("en-GB", { timeStyle: "short" });
const WEEKDAY = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" });
const LONG = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "UTC" });

/** For example `15:15`. */
export function time(utc: string): string {
  return TIME.format(new Date(utc));
}

/** For example `Tuesday`. */
export function weekday(day: string): string {
  return WEEKDAY.format(new Date(day));
}

/** For example `Tuesday, 29 December 2026`. */
export function longDay(day: string): string {
  return LONG.format(new Date(day));
}

/** The day that is this many days later, or earlier. */
export function addDays(day: string, days: number): string {
  const moment = new Date(day);
  moment.setUTCDate(moment.getUTCDate() + days);
  return moment.toISOString().slice(0, 10);
}

/** A day without a time, for example `29 Dec 2026`. It is the same day everywhere. */
export function readableDay(day: string): string {
  return DAY.format(new Date(day));
}

/** What a date and time field needs, for example `2026-12-29T15:15`. */
export function toField(moment: Date): string {
  const local = new Date(moment.getTime() - moment.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

/** What a date field needs, for example `2026-12-29`. */
export function toDay(moment: Date): string {
  return toField(moment).slice(0, 10);
}

/** The other way around. An empty or impossible field stays empty. */
export function fromField(value: string): string {
  const moment = new Date(value);
  return Number.isNaN(moment.getTime()) ? "" : moment.toISOString();
}
