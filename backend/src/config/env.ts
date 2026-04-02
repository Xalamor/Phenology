import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT || 3001),
  NODE_ENV: process.env.NODE_ENV || "development",
  FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET || "",
  CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:3000",
  AI_PROVIDER: (
    process.env.AI_PROVIDER || (process.env.AI_API_KEY ? "gemini" : "mock")
  ) as "gemini" | "mock",
  AI_API_KEY: process.env.AI_API_KEY || "",
  AI_MODEL: process.env.AI_MODEL || "gemini-2.5-flash",
};