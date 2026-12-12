import express from "express";
import { errorHandler } from "./middlewares/errorHandler.js";
import itemRouter from "./modules/items/item.route.js";

const app = express();
app.use(express.json());

app.use("/items", itemRouter);

app.use(errorHandler);

export default app;
