import { useState } from "react";
import {
  MENU_CATEGORIES,
  RESTAURANT_INFO,
  formatINR,
  getVerifiedContactState,
} from "../../utils/restaurantData";
import {
  buildWhatsAppUrl,
  formatOrderWhatsAppMessage,
  getWhatsAppConfig,
} from "../../utils/whatsapp";

function OrderSummary({
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCancel,
  onComplete,
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [showReview, setShowReview] = useState(false);

  const whatsappConfig = getWhatsAppConfig();
  const contactState = getVerifiedContactState();
  const { operations } = RESTAURANT_INFO;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const categories = ["All", ...MENU_CATEGORIES.map((c) => c.category)];
  const visibleGroups =
    selectedCategory === "All"
      ? MENU_CATEGORIES
      : MENU_CATEGORIES.filter((c) => c.category === selectedCategory);

  const getItemQty = (id) => {
    const found = cartItems.find((i) => i.id === id);
    return found ? found.quantity : 0;
  };

  const whatsappUrl =
    showReview && cartItems.length > 0 && whatsappConfig.enabled
      ? buildWhatsAppUrl(
          formatOrderWhatsAppMessage({
            items: cartItems,
            subtotal,
            customerName: customerName.trim(),
            notes: notes.trim(),
          })
        )
      : null;

  return (
    <div className="maison-workflow-card" role="region" aria-label="Food ordering assistant">
      <div className="maison-workflow-header">
        <h4>Food Order Inquiry</h4>
        <button
          type="button"
          className="maison-workflow-close"
          onClick={onCancel}
        >
          Close
        </button>
      </div>

      {!showReview ? (
        <>
          <div className="maison-order-cats" role="tablist" aria-label="Menu categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`maison-order-cat-pill ${
                  selectedCategory === cat ? "active" : ""
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="maison-order-menu-list">
            {visibleGroups.map((group) => (
              <div key={group.category} className="maison-order-group">
                <div className="maison-order-group-title">{group.category}</div>
                {group.items.map((item) => {
                  const qty = getItemQty(item.id);
                  return (
                    <div key={item.id} className="maison-order-item-row">
                      <div className="maison-order-item-meta">
                        <span className="maison-order-item-name">
                          {item.name}
                        </span>
                        <span className="maison-order-item-price">
                          {formatINR(item.price)}
                        </span>
                      </div>
                      <div className="maison-qty-controls">
                        {qty > 0 ? (
                          <>
                            <button
                              type="button"
                              className="maison-qty-btn"
                              onClick={() => onUpdateQty(item, qty - 1)}
                              aria-label={`Decrease ${item.name} quantity`}
                            >
                              −
                            </button>
                            <span className="maison-qty-val">{qty}</span>
                            <button
                              type="button"
                              className="maison-qty-btn"
                              onClick={() => onUpdateQty(item, qty + 1)}
                              aria-label={`Increase ${item.name} quantity`}
                            >
                              +
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="maison-add-btn"
                            onClick={() => onUpdateQty(item, 1)}
                          >
                            Add
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="maison-order-footer">
            <div className="maison-order-subtotal">
              <span>
                Menu Subtotal ({cartItems.reduce((s, i) => s + i.quantity, 0)}{" "}
                items)
              </span>
              <strong>{formatINR(subtotal)}</strong>
            </div>
            <div className="maison-workflow-actions">
              <button
                type="button"
                className="maison-btn-primary"
                disabled={cartItems.length === 0}
                onClick={() => setShowReview(true)}
              >
                Review Order Summary
              </button>
              {cartItems.length > 0 && (
                <button
                  type="button"
                  className="maison-btn-secondary"
                  onClick={onClearCart}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="maison-order-review">
          <div className="maison-order-review-items">
            {cartItems.map((item) => (
              <div key={item.id} className="maison-review-row">
                <div>
                  <div className="maison-review-name">
                    {item.name} × {item.quantity}
                  </div>
                  <div className="maison-review-sub">
                    {formatINR(item.price)} each
                  </div>
                </div>
                <div className="maison-review-right">
                  <span>{formatINR(item.price * item.quantity)}</span>
                  <button
                    type="button"
                    className="maison-remove-link"
                    onClick={() => {
                      onRemoveItem(item.id);
                      if (cartItems.length <= 1) setShowReview(false);
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="maison-order-subtotal">
            <span>Estimated Subtotal</span>
            <strong>{formatINR(subtotal)}</strong>
          </div>

          <p className="maison-workflow-policy">
            {operations.taxesAndAdditionalCharges
              ? `Additional charges: ${operations.taxesAndAdditionalCharges}.`
              : "Applicable taxes or packaging/delivery charges are not configured online and may apply."}
          </p>

          <p className="maison-workflow-notice">
            {operations.homeDeliveryAvailable === true
              ? "Home delivery is enabled—please confirm your address in the inquiry."
              : "Online payment and home delivery dispatch are not configured. You can use this summary to inquire about dish availability or pickup with Maison's team."}
          </p>

          <div className="maison-field">
            <label htmlFor="chat-order-name">Your Name (optional)</label>
            <input
              id="chat-order-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Name for inquiry"
              maxLength={80}
            />
          </div>

          <div className="maison-field">
            <label htmlFor="chat-order-notes">Notes (optional)</label>
            <input
              id="chat-order-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pickup timing, dietary questions..."
              maxLength={200}
            />
          </div>

          {whatsappUrl ? (
            <div className="maison-workflow-actions">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="maison-btn-primary"
                onClick={() =>
                  onComplete?.(
                    `Prepared food order inquiry (${cartItems.length} dish selection, subtotal ${formatINR(
                      subtotal
                    )}). Please send it via WhatsApp for team confirmation.`
                  )
                }
              >
                Inquire via WhatsApp
              </a>
              <button
                type="button"
                className="maison-btn-secondary"
                onClick={() => setShowReview(false)}
              >
                Edit Items
              </button>
            </div>
          ) : (
            <div className="maison-unverified-box">
              <p>
                <strong>Direct ordering channel unavailable:</strong>{" "}
                {whatsappConfig.reason}
              </p>
              <p className="maison-contact-fallback">
                {contactState.verifiedContactStatus
                  ? `Please call ${contactState.listedPhone} or email ${contactState.listedEmail} with your order selection.`
                  : `Listed contact details (${contactState.listedPhone} / ${contactState.listedEmail}) are pending owner verification. No order has been placed.`}
              </p>
              <div className="maison-workflow-actions">
                <button
                  type="button"
                  className="maison-btn-secondary"
                  onClick={() => setShowReview(false)}
                >
                  Edit Items
                </button>
                <button
                  type="button"
                  className="maison-btn-secondary"
                  onClick={() =>
                    onComplete?.(
                      `Reviewed order summary (${formatINR(
                        subtotal
                      )} subtotal). Online ordering is not yet active—please contact Maison through a verified channel to inquire about availability.`
                    )
                  }
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default OrderSummary;
