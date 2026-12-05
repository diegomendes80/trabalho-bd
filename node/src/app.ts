import express from "express";
import cors from "cors";
import { env } from "./config/env";

export const app = express();

app.use(cors({ origin: env.frontUrl }));
app.use(express.json());