import { Request, Response } from "express";
import { signin, signup } from "../services/authService";

export const signInController = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const result = await signin(email, password);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const signUpController = async (req: Request, res: Response) => {
  const data = req.body;

  try {
    const result = await signup(data);

    console.log(result);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const logoutController = async (req: Request, res: Response) => {
  res.clearCookie("token");
  res.status(200).json({ message: "Logged out successfully" });
};
