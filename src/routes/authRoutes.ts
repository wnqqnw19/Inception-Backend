// import { ethers } from "ethers";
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
// import { validateSignIn, validateSignUp } from "../middleware/authMiddleware";

// const jwt = require("jsonwebtoken");

const router = Router();

router.post("/login", loginWithWalletController);

router.post("/getUserStatus", getUserStatusController)

router.post("/request-nonce", requestNonceController);

router.post("/verify-signature", verifySignatureController);

router.post("/userInfo", registerUserInfoController);

router.post("/baseSignup", baseSignupController);

// router.post("/signin", validateSignIn, signInController);
// router.post("/signup", signUpController);
// router.post("/logout", logoutController);

export default router;
