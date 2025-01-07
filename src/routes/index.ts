import { Router } from "express";
import authRoutes from "./authRoutes";
import streamRoutes from "./streamRoutes";

const router = Router();

router.use("/auth", authRoutes);

export default router;
