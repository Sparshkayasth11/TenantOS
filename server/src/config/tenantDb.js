import mongoose from "mongoose";

const connectionCache = new Map();

export const getTenantDb = (dbName) => {
  if (!dbName) {
    throw new Error("Tenant dbName is required");
  }
  if (!connectionCache.has(dbName)) {
    const db = mongoose.connection.useDb(dbName, { useCache: true });
    connectionCache.set(dbName, db);
  }
  return connectionCache.get(dbName);
};