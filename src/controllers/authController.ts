import { ethers } from "ethers";
import { Request, Response } from "express";
import {
  loginWithWallet,
  registerUserInfo,
  baseSignup,
} from "../services/authService";

const nonces: Record<string, string> = {};
const jwt = require("jsonwebtoken");

export const loginWithWalletController = async (
  req: Request,
  res: Response
) => {
  const data = req.body;

  const { walletAddress } = req.body;

  if (!walletAddress) {
    res.status(400).json({ error: "Wallet address is required" });
  }

  try {
    const user = await loginWithWallet(data);
    res.status(200).json(user);
  } catch (error) {
    console.error("Login/Register Error:", error);
    res.status(500).json({ error: "An error occurred during login/register" });
  }
};

export const getUserStatusController = async (req: Request, res: Response) => {
  const { walletAddress } = req.body;
  console.log("getUserStatusController called with this wallet Address:", { walletAddress });

  if (!walletAddress) {
    res.status(400).json({ error: "Wallet address is required" });
  }
  try {
  console.log(":::::::::::wallet Address:::::", { walletAddress });

    const user = await prisma?.user.findUnique({
      where: { walletAddress },
      select: {
        id: true,
        idToken: true,
        isRegistered: true,
      },
    });
    console.log("User found in database:", user);
    // User does not exist
    if (!user) {
      res.status(404).json({
        message: "User does not exist",
        isExistingUser: false,
      });
      return;
    }
    // User exists and is registered
    if (user?.isRegistered) {
      res.status(200).json({
        message: "User already registered",
        isRegisteredUser: true,
        token: user.idToken,
        userId: user.id,
      });
      console.log("User already registered");
      return;
    }
    // User exists but is not registered
    res.status(200).json({
      message: user?.idToken
        ? "You should register"
        : "User exists but no idToken is associated",
      isRegisteredUser: false,
      token: user?.idToken || null,
      userId: user?.id,
    });

  } catch (error) {
    console.error("Error checking user status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const requestNonceController = async (req: Request, res: Response) => {
  const { walletAddress } = req.body;

  if (!walletAddress) {
    res.status(400).send("Wallet address is required");
  }
  const nonce = Math.floor(Math.random() * 1000000).toString();
  nonces[walletAddress] = nonce;

  res.send({ nonce });
};

export const verifySignatureController = async (
  req: Request,
  res: Response
) => {
  const { walletAddress, signature } = req.body;

  if (!walletAddress || !signature) {
    res.status(400).send("Wallet address and Signature are required");
  }

  const nonce = nonces[walletAddress];
  if (!nonce) {
    res.status(400).send("Invalid nonce");
  }

  const message = `Sign this message to login: ${nonce}`;
  const recoveredAddress = ethers.verifyMessage(message, signature);

  if (recoveredAddress.toLowerCase() != walletAddress.toLowerCase()) {
    res.status(401).send("Invalid signature");
  }

  const token = jwt.sign({ walletAddress }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });

  const user = { walletAddress };

  delete nonces[walletAddress];

  res.send({ token, user });
};

export const registerUserInfoController = async (
  req: Request,
  res: Response
) => {
  try {
    const result = await registerUserInfo(req.body);
    res.status(200).json({ message: "Success", result });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const baseSignupController = async (req: Request, res: Response) => {
  console.log("base sign up controller");
  try {
    const result = await baseSignup(req.body);
    console.log({ result });
    res.status(200).json({ message: "Success", result });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
