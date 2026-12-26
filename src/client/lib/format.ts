const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatCents = (cents: number) => dollars.format(cents / 100);

// Dates have no time zone, so read and format them both as UTC.
const formatDate = (date: string, options: Intl.DateTimeFormatOptions) =>
	new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

/** "2026-12" → "December 2026" */
export const formatMonth = (month: string) =>
	formatDate(`${month}-01`, { month: "long", year: "numeric" });

/** "2026-12-25" → "Fri, Dec 25" */
export const formatDay = (date: string) =>
	formatDate(date, { weekday: "short", month: "short", day: "numeric" });

export const sum = (amounts: Array<number>) => amounts.reduce((total, cents) => total + cents, 0);
