import { Server } from "socket.io";
import http from "http";

let io: Server | null = null;

const chatVisibilityState: { [auctionId: string]: boolean } = {}

const initializeWebSocket = (server: http.Server) => {
  io = new Server(server);

  console.log("----- initial websocket -----")

  io.on("connection", (socket) => {
    socket.on("createdRoom", (roomName: string) => {
      socket.join(roomName);
      io?.to(roomName).emit("roomJoined", `Welcome to room: ${roomName}`);
      socket.broadcast.emit("isLiveRoomName", `${roomName}`);
    });

    socket.on("send_message", (data) => {
      console.log("send message:::")
      io?.emit("receive_message", data);
    });

    socket.on("joinAuction", (auctionId: string) => {
      socket.emit('chatVisibilityChanged', {
        auctionId,
        isNotAllowChat: chatVisibilityState[auctionId] || true,
      });
    })

    socket.on('toggleChat', ({ auctionId, isNotAllowChat }) => {
      console.log("toggle chat");
      chatVisibilityState[auctionId] = isNotAllowChat;

      io?.emit('chatVisibilityChanged', {
        isNotAllowChat,
      });
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });

  io.emit("liveStatusUpdate", { isLive: true, roomName: "abc" });

  io.listen(4000);
};

const getIO = () => {
  if (!io) {
    throw new Error("Websocket is not initialized");
  }

  return io;
};

export { initializeWebSocket, getIO };
