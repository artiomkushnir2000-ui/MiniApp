import crypto from "node:crypto";

export interface TelegramInitData {
  user?: {
    id: number;
    first_name?: string;
    last_name?: string;
    username?: string;
    language_code?: string;
    photo_url?: string;
  };
  auth_date?: string;
  query_id?: string;
  hash?: string;
  [key: string]: unknown;
}

function buildDataCheckString(params: URLSearchParams) {
  const dataPairs: string[] = [];
  params.forEach((value, key) => {
    if (key === "hash") return;
    dataPairs.push(`${key}=${value}`);
  });
  return dataPairs.sort().join("\n");
}

export function verifyTelegramInitData(initData: string, botToken: string) {
  if (!initData) {
    throw new Error("initData is required");
  }
  if (!botToken) {
    throw new Error("BOT_TOKEN is not configured");
  }

  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");
  if (!receivedHash) {
    throw new Error("Missing hash in initData");
  }

  const dataCheckString = buildDataCheckString(params);
  const secretKey = crypto
    .createHash("sha256")
    .update(botToken)
    .digest();
  const computedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  if (computedHash !== receivedHash) {
    throw new Error("Invalid initData signature");
  }

  const result: TelegramInitData = {};
  params.forEach((value, key) => {
    if (key === "hash") {
      result.hash = value;
      return;
    }
    if (key === "user") {
      try {
        result.user = JSON.parse(value);
      } catch (error) {
        throw new Error("Failed to parse Telegram user payload");
      }
      return;
    }
    result[key] = value;
  });

  return result;
}
