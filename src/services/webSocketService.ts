import { WebSocketServer, WebSocket } from "ws";
let wss: WebSocketServer;

export const initWebSocketServer = (server: any) => {
  wss = new WebSocketServer({ server });

  wss.on("connection", (ws: WebSocket) => {
    console.log("WebSocket connection established");

    ws.on("message", (message: string) => {
      console.log("Received message:", message);
      broadcastMessage(message);
    });

    ws.on("close", () => {
      console.log("WebSocket disconnection.");
    });
  });
};

export const broadcastMessage = (message: string) => {
  if (wss) {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }
};
