import { Server } from "socket.io";
import http from "http";

let io: Server | null = null;

const initializeWebSocket = (server: http.Server) => {
  io = new Server(server);

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("createdRoom", (roomName: string) => {
      socket.join(roomName);
      io?.to(roomName).emit("roomJoined", `Welcome to room: ${roomName}`);
      socket.broadcast.emit("isLiveRoomName", `${roomName}`);
    });

    socket.on("send_message", (data) => {
      io?.emit("receive_message", data);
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
