import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", authenticateToken, (req,res) =>{
return res.status(200).json({
    success: true,
    message: "Profile fetched successfully",
    data: req.user,
  });
})

export default router;