import { generateDeterministicFallbackResponse } from "../utils/faqFallback";

const CHAT_ENDPOINT = "/.netlify/functions/chat";
const REQUEST_TIMEOUT_MS = 18000;

const ALLOWED_ACTIONS = new Set([
  "view_menu",
  "request_reservation",
  "view_order_summary",
  "order_whatsapp",
  "send_event_inquiry",
  "contact_restaurant",
  "get_directions",
  "explore_about",
  "our_chef",
]);

const ALLOWED_WORKFLOWS = new Set(["reservation", "order", "event_inquiry"]);

function sanitizeServerResponse(data) {
  if (!data || typeof data !== "object" || typeof data.reply !== "string") {
    return null;
  }

  const actions = Array.isArray(data.actions)
    ? data.actions.filter((a) => typeof a === "string" && ALLOWED_ACTIONS.has(a))
    : [];

  const relevantMenuItemIds = Array.isArray(data.relevantMenuItemIds)
    ? data.relevantMenuItemIds.filter((id) => typeof id === "string")
    : [];

  const workflow =
    typeof data.workflow === "string" && ALLOWED_WORKFLOWS.has(data.workflow)
      ? data.workflow
      : null;

  return {
    reply: data.reply.trim(),
    intent: typeof data.intent === "string" ? data.intent : "general",
    actions,
    relevantMenuItemIds,
    workflow,
    isFallback: Boolean(data.isFallback),
    budgetResult: data.budgetResult || null,
  };
}

/**
 * Sends a message to the Netlify serverless endpoint (never calls Gemini from the browser).
 * Falls back cleanly to deterministic FAQ support on network/quota/API errors.
 */
export async function sendChatMessage({ message, history = [], signal }) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", forwardAbort, { once: true });
  }

  // Strip sensitive/unnecessary fields from history before sending
  const cleanHistory = history
    .slice(-10)
    .filter(
      (msg) =>
        msg &&
        (msg.role === "user" || msg.role === "assistant") &&
        typeof msg.text === "string" &&
        msg.text.trim().length > 0 &&
        !msg.containsPersonalData
    )
    .map((msg) => ({
      role: msg.role,
      text: msg.text.slice(0, 800),
    }));

  try {
    const response = await fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: String(message || "").trim().slice(0, 800),
        history: cleanHistory,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errPayload = null;
      try {
        errPayload = await response.json();
      } catch {
        errPayload = null;
      }

      if (errPayload?.fallback) {
        const sanitized = sanitizeServerResponse(errPayload.fallback);
        if (sanitized) return { ...sanitized, isFallback: true };
      }

      const fallback = generateDeterministicFallbackResponse(message);
      return {
        ...fallback,
        serverErrorStatus: response.status,
      };
    }

    const data = await response.json();
    const sanitized = sanitizeServerResponse(data);
    if (!sanitized || !sanitized.reply) {
      return generateDeterministicFallbackResponse(message);
    }

    return sanitized;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error?.name === "AbortError" && signal?.aborted) {
      throw error;
    }
    const fallback = generateDeterministicFallbackResponse(message);
    return {
      ...fallback,
      networkError: true,
    };
  } finally {
    if (signal) {
      signal.removeEventListener("abort", forwardAbort);
    }
  }
}
