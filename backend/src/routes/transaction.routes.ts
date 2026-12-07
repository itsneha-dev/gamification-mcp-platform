
import { Router } from "express";

import { authenticateToken } from "../middleware/auth.middleware.js";
import { playSchemeController } from "../controllers/transaction.contoller.js";

const router = Router();

router.use(authenticateToken);

router.post("/play", playSchemeController);

export default router;
