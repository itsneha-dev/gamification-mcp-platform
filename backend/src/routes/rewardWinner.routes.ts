import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { getAllRewardWinnersController, getRewardWinnerByIdController, updateRewardWinnerStatusController } from "../controllers/rewardWinner.controller.js";


const router = Router();

router.use(authenticateToken);
router.use(authorizeRoles("ADMIN"));

router.get("/", getAllRewardWinnersController);
router.get("/:id", getRewardWinnerByIdController);
router.patch("/:id/status", updateRewardWinnerStatusController);

export default router;