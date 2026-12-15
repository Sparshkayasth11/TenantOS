import mongoose from "mongoose";

export const connectMasterDb = async () => {
  const uri = process.env.MONGO_MASTER_URI;
  if (!uri) {
    throw new Error("MONGO_MASTER_URI is missing in server/.env");
  }
  await mongoose.connect(uri);
  console.log("Connected to TenantOS Master DB");
};