import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ChatMessage from "./ChatMessage";
import QuickActions from "./QuickActions";
import BookingForm from "./BookingForm";
import EventInquiry from "./EventInquiry";
import OrderSummary from "./OrderSummary";
import { sendChatMessage } from "../../services/chatService";
import {
  ALL_MENU_ITEMS,
  MENU_CATEGORIES,
  RESTAURANT_INFO,
  formatINR,
  getMenuItemById,
  getVerifiedContactState,
} from "../../utils/restaurantData";
import {
  getScheduledOpeningStatus,
  getTodaysSpecialsStatus,
} from "../../utils/openingStatus";
import {
  parseBudgetQuery,
  recommendMealsByBudget,
} from "../../utils/mealRecommendation";
import {
  buildWhatsAppUrl,
  formatOrderWhatsAppMessage,
  getWhatsAppConfig,
} from "../../utils/whatsapp";
import "./Chatbot.css";

const WELCOME_MESSAGE =
  "Welcome to Maison! I'm your AI Dining Concierge. Whether you're exploring our seasonal menu, planning a special evening, or requesting a table reservation, I'm here to assist you. How may I help you today?";

const SESSION_STORAGE_KEY = "maison_concierge_session_v1";
const MAX_STORED_MESSAGES = 30;

function createMessage(role, text, extra = {}) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    text,
    timestamp: new Date().toISOString(),
    actions: extra.actions || [],
    relevantMenuItemIds: extra.relevantMenuItemIds || [],
    isFallback: Boolean(extra.isFallback),
    isError: Boolean(extra.isError),
    retryText: extra.retryText || "",
    containsPersonalData: Boolean(extra.containsPersonalData),
  };
}

function loadInitialSession() {
  const defaultMessages = [createMessage("assistant", WELCOME_MESSAGE)];
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return { messages: defaultMessages, cartItems: [] };
    const parsed = JSON.parse(raw);

    const restoredMessages = Array.isArray(parsed?.messages)
      ? parsed.messages
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.text === "string" &&
              !m.containsPersonalData
          )
          .slice(-MAX_STORED_MESSAGES)
      : [];

    const restoredCart = Array.isArray(parsed?.cart)
      ? parsed.cart
          .map((entry) => {
            const item = getMenuItemById(entry?.id);
            const qty = Number(entry?.quantity);
            if (!item || !Number.isInteger(qty) || qty < 1) return null;
            return { ...item, quantity: Math.min(qty, 20) };
          })
          .filter(Boolean)
      : [];

    return {
      messages: restoredMessages.length > 0 ? restoredMessages : defaultMessages,
      cartItems: restoredCart,
    };
  } catch {
    return { messages: defaultMessages, cartItems: [] };
  }
}

