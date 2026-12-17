import express from "express";
import { errorHandler } from "./middlewares/errorHandler.js";
import itemRouter from "./modules/items/item.route.js";
import returnDocumentRouter from "./modules/return-documents/return-document.route.js";
import returnItemRouter from "./modules/return-items/return-item.route.js";

const app = express();
app.use(express.json());

app.use("/items", itemRouter);
app.use("/return-documents", returnDocumentRouter);
app.use("/return-items", returnItemRouter);

app.use(errorHandler);

export default app;
