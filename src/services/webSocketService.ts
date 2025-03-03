import { Server } from "socket.io";
import http from "http";

let io: Server | null = null;

const chatVisibilityState: { [auctionId: string]: boolean } = {};

export enum BlockchainEventType {
  AUCTION_CREATED = "AUCTION_CREATED",
  BID_PLACED = "BID_PLACED",
  AUCTION_ENDED = "AUCTION_ENDED",
}

export interface BlockchainEventData {
  eventType: BlockchainEventType;
  data: any;
}

const initializeWebSocket = (server: http.Server) => {
  io = new Server(server);

  console.log("----- initial websocket -----");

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
      socket.join(`auction_${auctionId}`);
      socket.emit('chatVisibilityChanged', {
        auctionId,
        isNotAllowChat: chatVisibilityState[auctionId] || true,
      });
    })

    socket.on('leaveAuction', (auctionId: string) => {
      socket.leave(`auction_${auctionId}`);
    });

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

// Emit blockchain events to connected clients
const emitBlockchainEvent = (eventData: BlockchainEventData) => {
  const io = getIO();
  
  console.log(`Emitting blockchain event: ${eventData.eventType}`, eventData.data);
  
  switch (eventData.eventType) {
    case BlockchainEventType.AUCTION_CREATED:
      io.emit('blockchain:auctionCreated', eventData.data);
      break;
    
    case BlockchainEventType.BID_PLACED:
      const { auctionId } = eventData.data;
      // Emit to specific auction room and globally
      io.to(`auction_${auctionId}`).emit('blockchain:bidPlaced', eventData.data);
      io.emit('blockchain:bidPlaced', eventData.data);
      break;
    
    case BlockchainEventType.AUCTION_ENDED:
      const { auctionId: endedAuctionId } = eventData.data;
      io.to(`auction_${endedAuctionId}`).emit('blockchain:auctionEnded', eventData.data);
      io.emit('blockchain:auctionEnded', eventData.data);
      break;
    
    default:
      console.warn('Unknown blockchain event type:', eventData.eventType);
  }
};

export { initializeWebSocket, getIO, emitBlockchainEvent };
