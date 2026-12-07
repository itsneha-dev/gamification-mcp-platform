import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { createSchemeController, deleteSchemeController, getAllSchemesController, getSchemeByIdController, updateSchemeController, updateSchemeStatusController } from "../controllers/scheme.controller.js";

const router = Router();
router.use(authenticateToken);
router.use(authorizeRoles("ADMIN"));


router.post("/", createSchemeController)

router.get("/", getAllSchemesController);
router.get("/:id", getSchemeByIdController);
router.put("/:id", updateSchemeController);
router.delete("/:id", deleteSchemeController);

router.patch("/:id", updateSchemeStatusController);


export default router;