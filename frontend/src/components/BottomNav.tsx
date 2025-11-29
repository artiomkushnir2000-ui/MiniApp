type NavView = "orders" | "stats";

interface BottomNavProps {
  active: NavView;
  onChange: (view: NavView) => void;
}

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav">
      <button className={active === "orders" ? "active" : ""} onClick={() => onChange("orders")}>
        📋 Заказы
      </button>
      <button className={active === "stats" ? "active" : ""} onClick={() => onChange("stats")}>
        📊 Статистика
      </button>
    </nav>
  );
}
