import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { verifyToken, requireAdmin } from "../middlewares/jwt.middlewares";

const router = Router();

router.post("/", authController.handleLogin);
router.post("/register", verifyToken, requireAdmin, authController.handleRegister);

export default router;
