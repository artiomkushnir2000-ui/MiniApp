import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import { config, ensureSecrets } from "./config";
import apiRouter from "./routes";
import { initBot } from "./bot";
import { prisma } from "./prisma";

ensureSecrets();

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.use("/uploads", express.static(config.uploadDir));
app.use("/api", apiRouter);

const distPath = path.resolve(__dirname, "../../frontend/dist");
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ message: err.message || "Internal server error" });
});

const server = app.listen(config.port, () => {
  console.log(`Backend ready on port ${config.port}`);
});

const bot = initBot();
const shutdown = (signal: NodeJS.Signals) => {
  console.log(`Received ${signal}, shutting down...`);
  if (bot) {
    bot.stop(signal);
  }
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

if (bot) {
  bot.launch().then(() => console.log("Telegram bot launched"));
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
