import { Router } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma";
import { config, ensureSecrets } from "../config";
import { verifyTelegramInitData } from "../utils/telegram";

const router = Router();

router.post("/telegram", async (req, res) => {
  const { initData } = req.body as { initData?: string };
  if (!initData) {
    return res.status(400).json({ message: "initData is required" });
  }

  ensureSecrets();

  try {
    const { user } = verifyTelegramInitData(initData, config.botToken);
    if (!user?.id) {
      return res.status(400).json({ message: "Telegram user data is missing" });
    }

    const telegramId = user.id.toString();
    const dbUser = await prisma.user.upsert({
      where: { telegramId },
      update: { updatedAt: new Date() },
      create: { telegramId },
    });

    const token = jwt.sign({ userId: dbUser.id }, config.jwtSecret, {
      expiresIn: "7d",
    });

    return res.json({
      userId: dbUser.id,
      token,
      profile: user,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to verify initData";
    return res.status(401).json({ message });
  }
});

export default router;
