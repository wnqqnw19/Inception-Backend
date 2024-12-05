import { ethers } from "ethers";
import { Router, Request, Response } from "express";
import { signUpController, signInController } from "../controllers/authController";
import { validateSignIn } from "../middleware/authMiddleware";
const jwt = require("jsonwebtoken");

const router = Router();

const JWT_SECRET = "your_jwt_secret";
const nonces: Record<string, string> = {};

// Login or Register user
// router.post("/login", async (req: Request, res: Response): Promise<void> => {
//   console.log(req.body);
//   const { name, email, idToken, profileImage, verifierId, walletAddress } =
//     req.body;

//   if (!walletAddress) {
//     res.status(400).json({ error: "Wallet address is required" });
//   }

//   try {
//     const user = await AuthService.loginOrRegisterUser(
//       name,
//       email,
//       idToken,
//       profileImage,
//       verifierId,
//       walletAddress
//     );
//     res.status(200).json(user);
//   } catch (error) {
//     console.error("Login/Register Error:", error);
//     res.status(500).json({ error: "An error occurred during login/register" });
//   }
// });

// router.post(
//   "/request-nonce",
//   async (req: Request, res: Response): Promise<void> => {
//     const { walletAddress } = req.body;

//     if (!walletAddress) {
//       res.status(400).send("Wallet address is required");
//     }
//     const nonce = Math.floor(Math.random() * 1000000).toString();
//     nonces[walletAddress] = nonce;

//     res.send({ nonce });
//   }
// );

// router.post(
//   "/verify-signature",
//   async (req: Request, res: Response): Promise<void> => {
//     const { walletAddress, signature } = req.body;

//     if (!walletAddress || !signature) {
//       res.status(400).send("Wallet address and Signature are required");
//     }

//     const nonce = nonces[walletAddress];
//     if (!nonce) {
//       res.status(400).send("Invalid nonce");
//     }

//     const message = `Sign this message to login: ${nonce}`;
//     const recoveredAddress = ethers.verifyMessage(message, signature);

//     if (recoveredAddress.toLowerCase() != walletAddress.toLowerCase()) {
//       res.status(401).send("Invalid signature");
//     }

//     const token = jwt.sign({ walletAddress }, JWT_SECRET, { expiresIn: "1h" });

//     const user = { walletAddress };

//     delete nonces[walletAddress];

//     res.send({ token, user });
//   }
// );

// // User Sign Up
// router.post("/signup", async (req: Request, res: Response): Promise<void> => {
//   try {
//     const user = await AuthService.createUser(req.body);
//     res.status(201).json({ success: true, data: user });
//   } catch (error: any) {
//     console.error(error);
//     res.status(500).json({ success: false, message: error.message });
//   }
// });

router.post("/signin", validateSignIn, signInController);

router.post("/signup", signUpController)

export default router;
