const LOCALE = "fr-CA"; // espace insécable pour les milliers, virgule décimale

const integer = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const decimals = new Map<number, Intl.NumberFormat>();

const isNum = (n: number | null | undefined): n is number =>
  typeof n === "number" && Number.isFinite(n);

export const fmtInt = (n: number | null | undefined): string => (isNum(n) ? integer.format(n) : "—");

export function fmtDec(n: number | null | undefined, digits = 2): string {
  if (!isNum(n)) return "—";
  let formatter = decimals.get(digits);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALE, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    decimals.set(digits, formatter);
  }
  return formatter.format(n);
}

export const fmtMs = (n: number | null | undefined): string => (isNum(n) ? `${fmtInt(n)} ms` : "—");
export const fmtRate = (n: number | null | undefined): string => (isNum(n) ? `${fmtInt(n)} msg/s` : "—");
export const fmtMoney = (n: number | null | undefined): string => (isNum(n) ? `${fmtDec(n, 2)} $` : "—");
export const fmtPct = (n: number | null | undefined, digits = 1): string =>
  isNum(n) ? `${fmtDec(n, digits)} %` : "—";

export const shortId = (id: string, length = 8): string => `${id.slice(0, length)}…`;

export const fmtTime = (iso: string): string =>
  new Date(iso).toLocaleTimeString(LOCALE, { hour12: false });

export const fmtDateTime = (iso: string): string =>
  new Date(iso).toLocaleString(LOCALE, { hour12: false });

export const fmtUtcTime = (date: Date): string => date.toISOString().slice(11, 19);
export const fmtLocalTime = (date: Date): string => date.toLocaleTimeString(LOCALE, { hour12: false });

export const fmtUtcDateTime = (iso: string): string => `${iso.slice(0, 19).replace("T", " ")} UTC`;

export function fmtRelative(iso: string, now: Date = new Date()): string {
  const seconds = Math.max(0, Math.round((now.getTime() - Date.parse(iso)) / 1000));
  if (seconds < 60) return `il y a ${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `il y a ${hours} h`;
  return `il y a ${Math.round(hours / 24)} j`;
}

export const fmtSec = (n: number | null | undefined, digits = 1): string =>
  isNum(n) ? `${fmtDec(n, digits)} s` : "—";

export const fmtUtcMs = (iso: string): string => `${iso.slice(11, 23)} UTC`;

export function fmtDelta(ms: number): string {
  const sign = ms < 0 ? "−" : "+";
  const abs = Math.abs(ms);
  return abs < 1000 ? `${sign}${fmtInt(abs)} ms` : `${sign}${fmtDec(abs / 1000, 1)} s`;
}