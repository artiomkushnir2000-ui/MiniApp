import { useMemo, useState } from "react";
import { useTelegram } from "./context/TelegramContext";
import { useOrders } from "./hooks/useOrders";
import { useStats } from "./hooks/useStats";
import { resolvePeriodRange } from "./lib/dateRange";
import type { Order, OrderPayload, PeriodPreset } from "./types";
import { uploadPhoto } from "./api/client";
import { LoadingScreen } from "./components/LoadingScreen";
import { TelegramGate } from "./components/TelegramGate";
import { ErrorBanner } from "./components/ErrorBanner";
import { TopBar } from "./components/TopBar";
import { FiltersBar } from "./components/FiltersBar";
import { OrderCard } from "./components/OrderCard";
import { EmptyState } from "./components/EmptyState";
import { Fab } from "./components/Fab";
import { OrderFormModal } from "./components/OrderFormModal";
import { BottomNav } from "./components/BottomNav";
import { StatsHighlights } from "./components/StatsHighlights";
import { StatsCharts } from "./components/StatsCharts";

const categories = ["all", "торты", "десерты", "капкейки", "кейк-попсы", "зефир"];

type View = "orders" | "stats";

export default function App() {
  const { tg, token, user, loading: authLoading, error: authError, isTelegramEnv } = useTelegram();
  const [view, setView] = useState<View>("orders");
  const [period, setPeriod] = useState<PeriodPreset>("month");
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  const range = useMemo(() => resolvePeriodRange(period), [period]);
  const filters = useMemo(
    () => ({ period, category, search, ...range }),
    [period, category, search, range],
  );

  const ordersState = useOrders(token, filters);
  const statsState = useStats(token, filters);

  const openCreateModal = () => {
    setEditingOrder(null);
    setIsModalOpen(true);
  };

  const openEditModal = (order: Order) => {
    setEditingOrder(order);
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleSave = async (payload: OrderPayload, id?: number) => {
    if (!token) throw new Error("Нет токена авторизации");
    if (id) {
      await ordersState.update(id, payload);
    } else {
      await ordersState.create(payload);
    }
  };

  const handleDelete = async (order: Order) => {
    if (!token) return;
    if (tg) {
      tg.showPopup(
        {
          title: "Удалить заказ?",
          message: `Удалить «${order.title}»?`,
          buttons: [
            { id: "cancel", type: "close", text: "Отмена" },
            { id: "delete", type: "destructive", text: "Удалить" },
          ],
        },
        async (id?: string) => {
          if (id === "delete") {
            await ordersState.remove(order.id);
          }
        },
      );
    } else if (window.confirm("Удалить заказ?")) {
      await ordersState.remove(order.id);
    }
  };

  const handleUploadPhoto = async (file: File) => {
    if (!token) throw new Error("Нет авторизации для загрузки");
    return uploadPhoto(token, file);
  };

  if (!isTelegramEnv) {
    return <TelegramGate />;
  }

  if (authLoading) {
    return <LoadingScreen label="Подключаем Telegram" />;
  }

  if (authError) {
    return (
      <ErrorBanner
        message={authError}
        action={
          <button type="button" onClick={() => window.location.reload()}>
            Перезапустить
          </button>
        }
      />
    );
  }

  const periodLabel = {
    week: "За неделю",
    month: "За месяц",
    year: "За год",
    all: "За всё время",
  }[period];

  const ordersContent = (
    <>
      <FiltersBar
        search={search}
        onSearch={setSearch}
        period={period}
        onPeriodChange={setPeriod}
        category={category}
        onCategoryChange={setCategory}
        categories={categories}
      />
      {ordersState.loading && <p className="muted">Обновляем список...</p>}
      {ordersState.error && <ErrorBanner message={ordersState.error} />}
      {ordersState.orders.length ? (
        <div className="orders-list">
          {ordersState.orders.map((order) => (
            <OrderCard key={order.id} order={order} onEdit={openEditModal} onDelete={handleDelete} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Заказов пока нет"
          description="Нажмите на +, чтобы добавить первый заказ"
          action={
            <button type="button" className="primary" onClick={openCreateModal}>
              Добавить заказ
            </button>
          }
        />
      )}
      <Fab onClick={openCreateModal} />
    </>
  );

  const statsContent = (
    <div className="stats-view">
      {statsState.loading && <p className="muted">Считаем показатели...</p>}
      <StatsHighlights stats={statsState.stats} />
      {statsState.error && <ErrorBanner message={statsState.error} />}
      <StatsCharts stats={statsState.stats} />
    </div>
  );

  return (
    <div className="app-shell">
      <TopBar name={user?.first_name} stats={statsState.stats} periodLabel={periodLabel} />
      <section className="screen">{view === "orders" ? ordersContent : statsContent}</section>
      <BottomNav active={view} onChange={setView} />
      <OrderFormModal
        open={isModalOpen}
        mode={editingOrder ? "edit" : "create"}
        order={editingOrder ?? undefined}
        categories={categories}
        tg={tg}
        onClose={closeModal}
        onSave={handleSave}
        onDelete={ordersState.remove}
        onUploadPhoto={handleUploadPhoto}
      />
    </div>
  );
}
