import { Router } from "express";
import { validateRegister, validateLogin } from "./auth.validator.js";
import { register, login, logout, getProfile } from "./auth.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.post("/logout", logout);
router.get("/me", authenticateToken, getProfile);

export default router;
