import express from "express"
import { login, logout, getAuthUser } from "../controllers/authController.js";
import {protectRoute} from "../middlewares/authMiddleware.js"

const router = express.Router()

router.post("/login", login);
router.post("/logout", logout);

router.get("/me", protectRoute, getAuthUser);


export default router;