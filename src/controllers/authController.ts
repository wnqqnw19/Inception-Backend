import { Request, Response } from "express";
import { signin } from "../services/authService";

export const singInController = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  console.log(req.body);

  try {
    const result = await signin(email, password);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
