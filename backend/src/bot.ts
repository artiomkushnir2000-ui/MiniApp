import { Markup, Telegraf } from "telegraf";
import { config } from "./config";

export function initBot() {
  if (!config.botToken) {
    console.warn("BOT_TOKEN is not set. Telegram bot is disabled.");
    return null;
  }

  const bot = new Telegraf(config.botToken);

  bot.start((ctx) => {
    const firstName = ctx.from?.first_name ?? "кондитер";
    const buttonText = "Открыть мини-приложение кондитера";
    ctx.reply(
      `Привет, ${firstName}! Веди учёт заказов, расходов и прибыли прямо в Telegram.`,
      {
        reply_markup: {
          keyboard: [
            [
              {
                text: buttonText,
                web_app: { url: config.webAppUrl || "https://t.me" },
              },
            ],
          ],
          resize_keyboard: true,
        },
      },
    );

    if (config.webAppUrl) {
      ctx.reply(
        "Можно открыть мини-приложение и из этого сообщения:",
        Markup.inlineKeyboard([
          Markup.button.webApp(buttonText, config.webAppUrl),
        ]),
      );
    }
  });

  return bot;
}
