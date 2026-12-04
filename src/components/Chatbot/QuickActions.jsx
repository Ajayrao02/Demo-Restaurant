const QUICK_ACTIONS = [
  { id: "explore_menu", label: "Explore Menu" },
  { id: "chefs_special", label: "Chef's Special" },
  { id: "reserve_table", label: "Reserve a Table" },
  { id: "budget_dining", label: "Budget Dining" },
  { id: "order_food", label: "Order Food" },
  { id: "home_delivery", label: "Home Delivery" },
  { id: "private_events", label: "Private Events" },
  { id: "opening_hours", label: "Opening Hours" },
  { id: "get_directions", label: "Get Directions" },
  { id: "contact_maison", label: "Contact Maison" },
];

function QuickActions({ onSelect, disabled }) {
  return (
    <div className="maison-quick-actions" role="region" aria-label="Quick actions">
      <div className="maison-quick-actions-track">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action.id}
            type="button"
            className="maison-quick-chip"
            onClick={() => onSelect(action.id)}
            disabled={disabled}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default QuickActions;
