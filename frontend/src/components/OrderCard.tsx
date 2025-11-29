import { formatDate, formatCurrency } from "../lib/format";
import type { Order } from "../types";

interface OrderCardProps {
  order: Order;
  onEdit: (order: Order) => void;
  onDelete: (order: Order) => void;
}

export function OrderCard({ order, onEdit, onDelete }: OrderCardProps) {
  const profitIsPositive = order.profit >= 0;

  return (
    <article className="order-card">
      <div className="order-card__media">
        {order.photoUrl ? (
          <img src={order.photoUrl} alt={order.title} loading="lazy" />
        ) : (
          <div className="order-card__placeholder">📸</div>
        )}
      </div>
      <div className="order-card__body">
        <div className="order-card__header">
          <div>
            <h3>{order.title}</h3>
            <p>
              {order.customerName || "Без имени"} · {order.category}
            </p>
          </div>
          <button className="ghost" onClick={() => onEdit(order)}>
            ✏️
          </button>
        </div>
        <div className="order-card__meta">
          <span>{formatDate(order.orderDate)}</span>
          <button className="ghost" onClick={() => onDelete(order)}>
            🗑️
          </button>
        </div>
        <div className="order-card__footer">
          <div>
            <p className="label">Себестоимость</p>
            <p>{formatCurrency(order.cost)}</p>
          </div>
          <div>
            <p className="label">Продажа</p>
            <p>{formatCurrency(order.price)}</p>
          </div>
          <div>
            <p className="label">Прибыль</p>
            <p className={profitIsPositive ? "positive" : "negative"}>
              {formatCurrency(order.profit)}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
