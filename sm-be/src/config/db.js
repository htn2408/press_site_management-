import { PrismaClient } from "@prisma/client";
import { env } from "./env.js";

export const prisma = new PrismaClient({
  log: env.nodeEnv === "development" ? ["warn", "error"] : ["error"],
});

export async function testDbConnection() {
  await prisma.$connect();
  await prisma.$queryRaw`SELECT 1`;
}

export async function withTransaction(callback) {
  return prisma.$transaction((tx) => callback(tx));
}
