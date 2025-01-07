import { AccessToken, VideoGrant } from "livekit-server-sdk";

const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY;
const LIVEKIT_SECRET_KEY = process.env.LIVEKIT_API_SECRET;

export const generateLiveKitToken = async (
  roomName: string,
  userName: string
): Promise<string> => {
  if (!LIVEKIT_API_KEY || !LIVEKIT_SECRET_KEY) {
    throw new Error("LiveKit API key or secret is missing.");
  }

  const token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_SECRET_KEY, {
    identity: userName,
  });

  const videoGrant: VideoGrant = {
    room: roomName,
    roomJoin: true,
    // canPublish: true,
    // canSubscribe: true,
    canPublish: false,
    canPublishData: true,
  };

  token.addGrant(videoGrant);

  return await token.toJwt();
};
