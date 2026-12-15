import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import "dotenv/config";
import mongoose from "mongoose";
import Tenant from "./models/Tenant.js";

const seedTenants = async () => {
  await mongoose.connect(process.env.MONGO_MASTER_URI);
  await Tenant.deleteMany({});
  await Tenant.insertMany([
    {
      name: "Alpha Corp",
      subdomain: "alpha",
      dbName: "tenantos_alpha",
      branding: { primaryColor: "#1D4ED8", logoUrl: "" },
    },
    {
      name: "Beta Labs",
      subdomain: "beta",
      dbName: "tenantos_beta",
      branding: { primaryColor: "#0F766E", logoUrl: "" },
    },
  ]);
  console.log("Seeded alpha and beta tenants");
  process.exit(0);
};

seedTenants().catch((err) => {
  console.error(err);
  process.exit(1);
});