function isSafeHttpsUrl(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function Chatbot() {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);
  const [messages, setMessages] = useState(() => loadInitialSession().messages);
  const [cartItems, setCartItems] = useState(() => loadInitialSession().cartItems);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeWorkflow, setActiveWorkflow] = useState(null); // "reservation" | "order" | "event_inquiry" | null

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const abortControllerRef = useRef(null);
  const lastSubmissionRef = useRef({ text: "", time: 0 });

  const openingStatus = getScheduledOpeningStatus();
  const contactState = getVerifiedContactState();
  const whatsappConfig = getWhatsAppConfig();

  // Persist non-sensitive conversation history & cart in sessionStorage
  useEffect(() => {
    try {
      const safeMessages = messages
        .filter((m) => !m.containsPersonalData && !m.isError)
        .slice(-MAX_STORED_MESSAGES);
      const safeCart = cartItems.map((i) => ({
        id: i.id,
        quantity: i.quantity,
      }));
      sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ messages: safeMessages, cart: safeCart })
      );
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [messages, cartItems]);

  // Auto-scroll to latest message or active workflow
  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, activeWorkflow, isOpen, isMinimized]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && !isMinimized && !activeWorkflow) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isMinimized, activeWorkflow]);

  // Escape key closes or minimizes chat panel
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const navigateInternal = (path) => {
    navigate(path);
    if (window.innerWidth <= 600) {
      setIsOpen(false);
    }
  };

  const appendAssistantMessage = (text, extra = {}) => {
    setMessages((prev) => [...prev, createMessage("assistant", text, extra)]);
  };

  const handleUpdateCartQty = (dish, nextQty) => {
    setCartItems((prev) => {
      if (nextQty <= 0) {
        return prev.filter((item) => item.id !== dish.id);
      }
      const exists = prev.some((item) => item.id === dish.id);
      if (exists) {
        return prev.map((item) =>
          item.id === dish.id
            ? { ...item, quantity: Math.min(nextQty, 20) }
            : item
        );
      }
      return [...prev, { ...dish, quantity: Math.min(nextQty, 20) }];
    });
  };

  const handleRemoveCartItem = (dishId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== dishId));
  };

  const handleAddDishFromCard = (dish) => {
    const existing = cartItems.find((i) => i.id === dish.id);
    const nextQty = existing ? existing.quantity + 1 : 1;
    handleUpdateCartQty(dish, nextQty);
    setActiveWorkflow("order");
  };

  const handleContextualAction = (actionId) => {
    switch (actionId) {
      case "view_menu":
        navigateInternal("/#menu");
        break;
      case "request_reservation":
        setActiveWorkflow("reservation");
        break;
      case "view_order_summary":
        setActiveWorkflow("order");
        break;
      case "send_event_inquiry":
        setActiveWorkflow("event_inquiry");
        break;
      case "contact_restaurant":
        navigateInternal("/#contact");
        break;
      case "get_directions":
        if (
          contactState.verifiedDirectionsUrl &&
          isSafeHttpsUrl(contactState.verifiedDirectionsUrl)
        ) {
          window.open(
            contactState.verifiedDirectionsUrl,
            "_blank",
            "noopener,noreferrer"
          );
        } else {
          navigateInternal("/#contact");
        }
        break;
      case "explore_about":
        navigateInternal("/about");
        break;
      case "our_chef":
        navigateInternal("/#chef");
        break;
      case "order_whatsapp":
        if (whatsappConfig.enabled && cartItems.length > 0) {
          const subtotal = cartItems.reduce(
            (s, i) => s + i.price * i.quantity,
            0
          );
          const url = buildWhatsAppUrl(
            formatOrderWhatsAppMessage({ items: cartItems, subtotal })
          );
          if (url) {
            window.open(url, "_blank", "noopener,noreferrer");
          }
        } else {
          setActiveWorkflow("order");
        }
        break;
      default:
        break;
    }
  };

  const handleQuickAction = (actionId) => {
    if (isLoading) return;

    switch (actionId) {
      case "explore_menu": {
        setActiveWorkflow(null);
        const lines = MENU_CATEGORIES.map(
          (cat) =>
            `${cat.category}: ${cat.items
              .map(
                (i) =>
                  `${i.name} (${formatINR(i.price)}${
                    i.tag ? ` · ${i.tag}` : ""
                  })`
              )
              .join(", ")}`
        );
        appendAssistantMessage(
          `Here is Maison's seasonal menu (prices in INR, subject to seasonal availability):\n\n${lines.join(
            "\n\n"
          )}\n\nWould you like dish recommendations or to start a food order inquiry?`,
          {
            actions: ["view_menu", "view_order_summary", "request_reservation"],
            relevantMenuItemIds: [
              "burrata-heirloom-tomato",
              "charcoal-ribeye",
              "truffle-risotto",
              "valrhona-dark-chocolate-ganache",
            ],
          }
        );
        break;
      }

      case "chefs_special": {
        setActiveWorkflow(null);
        const specials = getTodaysSpecialsStatus();
        appendAssistantMessage(specials.message, {
          actions: ["view_menu", "request_reservation"],
          relevantMenuItemIds: specials.configured
            ? []
            : [
                "burrata-heirloom-tomato",
                "charcoal-ribeye",
                "valrhona-dark-chocolate-ganache",
              ],
        });
        break;
      }

      case "reserve_table":
        setActiveWorkflow("reservation");
        break;

      case "budget_dining": {
        setActiveWorkflow(null);
        const lowestDish = [...ALL_MENU_ITEMS].sort(
          (a, b) => a.price - b.price
        )[0];
        appendAssistantMessage(
          `I can recommend verified combinations from our menu that stay strictly within your budget. Maison's dishes start at ${formatINR(
            lowestDish.price
          )} (${lowestDish.name}) up to ${formatINR(
            2850
          )} (Charcoal Ribeye).\n\nTell me your total budget (or per-person budget), number of guests, and any preference — for example: "₹2500 mein 2 log kya kha sakte hain?" or "Vegetarian options under ₹2000".`,
          {
            actions: ["view_menu", "view_order_summary"],
          }
        );
        break;
      }

      case "order_food":
        setActiveWorkflow("order");
        break;

      case "home_delivery": {
        setActiveWorkflow(null);
        const { operations } = RESTAURANT_INFO;
        const deliveryMsg =
          operations.homeDeliveryAvailable === true
            ? `Home delivery is available${
                operations.deliveryAreas
                  ? ` in: ${operations.deliveryAreas}`
                  : ""
              }.${
                operations.deliveryCharges
                  ? ` Delivery charges: ${operations.deliveryCharges}.`
                  : ""
              }`
            : `Home delivery and takeaway options are not currently configured for online dispatch at Maison. You can review our menu and build a food order summary below to inquire with our restaurant team directly.`;
        appendAssistantMessage(deliveryMsg, {
          actions: ["view_order_summary", "contact_restaurant"],
        });
        break;
      }

      case "private_events":
        setActiveWorkflow("event_inquiry");
        break;

      case "opening_hours": {
        setActiveWorkflow(null);
        const status = getScheduledOpeningStatus();
        appendAssistantMessage(
          `${status.detailMessage}\n\n${status.disclaimer}`,
          {
            actions: ["request_reservation", "contact_restaurant"],
          }
        );
        break;
      }

      case "get_directions": {
        setActiveWorkflow(null);
        appendAssistantMessage(
          `Maison is located at ${RESTAURANT_INFO.address.full}. Tap "Get Directions" below to view our location & map section.`,
          {
            actions: ["get_directions", "contact_restaurant"],
          }
        );
        break;
      }

      case "contact_maison": {
        setActiveWorkflow(null);
        const whatsappLine = whatsappConfig.enabled
          ? `\n• Verified WhatsApp Inquiries: +${whatsappConfig.normalizedNumber} (Active)`
          : "";
        const verificationNote = whatsappConfig.enabled
          ? "You can send table, food order, or event inquiries directly via WhatsApp using the forms here. Listed website phone/email are pending separate verification."
          : contactState.verifiedContactStatus
          ? "These contact details are verified."
          : "Note: The listed phone and email on the website are pending owner verification, and automated WhatsApp inquiries are currently disabled.";
        appendAssistantMessage(
          `Maison Contact Details:\n• Address: ${RESTAURANT_INFO.address.full}\n• Listed Phone: ${contactState.listedPhone}\n• Listed Email: ${contactState.listedEmail}${whatsappLine}\n\n${verificationNote}`,
          {
            actions: ["contact_restaurant", "request_reservation"],
          }
        );
        break;
      }

      default:
        break;
    }
  };

  const handleSendMessage = async (overrideText = null) => {
    const rawText = typeof overrideText === "string" ? overrideText : inputValue;
    const text = rawText.trim();
    if (!text || isLoading) return;

    const nowMs = Date.now();
    if (
      lastSubmissionRef.current.text === text &&
      nowMs - lastSubmissionRef.current.time < 2000
    ) {
      return;
    }
    lastSubmissionRef.current = { text, time: nowMs };

    if (!overrideText) {
      setInputValue("");
    }
    setActiveWorkflow(null);

    const userMsg = createMessage("user", text);
    const historySnapshot = [...messages];
    setMessages((prev) => [...prev, userMsg]);

    // Fast deterministic intercept for direct explicit budget queries if desired?
    // Still route through chatService so Gemini responds in customer's language (English/Hindi/Hinglish)
    // using server-side deterministic calculation, and if API fails, fallback uses local deterministic calculation.
    setIsLoading(true);
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await sendChatMessage({
        message: text,
        history: historySnapshot,
        signal: controller.signal,
      });

      // Validate budget results locally too if budget query detected & response was not deterministic
      let replyText = response.reply;
      let relevantIds = response.relevantMenuItemIds || [];
      let actions = response.actions || [];

      if (response.intent === "budget_recommendation" && !response.budgetResult) {
        const parsed = parseBudgetQuery(text);
        if (parsed.budget !== null) {
          const calc = recommendMealsByBudget(parsed);
          if (!calc.feasible && calc.reason === "below_minimum") {
            replyText = calc.message;
            relevantIds = calc.lowestDish ? [calc.lowestDish.id] : [];
          }
        }
      }

      appendAssistantMessage(replyText, {
        actions,
        relevantMenuItemIds: relevantIds,
        isFallback: response.isFallback,
      });

      if (response.workflow) {
        setActiveWorkflow(response.workflow);
      }
    } catch (err) {
      if (err?.name === "AbortError") {
        return;
      }
      appendAssistantMessage(
        "I encountered a temporary connection issue while preparing your response. Please try again.",
        {
          isError: true,
          retryText: text,
        }
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearConversation = () => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setActiveWorkflow(null);
    setMessages([createMessage("assistant", WELCOME_MESSAGE)]);
    setCartItems([]);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleOpenChat = () => {
    setIsOpen(true);
    setIsMinimized(false);
    setShowTooltip(false);
  };

  return (
    <div className="maison-concierge-root">
      {/* Floating Launcher */}
      {(!isOpen || isMinimized) && (
        <div className="maison-launcher-wrap">
          {showTooltip && !isOpen && (
            <div className="maison-launcher-tooltip" role="status">
              <span>Need help?</span>
              <button
                type="button"
                className="maison-tooltip-dismiss"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTooltip(false);
                }}
                aria-label="Dismiss concierge tooltip"
              >
                ×
              </button>
            </div>
          )}

          <button
            type="button"
            className="maison-launcher-btn"
            onClick={handleOpenChat}
            aria-label={
              isMinimized
                ? "Restore MAISON AI Concierge"
                : "Open MAISON AI Concierge"
            }
            aria-expanded={isOpen && !isMinimized}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3a7 7 0 0 0-7 7v4l-1.5 2.5A1 1 0 0 0 4.35 18H19.65a1 1 0 0 0 .85-1.5L19 14v-4a7 7 0 0 0-7-7Z" />
              <path d="M9.5 18a2.5 2.5 0 0 0 5 0" />
            </svg>
            {cartItems.length > 0 && (
              <span className="maison-launcher-badge" aria-label={`${cartItems.length} items in order`}>
                {cartItems.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Chat Panel */}
      {isOpen && !isMinimized && (
        <section
          className="maison-chat-panel"
          role="dialog"
          aria-label="MAISON AI Concierge"
        >
          {/* Header */}
          <header className="maison-chat-header">
            <div className="maison-header-brand">
              <div className="maison-header-title-row">
                <h2 className="maison-header-title">
                  MAISON<span>.</span>
                </h2>
                <span className="maison-header-subtitle">AI Concierge</span>
              </div>
              <div className="maison-availability-row">
                <span
                  className={`maison-status-dot ${
                    openingStatus.isWithinScheduledHours ? "open" : "scheduled"
                  }`}
                  aria-hidden="true"
                ></span>
                <span className="maison-availability-text">
                  {openingStatus.statusLabel} · Tue–Sun 6–11 PM IST
                </span>
              </div>
            </div>

            <div className="maison-header-controls">
              <button
                type="button"
                className="maison-icon-btn"
                onClick={handleClearConversation}
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="M19 6l-1 14H6L5 6" />
                </svg>
              </button>

              <button
                type="button"
                className="maison-icon-btn"
                onClick={() => setIsMinimized(true)}
                title="Minimize concierge"
                aria-label="Minimize concierge"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                </svg>
              </button>

              <button
                type="button"
                className="maison-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Close concierge"
                aria-label="Close concierge"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
          </header>

          {/* Quick Actions */}
          <QuickActions onSelect={handleQuickAction} disabled={isLoading} />

          {/* Messages & Active Workflow */}
          <div
            className="maison-chat-body"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                onAction={handleContextualAction}
                onAddToOrder={handleAddDishFromCard}
                onRetry={(retryText) => handleSendMessage(retryText)}
              />
            ))}

            {isLoading && (
              <div className="maison-chat-msg maison-chat-msg--assistant">
                <div
                  className="maison-chat-bubble maison-chat-bubble--assistant maison-typing-bubble"
                  aria-label="Maison Concierge is typing"
                >
                  <span className="maison-typing-dot"></span>
                  <span className="maison-typing-dot"></span>
                  <span className="maison-typing-dot"></span>
                </div>
              </div>
            )}

            {activeWorkflow === "reservation" && (
              <BookingForm
                onCancel={() => setActiveWorkflow(null)}
                onComplete={(summaryText) => {
                  setActiveWorkflow(null);
                  appendAssistantMessage(summaryText, {
                    containsPersonalData: true,
                    actions: ["view_menu", "contact_restaurant"],
                  });
                }}
              />
            )}

            {activeWorkflow === "order" && (
              <OrderSummary
                cartItems={cartItems}
                onUpdateQty={handleUpdateCartQty}
                onRemoveItem={handleRemoveCartItem}
                onClearCart={() => setCartItems([])}
                onCancel={() => setActiveWorkflow(null)}
                onComplete={(summaryText) => {
                  setActiveWorkflow(null);
                  appendAssistantMessage(summaryText, {
                    containsPersonalData: true,
                    actions: ["view_menu", "contact_restaurant"],
                  });
                }}
              />
            )}

            {activeWorkflow === "event_inquiry" && (
              <EventInquiry
                onCancel={() => setActiveWorkflow(null)}
                onComplete={(summaryText) => {
                  setActiveWorkflow(null);
                  appendAssistantMessage(summaryText, {
                    containsPersonalData: true,
                    actions: ["view_menu", "contact_restaurant"],
                  });
                }}
              />
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Composer */}
          <form
            className="maison-chat-composer"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            <textarea
              ref={inputRef}
              className="maison-chat-input"
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about menu, ₹ budget, reservations..."
              maxLength={800}
              aria-label="Message MAISON AI Concierge"
              disabled={isLoading}
            />
            <button
              type="submit"
              className="maison-chat-send"
              disabled={!inputValue.trim() || isLoading}
              aria-label="Send message"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m22 2-7 20-4-9-9-4Z" />
                <path d="M22 2 11 13" />
              </svg>
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

export default Chatbot;
