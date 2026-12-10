import { Router } from "express";
import { get, getById, post } from "./item.controller.js";

const router = Router();

router.get("/", get);

router.get("/:id", getById);

router.post("/", post);

export default router;
