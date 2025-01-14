import { Request, Response } from "express";
import { generateLiveKitToken } from "../services/livekitService";

export function generateRoomId(): string {
  return `${randomString(4)}-${randomString(4)}`;
}

export function randomString(length: number): string {
  let result = "";
  const characters = "abcdefghijklmnopqrstuvwxyz0123456789";
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  ``;
  return result;
}

export const getLiveKitTokenController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { roomName, userName } = req.body;

  if (!roomName || !userName) {
    res.status(400).json({ error: "roomName and userName are required." });
    return;
  }

  try {
    const token = await generateLiveKitToken(roomName, userName);
    res.json({ token });
  } catch (error) {
    console.error("Error generating LiveKit token", error);
    res.status(500).json({ error: "Failed to generate token." });
  }
};

export const createRoomNameController = async (
  req: Request,
  res: Response
): Promise<void> => {
  const roomName = generateRoomId();
  console.log("Generated Room Name:", roomName);

  // res.json({ roomName });
  res.send({ roomName: roomName });
};
