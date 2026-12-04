import {
  ALL_MENU_ITEMS,
  MENU_CATEGORIES,
  RESTAURANT_INFO,
  formatINR,
  getVerifiedContactState,
} from "./restaurantData.js";
import {
  getScheduledOpeningStatus,
  getTodaysSpecialsStatus,
} from "./openingStatus.js";
import {
  parseBudgetQuery,
  recommendMealsByBudget,
} from "./mealRecommendation.js";

/**
 * Deterministic 24/7 FAQ fallback engine powered strictly by restaurant-data.json.
 * Never pretends to be AI-generated.
 */
export function generateDeterministicFallbackResponse(userMessage) {
  const text = String(userMessage || "").trim();
  const lower = text.toLowerCase();
  const contactState = getVerifiedContactState();

  const fallbackHeader =
    "[Offline Concierge Mode] Live AI responses are currently unavailable, so I am answering directly from Maison's verified menu and schedule.\n\n";

  // 1. Opening hours & open/closed status
  if (
    /\b(open|close|closing|hours|timing|timings|schedule|khulta|band|aaj|today|monday|tuesday)\b/i.test(
      lower
    ) &&
    !/\bspecial\b/i.test(lower)
  ) {
    const status = getScheduledOpeningStatus();
    return {
      reply: `${fallbackHeader}${status.detailMessage}\n\n${status.disclaimer}`,
      intent: "opening_hours",
      actions: ["request_reservation", "contact_restaurant"],
      relevantMenuItemIds: [],
      workflow: null,
      isFallback: true,
    };
  }

  // 2. Today's special
  if (/\b(special|specials|today'?s\s*special|aaj\s*ka\s*special)\b/i.test(lower)) {
    const specials = getTodaysSpecialsStatus();
    return {
      reply: `${fallbackHeader}${specials.message}`,
      intent: "todays_special",
      actions: ["view_menu", "request_reservation"],
      relevantMenuItemIds: specials.configured
        ? []
        : [
            "burrata-heirloom-tomato",
            "charcoal-ribeye",
            "valrhona-dark-chocolate-ganache",
          ],
      workflow: null,
      isFallback: true,
    };
  }

  // 3. Budget dining / meal recommendation
  const parsedBudget = parseBudgetQuery(text);
  if (
    parsedBudget.budget !== null ||
    /\b(budget|cheap|affordable|kitne\s*mein|mein\s*kya|under\s*₹?\d+)\b/i.test(
      lower
    )
  ) {
    const rec = recommendMealsByBudget(parsedBudget);
    if (!rec.feasible) {
      return {
        reply: `${fallbackHeader}${rec.message}`,
        intent: "budget_recommendation",
        actions: ["view_menu", "view_order_summary"],
        relevantMenuItemIds: rec.lowestDish ? [rec.lowestDish.id] : [],
        workflow: null,
        isFallback: true,
      };
    }

    const lines = rec.items.map(
      (item) =>
        `• ${item.name} × ${item.quantity} — ${item.formattedUnitPrice} each = ${item.formattedItemSubtotal}`
    );
    const replyParts = [
      `${fallbackHeader}Within your ${rec.formattedBudget} budget (for ${rec.guests} ${
        rec.guests === 1 ? "guest" : "guests"
      }), here is a valid selection from Maison's menu:`,
      lines.join("\n"),
      `Total: ${rec.formattedTotalPrice} | Remaining budget: ${rec.formattedRemainingBudget}`,
      rec.strictVegNote ? rec.strictVegNote : null,
      rec.disclaimers.join(" "),
    ].filter(Boolean);

    return {
      reply: replyParts.join("\n\n"),
      intent: "budget_recommendation",
      actions: ["view_menu", "view_order_summary", "request_reservation"],
      relevantMenuItemIds: rec.items.map((i) => i.id),
      workflow: null,
      isFallback: true,
    };
  }

  // 4. Birthday & private events
  if (
    /\b(birthday|anniversary|private\s*dining|private\s*event|party|celebration|corporate|gathering|event)\b/i.test(
      lower
    )
  ) {
    return {
      reply: `${fallbackHeader}We would be glad to help you inquire about hosting a celebration or private dining experience at Maison (groups of 6+ guests are handled as private dining inquiries). Please fill out the event inquiry form below so our team can review availability and arrangements.`,
      intent: "event_inquiry",
      actions: ["send_event_inquiry", "contact_restaurant"],
      relevantMenuItemIds: [],
      workflow: "event_inquiry",
      isFallback: true,
    };
  }

  // 5. Table reservation
  if (
    /\b(reserve|reservation|book|booking|table|seat|seating)\b/i.test(lower)
  ) {
    return {
      reply: `${fallbackHeader}Maison accepts reservation requests for ${RESTAURANT_INFO.schedule.openingDaysDisplay} between ${RESTAURANT_INFO.reservations.slots[0]} and ${RESTAURANT_INFO.reservations.slots[RESTAURANT_INFO.reservations.slots.length - 1]} (IST). Please complete the reservation request form below. ${RESTAURANT_INFO.reservations.confirmationPolicy}`,
      intent: "reservation",
      actions: ["request_reservation", "contact_restaurant"],
      relevantMenuItemIds: [],
      workflow: "reservation",
      isFallback: true,
    };
  }

  // 6. Food ordering / delivery / takeaway
  if (
    /\b(order|food\s*order|delivery|home\s*delivery|takeaway|takeout|parcel|cart)\b/i.test(
      lower
    )
  ) {
    const deliveryNote =
      RESTAURANT_INFO.operations.homeDeliveryAvailable === true
        ? "Home delivery is enabled."
        : "Home delivery and online payment are not currently configured for automatic dispatch. You can build an order list below to review prices and inquire with our team about availability.";
    return {
      reply: `${fallbackHeader}${deliveryNote}`,
      intent: "order_inquiry",
      actions: ["view_order_summary", "view_menu", "contact_restaurant"],
      relevantMenuItemIds: [],
      workflow: "order",
      isFallback: true,
    };
  }

  // 7. Address / location / directions
  if (
    /\b(address|where|location|directions|map|park\s*street|delhi|kahan|kidhar)\b/i.test(
      lower
    )
  ) {
    return {
      reply: `${fallbackHeader}Maison is located at ${RESTAURANT_INFO.address.full}. You can view our location section and map on the main page.`,
      intent: "location",
      actions: ["get_directions", "contact_restaurant"],
      relevantMenuItemIds: [],
      workflow: null,
      isFallback: true,
    };
  }

  // 8. Contact details
  if (/\b(contact|phone|call|email|whatsapp|number)\b/i.test(lower)) {
    const verificationNote = contactState.verifiedContactStatus
      ? "These contact channels are verified."
      : "Please note: the listed phone and email on the website are pending owner verification, and automated WhatsApp inquiries are currently disabled.";
    return {
      reply: `${fallbackHeader}Listed restaurant contact details:\n• Phone: ${contactState.listedPhone}\n• Email: ${contactState.listedEmail}\n\n${verificationNote}`,
      intent: "contact",
      actions: ["contact_restaurant", "get_directions"],
      relevantMenuItemIds: [],
      workflow: null,
      isFallback: true,
    };
  }

  // 9. Menu / Chef's Pick / Signature / Dishes
  if (
    /\b(menu|dish|dishes|eat|food|starter|starters|main|dessert|wine|chef|price|cost|khana)\b/i.test(
      lower
    )
  ) {
    const summaryLines = MENU_CATEGORIES.map((group) => {
      const itemsText = group.items
        .map(
          (item) =>
            `${item.name} (${formatINR(item.price)}${
              item.tag ? ` · ${item.tag}` : ""
            })`
        )
        .join(", ");
      return `• ${group.category}: ${itemsText}`;
    });

    return {
      reply: `${fallbackHeader}Here is Maison's seasonal menu:\n${summaryLines.join(
        "\n"
      )}\n\nPrices are in INR and subject to seasonal availability.`,
      intent: "menu",
      actions: ["view_menu", "view_order_summary", "request_reservation"],
      relevantMenuItemIds: ALL_MENU_ITEMS.slice(0, 4).map((i) => i.id),
      workflow: null,
      isFallback: true,
    };
  }

  // Default helpful fallback
  return {
    reply: `${fallbackHeader}I can help with Maison's menu & INR prices, budget meal suggestions, opening schedule (Tue–Sun, 6:00 PM – 11:00 PM IST; closed Mondays), table reservation requests, food order inquiries, private events, and location (${RESTAURANT_INFO.address.full}). Please choose a topic or quick action below.`,
    intent: "general_fallback",
    actions: [
      "view_menu",
      "request_reservation",
      "view_order_summary",
      "contact_restaurant",
    ],
    relevantMenuItemIds: [],
    workflow: null,
    isFallback: true,
  };
}
