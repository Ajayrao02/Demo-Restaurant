import { RESTAURANT_INFO } from "./restaurantData.js";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/**
 * Returns current date/time components in Asia/Kolkata without relying on browser local timezone.
 */
export function getKolkataDateTime(referenceDate = new Date()) {
  const tz = RESTAURANT_INFO.schedule.timezone || "Asia/Kolkata";
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(referenceDate);

  const map = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      map[part.type] = part.value;
    }
  }

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  let hour = Number(map.hour);
  if (hour === 24) hour = 0;
  const minute = Number(map.minute);
  const dateString = `${map.year}-${map.month}-${map.day}`;

  return {
    year,
    month,
    day,
    weekday: map.weekday,
    hour,
    minute,
    totalMinutes: hour * 60 + minute,
    dateString,
    timezone: tz,
  };
}

export function getWeekdayForDateString(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || "")) {
    return null;
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  if (
    utcDate.getUTCFullYear() !== y ||
    utcDate.getUTCMonth() !== m - 1 ||
    utcDate.getUTCDate() !== d
  ) {
    return null;
  }
  return DAY_NAMES[utcDate.getUTCDay()];
}

function parseTimeToMinutes(timeStr) {
  const match = String(timeStr || "").match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function getScheduledOpeningStatus(referenceDate = new Date()) {
  const now = getKolkataDateTime(referenceDate);
  const { schedule } = RESTAURANT_INFO;
  const openMinutes = parseTimeToMinutes(schedule.openingTime24) ?? 18 * 60;
  const closeMinutes = parseTimeToMinutes(schedule.closingTime24) ?? 23 * 60;

  const isClosedDay = schedule.closedDays.includes(now.weekday);
  const isOpenDay = schedule.openDays.includes(now.weekday);
  const isWithinHours =
    isOpenDay &&
    now.totalMinutes >= openMinutes &&
    now.totalMinutes < closeMinutes;

  let statusLabel;
  let detailMessage;

  if (isClosedDay) {
    statusLabel = "Scheduled Closed (Monday)";
    detailMessage = `Today is ${now.weekday} in New Delhi (${now.timezone}). According to Maison's listed schedule, the restaurant is closed on Mondays and open ${schedule.openingDaysDisplay}, ${schedule.openingHoursDisplay}.`;
  } else if (isWithinHours) {
    statusLabel = "Scheduled Open";
    detailMessage = `According to Maison's listed schedule (${schedule.openingDaysDisplay}, ${schedule.openingHoursDisplay} IST), the restaurant is within regular dinner service hours right now.`;
  } else if (now.totalMinutes < openMinutes) {
    statusLabel = "Opens at 6:00 PM IST";
    detailMessage = `According to Maison's listed schedule, dinner service opens at 6:00 PM IST today (${now.weekday}) and runs until 11:00 PM IST.`;
  } else {
    statusLabel = "Scheduled Closed for the Evening";
    detailMessage = `According to Maison's listed schedule, dinner service runs ${schedule.openingHoursDisplay} IST (${schedule.openingDaysDisplay}) and has concluded for today (${now.weekday}).`;
  }

  return {
    now,
    isClosedDay,
    isWithinScheduledHours: isWithinHours,
    liveStatusAvailable: Boolean(schedule.liveStatusAvailable),
    statusLabel,
    detailMessage,
    disclaimer:
      "Note: Live real-time kitchen or holiday status is not connected, so please confirm directly with Maison's team before visiting.",
  };
}

export function getTodaysSpecialsStatus(referenceDate = new Date()) {
  const now = getKolkataDateTime(referenceDate);
  const { todaysSpecials, specialAvailabilityDate } =
    RESTAURANT_INFO.operations;

  const hasValidSpecials =
    Array.isArray(todaysSpecials) &&
    todaysSpecials.length > 0 &&
    specialAvailabilityDate === now.dateString;

  if (hasValidSpecials) {
    return {
      configured: true,
      date: now.dateString,
      specials: todaysSpecials,
      message: `Today's configured specials (${now.dateString}): ${todaysSpecials
        .map((s) => (typeof s === "string" ? s : s.name))
        .join(", ")}.`,
    };
  }

  return {
    configured: false,
    date: now.dateString,
    specials: [],
    message:
      "Today's special has not been updated in Maison's system yet. While I cannot confirm a daily special, our seasonal menu highlights Chef's Pick Burrata & Heirloom Tomato (₹850) and Signature dishes Charcoal Ribeye (₹2,850) and Valrhona Dark Chocolate Ganache (₹750).",
  };
}
