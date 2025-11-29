import { formatISO, startOfDay, subDays, subMonths, subYears } from "date-fns";
import type { PeriodPreset } from "../types";

export function resolvePeriodRange(period: PeriodPreset) {
  const today = startOfDay(new Date());

  if (period === "all") {
    return { from: undefined, to: undefined };
  }

  let from: Date;
  switch (period) {
    case "week":
      from = subDays(today, 7);
      break;
    case "month":
      from = subMonths(today, 1);
      break;
    case "year":
    default:
      from = subYears(today, 1);
      break;
  }

  return {
    from: formatISO(from, { representation: "date" }),
    to: formatISO(today, { representation: "date" }),
  };
}
