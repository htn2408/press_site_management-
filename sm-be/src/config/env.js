import "dotenv/config";

const nodeEnv = process.env.NODE_ENV || "development";
const jwtSecret =
  process.env.JWT_SECRET?.trim() ||
  (nodeEnv === "development" ? "bvh-dev-jwt-secret-change-in-production" : "");

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  databaseUrl: process.env.DATABASE_URL || "",
  devAuthFallback: nodeEnv === "development" && process.env.DEV_AUTH_FALLBACK === "true",
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN?.trim() || "1d",
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  },
};
