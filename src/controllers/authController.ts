import { ethers } from "ethers";
import { Request, Response } from "express";
import {
  loginWithWallet,
  registerUserInfo,
  baseSignup,
} from "../services/authService";
const nonces: Record<string, string> = {};

const jwt = require("jsonwebtoken");

// export const signInController = async (req: Request, res: Response) => {
//   const { email, password } = req.body;

//   try {
//     const result = await signin(email, password);
//     res.status(200).json(result);
//   } catch (error: any) {
//     res.status(400).json({ message: error.message });
//   }
// };

// export const signUpController = async (req: Request, res: Response) => {
//   const data = req.body;

//   try {
//     const result = await signup(data);
//     console.log(result);
//     res.status(200).json(result);
//   } catch (error: any) {
//     res.status(400).json({ message: error.message });
//   }
// };

// export const logoutController = async (req: Request, res: Response) => {
//   res.clearCookie("token");
//   res.status(200).json({ message: "Logged out successfully" });
// };

export const getUserStatusController = async (req: Request, res: Response) => {
  console.log("---get user status:---")
  const { walletAddress } = req.body;

  if (!walletAddress) {
    res.status(400).json({ error: "Wallet address is required" });
    return;
  }

  try {
    const isExistingUser = await prisma?.user.findUnique({
      where: {
        walletAddress,
      },
    });

    if (isExistingUser) {
      res
        .status(200)
        .json({ message: "User already exists", isExistingUser: true });
    } else {
      console.log({isExistingUser})
      res
        .json({ message: "User does not exist", isExistingUser: false });
    }
  } catch (error) {
    console.error("Error checking user status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};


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
  try {
    const result = await baseSignup(req.body);
    res.status(200).json({ message: "Success", result });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
