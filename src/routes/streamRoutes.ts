import {
  createStreamController,
  endStreamController,
  getLiveKitTokenController,
  getStreamStatusController,
} from "../controllers/livekitController";
import { Router } from "express";

const router = Router();

router.post("/getToken", getLiveKitTokenController);
router.post("/createStream", createStreamController);
router.get("/endStream", endStreamController);
router.get("/getStreamStatus", getStreamStatusController);

export default router;
