import express from "express";
import { errorHandler } from "./middlewares/errorHandler.js";
import itemRouter from "./modules/items/item.route.js";
import { env } from "./config/env.js";

const app = express();
app.use(express.json());

app.use("/items", itemRouter);

app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`App listening on port ${env.PORT}`);
});
