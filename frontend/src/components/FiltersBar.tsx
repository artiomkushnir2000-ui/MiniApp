import clsx from "clsx";
import type { PeriodPreset } from "../types";

interface FiltersBarProps {
  search: string;
  onSearch: (value: string) => void;
  period: PeriodPreset;
  onPeriodChange: (value: PeriodPreset) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  categories: string[];
}

const periodOptions: { label: string; value: PeriodPreset }[] = [
  { label: "Неделя", value: "week" },
  { label: "Месяц", value: "month" },
  { label: "Год", value: "year" },
  { label: "Всё", value: "all" },
];

export function FiltersBar({
  search,
  onSearch,
  period,
  onPeriodChange,
  category,
  onCategoryChange,
  categories,
}: FiltersBarProps) {
  return (
    <section className="filters">
      <div className="filters__search">
        <input
          type="search"
          placeholder="Поиск по названию или клиенту"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </div>
      <div className="filters__periods">
        {periodOptions.map((option) => (
          <button
            key={option.value}
            className={clsx("chip", option.value === period && "chip--active")}
            onClick={() => onPeriodChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="filters__categories">
        {categories.map((item) => (
          <button
            key={item}
            className={clsx("chip", item === category && "chip--active")}
            onClick={() => onCategoryChange(item)}
          >
            {item === "all" ? "Все" : item}
          </button>
        ))}
      </div>
    </section>
  );
}
