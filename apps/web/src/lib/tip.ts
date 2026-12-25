export const BILL_ERROR = "Enter a bill amount from 0.01 to 99,999.99, for example 45.50.";
export const PEOPLE_ERROR = "Enter a whole number of people from 1 to 20.";

export type TipPct = 10 | 15 | 20;

export type BillResult = { ok: true; cents: number } | { ok: false };
export type PeopleResult = { ok: true; n: number } | { ok: false };

export interface TipResult {
  tipCents: number;
  totalCents: number;
  perPersonCents: number;
}

const BILL_PATTERN = /^\d{1,5}(\.\d{1,2})?$/;
const PEOPLE_PATTERN = /^\d{1,2}$/;
const MAX_BILL_CENTS = 9999999;
const MAX_PEOPLE = 20;

export function parseBill(s: string): BillResult {
  if (!BILL_PATTERN.test(s)) return { ok: false };
  const [whole, frac = ""] = s.split(".");
  const cents = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  if (cents < 1 || cents > MAX_BILL_CENTS) return { ok: false };
  return { ok: true, cents };
}

export function parsePeople(s: string): PeopleResult {
  if (!PEOPLE_PATTERN.test(s)) return { ok: false };
  const n = Number(s);
  if (n < 1 || n > MAX_PEOPLE) return { ok: false };
  return { ok: true, n };
}

function divHalfUp(numerator: number, denominator: number): number {
  return Math.floor((2 * numerator + denominator) / (2 * denominator));
}

export function calculate(billCents: number, tipPct: TipPct, people: number): TipResult {
  const tipCents = divHalfUp(billCents * tipPct, 100);
  const totalCents = billCents + tipCents;
  const perPersonCents = divHalfUp(totalCents, people);
  return { tipCents, totalCents, perPersonCents };
}

export function formatCents(c: number): string {
  const whole = Math.floor(c / 100);
  const frac = c % 100;
  return `${whole}.${String(frac).padStart(2, "0")}`;
}
