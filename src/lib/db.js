/**
 * Cached MongoDB connection (Mongoose).
 * Reuses a single connection across dev hot reloads via globalThis.
 *
 * @returns {Promise<import("mongoose").Connection>} the mongoose connection
 */
import mongoose from "mongoose";
import { env } from "./env.js";

const globalForMongo = globalThis;

/** @type {{ conn: import("mongoose").Connection | null, promise: Promise<import("mongoose").Connection> | null }} */
const cached = globalForMongo.__mongoose ?? (globalForMongo.__mongoose = { conn: null, promise: null });

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => m.connection);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw new Error(
      `Could not connect to MongoDB at ${env.MONGODB_URI} — is mongod running? (${err.message})`
    );
  }

  return cached.conn;
}
