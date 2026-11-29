const jakartaTimeZone = "Asia/Jakarta";

export function jakartaDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: jakartaTimeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day) throw new Error("Tanggal Jakarta tidak dapat ditentukan.");
  return `${year}-${month}-${day}`;
}

export function jakartaDateStart(date = new Date()) {
  return new Date(`${jakartaDateKey(date)}T00:00:00.000Z`);
}

export function showtimeTimestamp(showDate: Date | string, showTime: string) {
  const dateKey = showDate instanceof Date ? showDate.toISOString().slice(0, 10) : showDate.slice(0, 10);
  return Date.parse(`${dateKey}T${showTime}:00+07:00`);
}
