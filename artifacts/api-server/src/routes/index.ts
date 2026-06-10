import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import patternsRouter from "./patterns";
import symptomsRouter from "./symptoms";
import assessmentRouter from "./assessment";
import paymentsRouter from "./payments";
import analyticsRouter from "./analytics";
import politicalSkillsRouter from "./political-skills";
import psiRouter from "./psi";
import ratingsRouter from "./ratings";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/patterns", patternsRouter);
router.use("/symptoms", symptomsRouter);
router.use("/assessment", assessmentRouter);
router.use("/payments", paymentsRouter);
router.use("/analytics", analyticsRouter);
router.use("/political-skills", politicalSkillsRouter);
router.use("/psi", psiRouter);
router.use("/ratings", ratingsRouter);

export default router;
