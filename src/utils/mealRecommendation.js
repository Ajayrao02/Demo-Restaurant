import { ALL_MENU_ITEMS, RESTAURANT_INFO, formatINR } from "./restaurantData.js";

const HINDI_NUMBER_WORDS = {
  ek: 1,
  one: 1,
  single: 1,
  do: 2,
  two: 2,
  couple: 2,
  teen: 3,
  three: 3,
  char: 4,
  chaar: 4,
  four: 4,
  paanch: 5,
  panch: 5,
  five: 5,
  chhe: 6,
  six: 6,
};

/**
 * Extracts budget, guest count, dietary, and category cues from natural English/Hindi/Hinglish text.
 */
export function parseBudgetQuery(text) {
  const lower = String(text || "").toLowerCase();

  // Match currency amounts like ₹500, rs 2000, inr 1500, 1,500, or 500 mein/budget/under
  let budget = null;
  const currencyMatch =
    lower.match(/(?:₹|rs\.?|inr)\s*([\d,]+)/i) ||
    lower.match(/([\d,]+)\s*(?:rupees|rs|inr|mein|me|under|budget|tak)/i) ||
    lower.match(/(?:under|below|within|budget(?:\s+of)?)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/i);

  if (currencyMatch) {
    budget = Number(currencyMatch[1].replace(/,/g, ""));
  }

  let budgetPerPerson = null;
  if (budget !== null && /\b(per\s*person|per\s*head|each|prati\s*vyakti)\b/i.test(lower)) {
    budgetPerPerson = budget;
  }

  let guests = null;
  const digitGuestMatch = lower.match(
    /(\d+)\s*(?:guests?|people|persons?|log|logo|members?|pax)/i
  );
  if (digitGuestMatch) {
    guests = Number(digitGuestMatch[1]);
  } else {
    for (const [word, num] of Object.entries(HINDI_NUMBER_WORDS)) {
      const regex = new RegExp(
        `\\b${word}\\s*(?:guests?|people|persons?|log|logo|members?)\\b`,
        "i"
      );
      if (regex.test(lower)) {
        guests = num;
        break;
      }
    }
  }

  let dietaryPreference = "any";
  if (/\b(non[-\s]?veg|meat|beef|fish|seafood|chicken|tuna|scallops|seabass)\b/i.test(lower)) {
    dietaryPreference = "non-veg";
  } else if (/\b(veg|vegetarian|shakahari)\b/i.test(lower)) {
    dietaryPreference = "vegetarian";
  }

  let categoryPreference = null;
  if (/\bstarter|appetizer|soup\b/i.test(lower)) {
    categoryPreference = "Starters";
  } else if (/\bmain\s*course|mains|entree\b/i.test(lower)) {
    categoryPreference = "Main Course";
  } else if (/\bdessert|sweet|chocolate|wine\b/i.test(lower)) {
    categoryPreference = "Desserts & Wine";
  }

  return {
    budget,
    budgetPerPerson,
    guests,
    dietaryPreference,
    categoryPreference,
  };
}

function getEffectivePool(dietaryPreference, categoryPreference) {
  let pool = [...ALL_MENU_ITEMS];

  if (categoryPreference) {
    const catFiltered = pool.filter(
      (item) => item.category.toLowerCase() === categoryPreference.toLowerCase()
    );
    if (catFiltered.length > 0) {
      pool = catFiltered;
    }
  }

  if (dietaryPreference === "vegetarian") {
    // Only Truffle Risotto is explicitly tagged Vegetarian in the menu data.
    const verifiedVeg = pool.filter(
      (item) => item.dietary?.explicitLabel === "Vegetarian"
    );
    return {
      pool: verifiedVeg,
      strictVegNote:
        "Only Truffle Risotto (₹1,650) carries an explicit Vegetarian tag on Maison's menu. Other meat-free dishes (such as Wild Mushroom Soup ₹650, Burrata & Heirloom Tomato ₹850, and desserts) do not carry a verified vegetarian label in our data—please confirm preparation ingredients with our kitchen team.",
    };
  }

  if (dietaryPreference === "non-veg") {
    pool = pool.filter((item) => item.dietary?.containsMeatOrSeafood);
  }

  return { pool, strictVegNote: null };
}

/**
 * Deterministic budget recommendation engine.
 * Never exceeds the budget and never invents dishes or prices.
 */
