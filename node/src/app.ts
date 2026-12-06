import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { authRoutes } from "./routes/auth.routes";
import { catalogRoutes } from "./routes/catalog.route";
import { adminRoutes } from "./routes/admin.routes";    



export const app = express();

app.use(cors({ origin: env.frontUrl }));
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/", catalogRoutes);
