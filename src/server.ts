import app from "./app";
import http from "http";
import { initializeWebSocket } from "./services/webSocketService";
import * as auctionService from "./services/eventListener";

const server = http.createServer(app);

initializeWebSocket(server);

const PORT = process.env.PORT || 5000;
auctionService.startEventChecking();

app.listen(PORT, () => {
  console.log(`server running on http:${PORT}`);
});