export function recommendMealsByBudget({
  budget = null,
  budgetPerPerson = null,
  guests = 1,
  dietaryPreference = "any",
  categoryPreference = null,
} = {}) {
  const safeGuests =
    Number.isFinite(Number(guests)) && Number(guests) > 0
      ? Math.floor(Number(guests))
      : 1;

  let totalBudget = null;
  if (Number.isFinite(Number(budgetPerPerson)) && Number(budgetPerPerson) > 0) {
    totalBudget = Number(budgetPerPerson) * safeGuests;
  } else if (Number.isFinite(Number(budget)) && Number(budget) > 0) {
    totalBudget = Number(budget);
  }

  const lowestMenuDish = [...ALL_MENU_ITEMS].sort((a, b) => a.price - b.price)[0];
  const { pool, strictVegNote } = getEffectivePool(
    dietaryPreference,
    categoryPreference
  );

  if (totalBudget === null) {
    return {
      feasible: false,
      reason: "missing_budget",
      lowestDish: lowestMenuDish,
      message:
        "Please share your total budget (or per-person budget) and number of guests in INR so I can calculate valid combinations from Maison's menu.",
    };
  }

  if (pool.length === 0) {
    return {
      feasible: false,
      reason: "no_matching_items",
      budget: totalBudget,
      guests: safeGuests,
      lowestDish: lowestMenuDish,
      strictVegNote,
      message: strictVegNote
        ? `No dishes in that category are explicitly verified as vegetarian on our menu. ${strictVegNote}`
        : "No listed menu dishes matched your selected filter.",
    };
  }

  const lowestInPool = [...pool].sort((a, b) => a.price - b.price)[0];

  if (totalBudget < lowestInPool.price) {
    return {
      feasible: false,
      reason: "below_minimum",
      budget: totalBudget,
      formattedBudget: formatINR(totalBudget),
      guests: safeGuests,
      lowestDish: lowestInPool,
      strictVegNote,
      message:
        dietaryPreference === "vegetarian"
          ? `Maison's only explicitly tagged Vegetarian dish is ${lowestInPool.name} at ${formatINR(
              lowestInPool.price
            )}, so no verified vegetarian dish fits a ${formatINR(
              totalBudget
            )} total budget. Would you like suggestions for a higher budget? ${
              strictVegNote || ""
            }`
          : `Maison's lowest-priced listed dish is ${lowestMenuDish.name} at ${formatINR(
              lowestMenuDish.price
            )}, so no listed dish fits a ${formatINR(
              totalBudget
            )} total budget. Would you like recommendations for a higher budget?`,
    };
  }

  // Build deterministic combination within budget.
  // Prioritize variety across categories (Main Course, Starters, Desserts & Wine) without exceeding totalBudget.
  const sortedByCategoryPriority = [...pool].sort((a, b) => {
    const priority = { "Main Course": 1, Starters: 2, "Desserts & Wine": 3 };
    const pa = priority[a.category] || 4;
    const pb = priority[b.category] || 4;
    if (pa !== pb) return pa - pb;
    return b.price - a.price;
  });

  // First try to pick distinct dishes to offer a well-rounded meal within budget
  const counts = new Map();
  let runningTotal = 0;

  // Pass 1: try to pick affordable diverse items starting with main course if budget allows, or cheapest valid items
  const affordable = sortedByCategoryPriority.filter(
    (item) => item.price <= totalBudget
  );

  // If budget allows a main course + something else, prefer balanced selection; otherwise pick highest-value combination
  for (const item of affordable) {
    if (runningTotal + item.price <= totalBudget) {
      counts.set(item.id, (counts.get(item.id) || 0) + 1);
      runningTotal += item.price;
    }
  }

  // Pass 2: if guests > 1 and budget still has room, add additional portions of already selected items or cheapest affordable items
  const cheapestFirst = [...affordable].sort((a, b) => a.price - b.price);
  let safetyCounter = 0;
  while (
    cheapestFirst.length > 0 &&
    runningTotal + cheapestFirst[0].price <= totalBudget &&
    safetyCounter < 10
  ) {
    safetyCounter += 1;
    let added = false;
    for (const item of affordable) {
      const currentQty = counts.get(item.id) || 0;
      if (currentQty < safeGuests && runningTotal + item.price <= totalBudget) {
        counts.set(item.id, currentQty + 1);
        runningTotal += item.price;
        added = true;
        break;
      }
    }
    if (!added) {
      for (const item of cheapestFirst) {
        if (runningTotal + item.price <= totalBudget) {
          counts.set(item.id, (counts.get(item.id) || 0) + 1);
          runningTotal += item.price;
          added = true;
          break;
        }
      }
    }
    if (!added) break;
  }

  const recommendations = [];
  for (const item of ALL_MENU_ITEMS) {
    const qty = counts.get(item.id);
    if (qty > 0) {
      const itemSubtotal = item.price * qty;
      recommendations.push({
        id: item.id,
        name: item.name,
        category: item.category,
        tag: item.tag || null,
        quantity: qty,
        unitPrice: item.price,
        formattedUnitPrice: formatINR(item.price),
        itemSubtotal,
        formattedItemSubtotal: formatINR(itemSubtotal),
      });
    }
  }

  const remainingBudget = totalBudget - runningTotal;
  const taxesNote = RESTAURANT_INFO.operations.taxesAndAdditionalCharges
    ? `Additional charges: ${RESTAURANT_INFO.operations.taxesAndAdditionalCharges}.`
    : "Taxes or additional charges are not configured in our system and may apply.";

  return {
    feasible: true,
    budget: totalBudget,
    formattedBudget: formatINR(totalBudget),
    guests: safeGuests,
    dietaryPreference,
    items: recommendations,
    totalPrice: runningTotal,
    formattedTotalPrice: formatINR(runningTotal),
    remainingBudget,
    formattedRemainingBudget: formatINR(remainingBudget),
    strictVegNote,
    disclaimers: [
      "Serving sizes are not listed on our menu, so we cannot guarantee whether this selection is sufficient for your party size.",
      `Menu prices are subject to seasonal availability. ${taxesNote}`,
    ],
  };
}
