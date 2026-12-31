import app from "./app.js";
import { env } from "./config/env.js";
import { prisma, testDbConnection } from "./config/db.js";

async function startServer() {
  try {
    await testDbConnection();
    console.log("[sm-be] Đã kết nối MySQL (bao_van_hoa) qua Prisma ORM");
  } catch (err) {
    console.warn(`[sm-be] Chưa kết nối được MySQL (${err.message}). Kiểm tra lại DATABASE_URL trong .env.`);
  }

  const server = app.listen(env.port, () => {
    console.log(`[sm-be] API đang chạy tại http://localhost:${env.port}/api/health`);
  });

  const shutdown = async () => {
    await prisma.$disconnect();
    server.close(() => process.exit(0));
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

startServer();
