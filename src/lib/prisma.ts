import { PrismaClient } from "@prisma/client";

declare global {
  // Ensure Prisma Client is declared globally to avoid multiple instances in development
  var prisma: PrismaClient | undefined;
}

// Initialize Prisma Client
export const prisma =
  global.prisma ||
  new PrismaClient({
    log: ["query", "info", "warn", "error"], // Logs for debugging (optional)
  });

// Assign Prisma Client to global in development
if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}
