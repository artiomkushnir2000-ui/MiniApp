import type { Prisma } from "@prisma/client";
import { Router } from "express";
import {
  differenceInCalendarDays,
  format,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { prisma } from "../prisma";
import { authGuard } from "../middleware/auth";

const router = Router();

router.use(authGuard);

router.get("/", async (req, res) => {
  const userId = req.userId!;
  const { from, to } = req.query;

  const where: Prisma.OrderWhereInput = {
    userId,
  };

  if (from || to) {
    const dateFilter: Prisma.DateTimeFilter = {};
    if (from) {
      const fromDate = new Date(String(from));
      if (!isNaN(fromDate.getTime())) {
        dateFilter.gte = fromDate;
      }
    }
    if (to) {
      const toDate = new Date(String(to));
      if (!isNaN(toDate.getTime())) {
        dateFilter.lte = toDate;
      }
    }
    if (Object.keys(dateFilter).length > 0) {
      where.orderDate = dateFilter;
    }
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { orderDate: "asc" },
  });

  const totals = orders.reduce(
    (acc, order) => {
      acc.totalProfit += order.profit;
      acc.totalRevenue += order.price;
      acc.totalCost += order.cost;
      acc.ordersCount += 1;
      return acc;
    },
    { totalProfit: 0, totalRevenue: 0, totalCost: 0, ordersCount: 0 },
  );

  const byCategoryMap = new Map<string, { profit: number; revenue: number; cost: number; count: number }>();
  const timeSeriesMap = new Map<
    string,
    { label: string; profit: number; revenue: number; cost: number }
  >();

  let rangeDays = 0;
  if (orders.length >= 2) {
    const firstOrder = orders[0];
    const lastOrder = orders[orders.length - 1];
    if (firstOrder && lastOrder) {
      rangeDays = differenceInCalendarDays(lastOrder.orderDate, firstOrder.orderDate);
    }
  }

  const useWeeklyBuckets = rangeDays <= 92;

  for (const order of orders) {
    const bucketDate = useWeeklyBuckets
      ? startOfWeek(order.orderDate, { weekStartsOn: 1 })
      : startOfMonth(order.orderDate);
    const bucketKey = useWeeklyBuckets
      ? format(bucketDate, "yyyy-'W'II")
      : format(bucketDate, "yyyy-MM");

    if (!timeSeriesMap.has(bucketKey)) {
      timeSeriesMap.set(bucketKey, {
        label: useWeeklyBuckets
          ? format(bucketDate, "d MMM")
          : format(bucketDate, "MMM yyyy"),
        profit: 0,
        revenue: 0,
        cost: 0,
      });
    }

    const bucket = timeSeriesMap.get(bucketKey)!;
    bucket.profit += order.profit;
    bucket.revenue += order.price;
    bucket.cost += order.cost;

    if (!byCategoryMap.has(order.category)) {
      byCategoryMap.set(order.category, {
        profit: 0,
        revenue: 0,
        cost: 0,
        count: 0,
      });
    }
    const categoryBucket = byCategoryMap.get(order.category)!;
    categoryBucket.profit += order.profit;
    categoryBucket.revenue += order.price;
    categoryBucket.cost += order.cost;
    categoryBucket.count += 1;
  }

  return res.json({
    ...totals,
    timeseries: Array.from(timeSeriesMap.values()),
    byCategory: Array.from(byCategoryMap.entries()).map(
      ([category, data]) => ({ category, ...data }),
    ),
  });
});

export default router;
