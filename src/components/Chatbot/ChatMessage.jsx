import React from "react";
import { formatINR, getMenuItemById } from "../../utils/restaurantData";
import { getWhatsAppConfig } from "../../utils/whatsapp";

const ACTION_LABELS = {
  view_menu: "View Full Menu",
  request_reservation: "Request Reservation",
  view_order_summary: "View Order Summary",
  order_whatsapp: "Order on WhatsApp",
  send_event_inquiry: "Send Event Inquiry",
  contact_restaurant: "Contact Restaurant",
  get_directions: "Get Directions",
  explore_about: "Explore About Maison",
  our_chef: "Meet Chef Arjun Mehta",
};

function formatTimestamp(isoString) {
  if (!isoString) return "";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(isoString));
  } catch {
    return "";
  }
}

function ChatMessage({
  message,
  onAction,
  onAddToOrder,
  onRetry,
}) {
  const isUser = message.role === "user";
  const whatsappConfig = getWhatsAppConfig();

  const relevantDishes = (message.relevantMenuItemIds || [])
    .map((id) => getMenuItemById(id))
    .filter(Boolean);

  const visibleActions = (message.actions || []).filter((actionId) => {
    if (actionId === "order_whatsapp" && !whatsappConfig.enabled) {
      return false;
    }
    return Boolean(ACTION_LABELS[actionId]);
  });

  return (
    <div
      className={`maison-chat-msg ${
        isUser ? "maison-chat-msg--user" : "maison-chat-msg--assistant"
      }`}
    >
      <div
        className={`maison-chat-bubble ${
          isUser ? "maison-chat-bubble--user" : "maison-chat-bubble--assistant"
        }${message.isError ? " maison-chat-bubble--error" : ""}`}
      >
        {message.isFallback && !isUser && (
          <div className="maison-chat-badge">Verified Schedule & Menu Mode</div>
        )}

        <div className="maison-chat-text">
          {String(message.text || "")
            .split("\n")
            .map((line, index) => (
              <React.Fragment key={index}>
                {line}
                {index < String(message.text || "").split("\n").length - 1 && (
                  <br />
                )}
              </React.Fragment>
            ))}
        </div>

        {relevantDishes.length > 0 && !isUser && (
          <div className="maison-chat-dishes" aria-label="Recommended dishes">
            {relevantDishes.map((dish) => (
              <div key={dish.id} className="maison-chat-dish-card">
                <div className="maison-chat-dish-info">
                  <div className="maison-chat-dish-top">
                    <span className="maison-chat-dish-name">{dish.name}</span>
                    <span className="maison-chat-dish-price">
                      {formatINR(dish.price)}
                    </span>
                  </div>
                  <p className="maison-chat-dish-desc">{dish.desc}</p>
                </div>
                {onAddToOrder && (
                  <button
                    type="button"
                    className="maison-chat-dish-add"
                    onClick={() => onAddToOrder(dish)}
                    aria-label={`Add ${dish.name} to order`}
                  >
                    + Add
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {visibleActions.length > 0 && !isUser && (
          <div className="maison-chat-actions">
            {visibleActions.map((actionId) => (
              <button
                key={actionId}
                type="button"
                className="maison-chat-action-btn"
                onClick={() => onAction(actionId)}
              >
                {ACTION_LABELS[actionId]}
              </button>
            ))}
          </div>
        )}

        {message.isError && onRetry && (
          <div className="maison-chat-retry-wrap">
            <button
              type="button"
              className="maison-chat-retry-btn"
              onClick={() => onRetry(message.retryText)}
            >
              Retry message
            </button>
          </div>
        )}
      </div>

      <span className="maison-chat-time">
        {isUser ? "You" : "Maison Concierge"}
        {message.timestamp ? ` · ${formatTimestamp(message.timestamp)}` : ""}
      </span>
    </div>
  );
}

export default ChatMessage;
