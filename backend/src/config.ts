import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

const rootDir = path.resolve(__dirname, "..");
const possibleEnvFiles = [
  path.resolve(rootDir, ".env"),
  path.resolve(rootDir, "../.env"),
  path.resolve(process.cwd(), ".env"),
];

for (const envPath of possibleEnvFiles) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    break;
  }
}

const uploadDir = process.env.UPLOAD_DIR
  ? path.resolve(rootDir, process.env.UPLOAD_DIR)
  : path.resolve(rootDir, "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

export const config = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  botToken: process.env.BOT_TOKEN ?? "",
  webAppUrl: process.env.WEBAPP_URL ?? "",
  jwtSecret: process.env.TOKEN_SECRET ?? "",
  uploadDir,
};

export function ensureSecrets() {
  const missing: string[] = [];
  if (!config.jwtSecret) missing.push("TOKEN_SECRET");
  if (!config.botToken) missing.push("BOT_TOKEN");
  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }
}
