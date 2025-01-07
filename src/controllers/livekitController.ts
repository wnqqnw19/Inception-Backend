import { Request, Response } from "express";
import { generateLiveKitToken } from "../services/livekitService";

export const getLiveKitTokenController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { roomName, userName } = req.body;

  if (!roomName || !userName) {
    res
      .status(400)
      .json({ error: "roomName and userName are required." });
    return;
  }

  try {
    const token = await generateLiveKitToken(roomName, userName);
    res.json({ token });
  } catch (error) {
    console.error("Error generating LiveKit token:", error);
    res.status(500).json({ error: "Failed to generate token." });
  }
};
