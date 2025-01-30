import { Router, Request, Response } from "express";
import {
  // signUpController,
  // signInController,
  getUserStatusController,
  loginWithWalletController,
  registerUserInfoController,
  baseSignupController,
  requestNonceController,
  verifySignatureController,
} from "../controllers/authController";

const router = Router();

router.post("/login", loginWithWalletController);
router.post("/getUserStatus", getUserStatusController);
router.post("/request-nonce", requestNonceController);
router.post("/verify-signature", verifySignatureController);
router.post("/userInfo", registerUserInfoController);
router.post("/baseSignup", baseSignupController);

export default router;
