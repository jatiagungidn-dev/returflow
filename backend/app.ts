import express from "express";
import cors from "cors";
import { errorHandler } from "./middlewares/errorHandler.js";
import itemRouter from "./modules/items/item.route.js";
import returnDocumentRouter from "./modules/return-documents/return-document.route.js";
import returnItemRouter from "./modules/return-items/return-item.route.js";
import { pinoHttp } from "pino-http";
import { logger } from "./config/logger.js";

const app = express();

app.use(cors());
app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          method: req.method,
          url: req.url,
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
    customSuccessMessage(req, res) {
      return `${req.method} ${req.originalUrl} ${res.statusCode}`;
    },
  }),
);
app.use(express.json());

app.use("/items", itemRouter);
app.use("/return-documents", returnDocumentRouter);
app.use("/return-items", returnItemRouter);

app.use(errorHandler);

export default app;
