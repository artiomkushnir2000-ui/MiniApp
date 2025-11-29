import type { Prisma } from "@prisma/client";
import { Router } from "express";
import { prisma } from "../prisma";
import { authGuard } from "../middleware/auth";

const router = Router();

router.use(authGuard);

router.get("/", async (req, res) => {
  const userId = req.userId!;
  const { from, to, category, search } = req.query;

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

  if (category && typeof category === "string" && category !== "all") {
    where.category = category;
  }

  if (search && typeof search === "string") {
    where.OR = [
      { title: { contains: search } },
      { customerName: { contains: search } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { orderDate: "desc" },
  });

  return res.json({ orders });
});

router.post("/", async (req, res) => {
  const userId = req.userId!;
  const { title, customerName, category, cost, price, orderDate, notes, photoUrl } =
    req.body as Record<string, unknown>;

  if (!title || !category || cost === undefined || price === undefined || !orderDate) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const numericCost = Number(cost);
  const numericPrice = Number(price);

  if (numericCost < 0 || numericPrice < 0) {
    return res
      .status(400)
      .json({ message: "Cost and price must be positive numbers" });
  }

  const parsedDate = new Date(String(orderDate));
  if (isNaN(parsedDate.getTime())) {
    return res.status(400).json({ message: "Дата заказа указана неверно" });
  }

  const order = await prisma.order.create({
    data: {
      title: String(title),
      customerName: customerName ? String(customerName) : null,
      category: String(category),
      cost: numericCost,
      price: numericPrice,
      profit: numericPrice - numericCost,
      orderDate: parsedDate,
      notes: notes ? String(notes) : null,
      photoUrl: photoUrl ? String(photoUrl) : null,
      userId,
    },
  });

  return res.status(201).json({ order });
});

router.put("/:id", async (req, res) => {
  const userId = req.userId!;
  const orderId = Number(req.params.id);

  const existing = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!existing) {
    return res.status(404).json({ message: "Order not found" });
  }

  const { title, customerName, category, cost, price, orderDate, notes, photoUrl } =
    req.body as Record<string, unknown>;

  const numericCost = cost !== undefined ? Number(cost) : existing.cost;
  const numericPrice = price !== undefined ? Number(price) : existing.price;

  if (numericCost < 0 || numericPrice < 0) {
    return res
      .status(400)
      .json({ message: "Cost and price must be positive numbers" });
  }

  const updateData: Record<string, unknown> = {
    cost: numericCost,
    price: numericPrice,
    profit: numericPrice - numericCost,
  };

  if (title !== undefined) updateData.title = String(title);
  if (category !== undefined) updateData.category = String(category);
  if (orderDate !== undefined) {
    const nextDate = new Date(String(orderDate));
    if (isNaN(nextDate.getTime())) {
      return res.status(400).json({ message: "Дата заказа указана неверно" });
    }
    updateData.orderDate = nextDate;
  }
  if (notes !== undefined) updateData.notes = notes ? String(notes) : null;
  if (photoUrl !== undefined) updateData.photoUrl = photoUrl ? String(photoUrl) : null;
  if (customerName !== undefined) {
    updateData.customerName = customerName ? String(customerName) : null;
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: updateData,
  });

  return res.json({ order: updated });
});

router.delete("/:id", async (req, res) => {
  const userId = req.userId!;
  const orderId = Number(req.params.id);

  const existing = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!existing) {
    return res.status(404).json({ message: "Order not found" });
  }

  await prisma.order.delete({ where: { id: orderId } });
  return res.status(204).send();
});

export default router;
