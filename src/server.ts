import app from "./app.js";
import { pool } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

async function startServer() {
  try {
    await pool.query("SELECT 1");
    logger.info("Database connected");

    const server = app.listen(env.PORT, () => {
      logger.info({ port: env.PORT }, "Server started");
    });

    const shutdown = (signal: string) => {
      logger.info({ signal }, "Gracefully shutting down...");

      server.close(async () => {
        try {
          await pool.end();
          logger.info("Database pool closed");
          process.exit(0);
        } catch (err) {
          logger.error({ err }, "Error closing database pool");
          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    logger.error({ err }, "Error while starting server:");
    process.exit(1);
  }
}

startServer();
