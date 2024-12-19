import app from "./app";
import http from "http";
import { initWebSocketServer } from "./services/webSocketService";
const server = http.createServer(app);

initWebSocketServer(server);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`server running on https:${PORT}`);
});
