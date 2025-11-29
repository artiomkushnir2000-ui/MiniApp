import { Router } from "express";
import authRouter from "./auth";
import ordersRouter from "./orders";
import statsRouter from "./stats";
import uploadRouter from "./upload";

const router = Router();

router.use("/auth", authRouter);
router.use("/orders", ordersRouter);
router.use("/stats", statsRouter);
router.use("/upload", uploadRouter);

export default router;
