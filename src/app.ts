import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import auctionRoutes from "./routes/auctionRoutes";
import streamRoutes from "./routes/streamRoutes";

dotenv.config();
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// app.use(cors({
//     origin: 'https://inceptiontest.vercel.app',
//     methods: ['GET', 'POST', 'PUT', 'DELETE'],
//     credentials: true,
// }));

app.use(cors());

app.use("/api/auth", authRoutes);
app.use("/api/auction", auctionRoutes);
app.use("/api/livestream", streamRoutes);

export default app;
