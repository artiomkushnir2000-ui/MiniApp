import { useEffect, useMemo, useRef, useState } from "react";
import type { Order, OrderPayload } from "../types";
import type { TelegramWebApp } from "../types/telegram";

interface OrderFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  order?: Order | null;
  categories: string[];
  tg: TelegramWebApp | null;
  onClose: () => void;
  onSave: (payload: OrderPayload, id?: number) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
  onUploadPhoto: (file: File) => Promise<string>;
}

const defaultForm: OrderPayload = {
  title: "",
  customerName: "",
  category: "",
  cost: 0,
  price: 0,
  orderDate: new Date().toISOString().slice(0, 10),
  notes: "",
  photoUrl: "",
};

export function OrderFormModal({
  open,
  mode,
  order,
  categories,
  tg,
  onClose,
  onSave,
  onDelete,
  onUploadPhoto,
}: OrderFormModalProps) {
  const [form, setForm] = useState<OrderPayload>(defaultForm);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (order && mode === "edit") {
      setForm({
        title: order.title,
        customerName: order.customerName ?? "",
        category: order.category,
        cost: order.cost,
        price: order.price,
        orderDate: order.orderDate.slice(0, 10),
        notes: order.notes ?? "",
        photoUrl: order.photoUrl ?? "",
      });
    } else {
      setForm({
        ...defaultForm,
        category: categories.find((item) => item !== "all") ?? "торты",
        orderDate: new Date().toISOString().slice(0, 10),
      });
    }
  }, [order, mode, categories]);

  useEffect(() => {
    if (!tg) return;
    if (!open) {
      tg.MainButton.hide();
      return;
    }

    const handleClick = () => formRef.current?.requestSubmit();
    tg.MainButton.setParams({
      text: mode === "create" ? "Сохранить заказ" : "Обновить заказ",
    });
    tg.MainButton.show();
    tg.MainButton.onClick(handleClick);

    return () => {
      tg.MainButton.offClick(handleClick);
      tg.MainButton.hide();
    };
  }, [tg, open, mode]);

  const heading = mode === "create" ? "Новый заказ" : "Редактировать";

  const isValid = useMemo(() => {
    return Boolean(form.title && form.category && form.cost >= 0 && form.price >= 0);
  }, [form]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValid) {
      setError("Заполните обязательные поля");
      return;
    }

    try {
      setError(null);
      const payload: OrderPayload = {
        title: form.title.trim(),
        customerName: form.customerName?.trim() || undefined,
        category: form.category,
        cost: form.cost,
        price: form.price,
        orderDate: form.orderDate,
        notes: form.notes?.trim() || undefined,
        photoUrl: form.photoUrl || undefined,
      };
      await onSave(payload, order?.id);
      tg?.showPopup({ message: "Заказ сохранён", buttons: [{ type: "ok", text: "Ок" }] });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось сохранить заказ");
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const photoUrl = await onUploadPhoto(file);
      setForm((prev) => ({ ...prev, photoUrl }));
      tg?.showPopup({ message: "Фото обновлено", buttons: [{ type: "ok", text: "Ок" }] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки фото");
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = () =>
    new Promise<boolean>((resolve) => {
      if (tg) {
        tg.showPopup(
          {
            title: "Удалить заказ?",
            message: "Это действие нельзя отменить.",
            buttons: [
              { id: "cancel", type: "close", text: "Отмена" },
              { id: "delete", type: "destructive", text: "Удалить" },
            ],
          },
          (id?: string) => resolve(id === "delete"),
        );
      } else {
        resolve(window.confirm("Удалить заказ?"));
      }
    });

  const handleDelete = async () => {
    if (!order || !onDelete) return;
    const confirmed = await confirmDelete();
    if (!confirmed) return;
    await onDelete(order.id);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="modal">
      <div className="modal__backdrop" onClick={onClose} />
      <div className="modal__content">
        <header>
          <div>
            <p className="muted">{mode === "create" ? "Создание" : "Редактирование"}</p>
            <h2>{heading}</h2>
          </div>
          <button className="ghost" onClick={onClose}>
            ✕
          </button>
        </header>
        <form ref={formRef} onSubmit={handleSubmit} className="modal__form">
          <label>
            <span>Название *</span>
            <input value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} required />
          </label>
          <label>
            <span>Имя клиента</span>
            <input
              value={form.customerName ?? ""}
              onChange={(e) => setForm((prev) => ({ ...prev, customerName: e.target.value }))}
            />
          </label>
          <label>
            <span>Категория *</span>
            <select value={form.category} onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}>
              {categories
                .filter((item) => item !== "all")
                .map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
            </select>
          </label>
          <div className="modal__row">
            <label>
              <span>Себестоимость *</span>
              <input
                type="number"
                min={0}
                inputMode="decimal"
                value={form.cost}
                onChange={(e) => setForm((prev) => ({ ...prev, cost: Number(e.target.value) }))}
              />
            </label>
            <label>
              <span>Цена продажи *</span>
              <input
                type="number"
                min={0}
                inputMode="decimal"
                value={form.price}
                onChange={(e) => setForm((prev) => ({ ...prev, price: Number(e.target.value) }))}
              />
            </label>
          </div>
          <label>
            <span>Дата выполнения *</span>
            <input
              type="date"
              value={form.orderDate}
              onChange={(e) => setForm((prev) => ({ ...prev, orderDate: e.target.value }))}
            />
          </label>
          <label>
            <span>Комментарии</span>
            <textarea
              rows={3}
              value={form.notes ?? ""}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            />
          </label>
          <label className="upload-field">
            <span>Фото заказа</span>
            <div className="upload-field__body">
              {form.photoUrl ? <img src={form.photoUrl} alt="Превью" /> : <p>Пока без фото</p>}
              <div>
                <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} />
                {uploading && <p className="muted">Загружаем...</p>}
              </div>
            </div>
          </label>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="primary" disabled={!isValid}>
            {mode === "create" ? "Сохранить" : "Обновить"}
          </button>
          {mode === "edit" && onDelete && (
            <button type="button" className="danger" onClick={handleDelete}>
              Удалить заказ
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
