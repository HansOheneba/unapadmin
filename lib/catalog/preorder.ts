import { format } from "date-fns";
import { fmtDate } from "@/lib/format";
import type { Product } from "@/types";

type PreorderFields = Pick<Product, "isPreorder" | "availableDate">;

/** Stored `availableDate` is a calendar day, but the API sometimes returns a full timestamp. */
function toCalendarDay(availableDate: string): string {
  return availableDate.slice(0, 10);
}

/** Today as `YYYY-MM-DD`, directly comparable to a stored `availableDate`. */
export function todayCalendarDay(): string {
  return format(new Date(), "yyyy-MM-dd");
}

/** Noon avoids a timezone shift pushing a bare `YYYY-MM-DD` onto the previous day. */
export function fmtAvailableDate(availableDate: string): string {
  return fmtDate(
    availableDate.includes("T") ? availableDate : `${availableDate}T12:00:00`,
  );
}

/**
 * A pre-order whose available date has already passed. Nothing clears
 * `isPreorder` automatically, so the storefront keeps selling the product as
 * pre-order until a human updates it — the admin has to surface that.
 */
export function isPreorderExpired(product: PreorderFields): boolean {
  if (!product.isPreorder || !product.availableDate) return false;
  return toCalendarDay(product.availableDate) < todayCalendarDay();
}
