import { Request, Response } from "express";
import { generateLiveKitToken } from "../services/livekitService";
import jwt from "jsonwebtoken";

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

export const createStreamController = async (
  req: Request,
  res: Response
): Promise<void> => {
  console.log("===== Create Stream =======")
  const { walletAddr, roomToken, authToken, serverUrl, roomname } = req.body;

  console.log(JSON.stringify(req.body, null, 2));
  console.log("Wallet Address:", walletAddr)

  if (!walletAddr) {
    res.status(400).json("Wallet address not found");
    return;
  }

  const user = await prisma?.user.findUnique({
    where: {
      walletAddress: walletAddr,
    },
    select: {
      firstName: true,
    },
  });

  if (!user || !user.firstName) {
    console.log("User not found or name is missing");
    res.status(404).json("User not found or name is missing");
    return;
  }

  if (!roomToken || !serverUrl) {
    console.log("token and serverUrl not found");
    return;
  }

  const exist_stream = await prisma?.stream.findFirst({
    where: {
      roomname: roomname,
    },
  });

  if (exist_stream) {
    console.log("========== stream exists ============");
    res.status(200).json({ message: "Chat room already exist!" });
    return;
  }


  const stream = await prisma?.stream.create({
    data: {
      owner: user.firstName || "Unknown User",
      authToken: authToken,
      roomToken: roomToken,
      serverUrl: serverUrl,
      roomname: roomname,
      isLive: true,
    },
  });

  console.log("----- Create Stream ------");
  console.log({ stream })
  res.status(200).json({ stream: stream });
  return;
};

export const endStreamController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    await prisma?.stream.deleteMany();
    console.log("delete stream");
    res
      .status(200)
      .json({ message: "Stream deleted successfully", isLive: false });
  } catch (error) {
    console.error("Error deleting stream:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getStreamStatusController = async (
  req: Request,
  res: Response
) => {
  try {
    const stream = await prisma?.stream.findFirst({
      where: {
        isLive: true,
      },
    });

    if (!stream) {
      res.status(200).json({ message: "No stream is live", isLive: false });
      return;
    }

    console.log("------- Live Stream Found -------");
    console.log({ stream });
    console.log("------- Stream End -------");

    res.status(200).json({ stream });
  } catch (error) {
    console.error("Error fetching stream status:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

function createAuthToken(roomname: string, identity: string) {
  return jwt.sign(
    JSON.stringify({ roomname, identity }),
    process.env.LIVEKIT_API_SECRET!
  );
}
