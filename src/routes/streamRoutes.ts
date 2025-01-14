import { createRoomNameController, getLiveKitTokenController } from "../controllers/livekitController";
import { Router } from "express";

const router = Router();

router.post("/getToken", getLiveKitTokenController)
router.get("/createRoomName", createRoomNameController)
export default router;
