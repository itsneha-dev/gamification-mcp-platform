import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { createRewardController, deleteRewardController, getAllRewardsController, getRewardByIdController, updateRewardController, updateRewardStatusController } from "../controllers/reward.controller.js";

const router = Router();

router.use(authenticateToken);
router.use(authorizeRoles("ADMIN"));

router.post("/",createRewardController);
router.get("/", getAllRewardsController);
router.get("/:id", getRewardByIdController);
router.put("/:id", updateRewardController);
router.patch("/:id/status", updateRewardStatusController);
router.delete("/:id", deleteRewardController);

export default router;