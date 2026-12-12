import app from "./app.js";
import { pool } from "./config/db.js";
import { env } from "./config/env.js";

async function startServer() {
  try {
    await pool.query("SELECT 1");
    console.log("Database connected");

    app.listen(env.PORT, () => {
      console.log(`App listening on port ${env.PORT}`);
    });
  } catch (err) {
    console.error("Error while starting server:", err);
  }
}

startServer();
