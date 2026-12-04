import { RESTAURANT_INFO, formatINR } from "./restaurantData.js";

/**
 * Strips non-digit characters and normalizes Indian 10-digit numbers to international digits.
 */
export function normalizeWhatsAppNumber(rawNumber) {
  if (!rawNumber || typeof rawNumber !== "string") {
    return null;
  }
  const digits = rawNumber.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length >= 11 && digits.length <= 15) {
    return digits;
  }
  return null;
}

export function getWhatsAppConfig() {
  const { contact } = RESTAURANT_INFO;
  const normalizedNumber = normalizeWhatsAppNumber(contact.whatsappNumber);
  const isVerified = Boolean(contact.whatsappVerified && normalizedNumber);

  return {
    enabled: isVerified,
    normalizedNumber: isVerified ? normalizedNumber : null,
    reason: isVerified
      ? "Verified WhatsApp inquiry channel is active."
      : "WhatsApp inquiry destination is not verified or configured by the restaurant owner yet.",
  };
}

export function buildWhatsAppUrl(message) {
  const config = getWhatsAppConfig();
  if (!config.enabled || !config.normalizedNumber) {
    return null;
  }
  const safeMessage = String(message || "").trim().slice(0, 1500);
  if (!safeMessage) {
    return null;
  }
  return `https://wa.me/${config.normalizedNumber}?text=${encodeURIComponent(
    safeMessage
  )}`;
}

export function formatReservationWhatsAppMessage(booking) {
  const lines = [
    "Hello Maison Team,",
    "I would like to request a table reservation:",
    `• Name: ${booking.name}`,
    booking.phone ? `• Phone: ${booking.phone}` : null,
    `• Date: ${booking.date}`,
    `• Preferred Time: ${booking.time}`,
    `• Guests: ${booking.guests}`,
    booking.specialRequests
      ? `• Special Requirements: ${booking.specialRequests}`
      : null,
    "",
    "Please let me know if this slot is available.",
  ].filter(Boolean);

  return lines.join("\n");
}

export function formatOrderWhatsAppMessage(order) {
  const itemLines = (order.items || []).map(
    (item) =>
      `• ${item.name} × ${item.quantity} (${formatINR(
        item.price * item.quantity
      )})`
  );
  const lines = [
    "Hello Maison Team,",
    "I would like to inquire about a food order:",
    ...itemLines,
    `• Estimated Menu Subtotal: ${formatINR(order.subtotal)} (excluding applicable taxes/charges, if any)`,
    order.customerName ? `• Name: ${order.customerName}` : null,
    order.notes ? `• Notes / Delivery or Takeaway Query: ${order.notes}` : null,
    "",
    "Could you please confirm item availability and ordering/pickup options?",
  ].filter(Boolean);

  return lines.join("\n");
}

export function formatBirthdayWhatsAppMessage(inquiry) {
  const lines = [
    "Hello Maison Team,",
    "I would like to inquire about hosting a birthday celebration at Maison:",
    `• Name: ${inquiry.name}`,
    `• Event Type: ${inquiry.eventType || "Birthday Celebration"}`,
    `• Preferred Date: ${inquiry.date}`,
    `• Number of Guests: ${inquiry.guests}`,
    inquiry.budget ? `• Approximate Budget: ${inquiry.budget}` : null,
    inquiry.specialRequests
      ? `• Special Requirements: ${inquiry.specialRequests}`
      : null,
    "",
    "Please share availability and arrangement details.",
  ].filter(Boolean);

  return lines.join("\n");
}

export function formatPrivateDiningWhatsAppMessage(inquiry) {
  const lines = [
    "Hello Maison Team,",
    "I would like to submit a private dining / event inquiry:",
    `• Name: ${inquiry.name}`,
    `• Occasion: ${inquiry.eventType || "Private Dining"}`,
    `• Preferred Date: ${inquiry.date}`,
    `• Number of Guests: ${inquiry.guests}`,
    inquiry.budget ? `• Approximate Budget: ${inquiry.budget}` : null,
    inquiry.specialRequests
      ? `• Special Requirements: ${inquiry.specialRequests}`
      : null,
    "",
    "Please let me know about private dining availability and next steps.",
  ].filter(Boolean);

  return lines.join("\n");
}

export function formatGeneralInquiryWhatsAppMessage(text) {
  return `Hello Maison Team,\n\nI have an inquiry:\n${String(text || "").trim()}`;
}
