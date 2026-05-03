import { Router, type IRouter } from "express";
import healthRouter from "./health";
import winfoRouter from "./winfo";

const router: IRouter = Router();

router.use(healthRouter);
router.use(winfoRouter);

export default router;
