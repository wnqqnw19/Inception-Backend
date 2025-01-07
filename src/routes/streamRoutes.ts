import { getLiveKitTokenController } from "../controllers/livekitController";
import { Router } from "express";

const router = Router();

router.post("/getToken", getLiveKitTokenController)

export default router;
