import app from "./app";
import http from "http";
import { initializeWebSocket } from "./services/webSocketService";
import * as a from "./services/eventListener";

const server = http.createServer(app);

initializeWebSocket(server);

const PORT = process.env.PORT || 5000;
// a.getAuctionCreatedEvents();
a.startEventChecking();

app.listen(PORT, () => {
  console.log(`server running on http:${PORT}`);
});
