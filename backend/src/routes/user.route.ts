
import { Router } from "express";

import {
  createUserController,
  getAllUsersController,
  getUserByIdController,
  updateUserController,
  deactivateUserController,
} from "../controllers/user.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js"
const router = Router();

router.use(authenticateToken);
router.post("/", authorizeRoles("ADMIN"), createUserController);
router.get("/", authorizeRoles("ADMIN"), getAllUsersController);
router.get("/:id", authorizeRoles("ADMIN"), getUserByIdController);
router.put("/:id", authorizeRoles("ADMIN"), updateUserController);
router.delete("/:id", authorizeRoles("ADMIN"), deactivateUserController);

export default router;
