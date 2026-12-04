import { RESTAURANT_INFO } from "./restaurantData.js";
import { getKolkataDateTime, getWeekdayForDateString } from "./openingStatus.js";

export function parseSlotToMinutes(slotLabel) {
  const match = String(slotLabel || "")
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3].toUpperCase();
  if (meridiem === "PM" && hours !== 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export function parseGuestCount(guestsValue) {
  if (typeof guestsValue === "number") {
    return Number.isInteger(guestsValue) ? guestsValue : NaN;
  }
  const str = String(guestsValue || "").trim();
  const match = str.match(/^(\d+)/);
  return match ? Number(match[1]) : NaN;
}

export function getMinReservationDateKolkata() {
  return getKolkataDateTime().dateString;
}

export function validateReservationInput(input, { requirePhone = false } = {}) {
  const errors = {};
  const name = String(input?.name || "").trim();
  const phone = String(input?.phone || "").trim();
  const date = String(input?.date || "").trim();
  const time = String(input?.time || "").trim();
  const specialRequests = String(input?.specialRequests || "").trim();
  const guestRaw = input?.guests;

  if (name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  } else if (name.length > 80) {
    errors.name = "Name must be 80 characters or fewer.";
  }

  if (requirePhone) {
    const phoneDigits = phone.replace(/\D/g, "");
    if (!phoneDigits || phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.phone = "Please enter a valid contact phone number.";
    }
  } else if (phone) {
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.phone = "Please enter a valid contact phone number.";
    }
  }

  const now = getKolkataDateTime();
  const weekday = getWeekdayForDateString(date);

  if (!date || !weekday) {
    errors.date = "Please choose a valid reservation date.";
  } else if (date < now.dateString) {
    errors.date =
      "Past dates cannot be selected. Please choose today or an upcoming date.";
  } else if (RESTAURANT_INFO.schedule.closedDays.includes(weekday)) {
    errors.date =
      "Maison is closed on Mondays according to our listed schedule (open Tuesday to Sunday, 6:00 PM to 11:00 PM). Please pick another day.";
  }

  const allowedSlots = RESTAURANT_INFO.reservations.slots;
  if (!allowedSlots.includes(time)) {
    errors.time = `Please select a valid seating slot (${allowedSlots[0]} – ${
      allowedSlots[allowedSlots.length - 1]
    }).`;
  } else if (date === now.dateString && !errors.date) {
    const slotMinutes = parseSlotToMinutes(time);
    if (slotMinutes !== null && slotMinutes <= now.totalMinutes) {
      errors.time =
        "That time slot has already passed today (IST). Please select a later slot or a future date.";
    }
  }

  const guestCount = parseGuestCount(guestRaw);
  if (!Number.isFinite(guestCount) || guestCount < 1) {
    errors.guests = "Guest count must be at least 1.";
  }

  const isPrivateDining =
    Number.isFinite(guestCount) &&
    guestCount >= RESTAURANT_INFO.reservations.privateDiningMinGuests;

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    errors,
    isPrivateDining,
    normalized: {
      name,
      phone,
      date,
      weekday,
      time,
      guests: Number.isFinite(guestCount)
        ? guestCount >= 6
          ? typeof guestRaw === "string" && guestRaw.includes("+")
            ? "6+ Guests (Private Dining)"
            : `${guestCount} Guests (Private Dining)`
          : `${guestCount} ${guestCount === 1 ? "Guest" : "Guests"}`
        : "",
      guestCount: Number.isFinite(guestCount) ? guestCount : 0,
      specialRequests,
    },
    confirmationNotice: RESTAURANT_INFO.reservations.confirmationPolicy,
  };
}
