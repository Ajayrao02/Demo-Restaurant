import restaurantData from "../data/restaurant-data.json" with { type: "json" };

const inrFormatter = new Intl.NumberFormat(
  restaurantData.restaurant.currency.locale || "en-IN",
  {
    style: "currency",
    currency: restaurantData.restaurant.currency.code || "INR",
    maximumFractionDigits: 0,
  }
);

export function formatINR(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) {
    return "₹0";
  }
  return inrFormatter.format(numeric);
}

export const RESTAURANT_INFO = restaurantData.restaurant;
export const MENU_CATEGORIES = restaurantData.menuCategories;
export const ALL_MENU_ITEMS = restaurantData.menuCategories.flatMap(
  (group) => group.items
);

export function getMenuItemById(id) {
  return ALL_MENU_ITEMS.find((item) => item.id === id) || null;
}

export function getVerifiedContactState() {
  const { contact, operations } = restaurantData.restaurant;
  const hasVerifiedWhatsapp = Boolean(
    contact.whatsappVerified && contact.whatsappNumber
  );
  const hasVerifiedPhone = Boolean(
    contact.verifiedContactStatus && contact.listedPhone
  );
  const hasVerifiedEmail = Boolean(
    contact.verifiedContactStatus && contact.listedEmail
  );
  const hasVerifiedDirections = Boolean(operations.verifiedDirectionsUrl);

  return {
    listedPhone: contact.listedPhone,
    listedEmail: contact.listedEmail,
    verifiedContactStatus: Boolean(contact.verifiedContactStatus),
    hasVerifiedWhatsapp,
    hasVerifiedPhone,
    hasVerifiedEmail,
    hasVerifiedDirections,
    onlineOrderingUrl: operations.onlineOrderingUrl || null,
    verifiedDirectionsUrl: operations.verifiedDirectionsUrl || null,
  };
}

export default restaurantData;
