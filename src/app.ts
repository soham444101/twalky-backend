import express from "express";
import morgan from "morgan";
import cors from "cors";
import { env } from "./config/env.config.js";
import corsOptions from "./utils/structure/cors.structure.js";

const app = express();

app.use(express.json());
app.use(cors(corsOptions));

if (env.nodeEnv === "development") {
    // "dev" format logs method, url, status, and timing only — no headers or bodies.
    app.use(morgan("dev"));
}

app.get("/", (_req, res) => {
    console.log("Request come")
    res.status(200).json({

        success: true,
        message: "Twalky backend is running",
        data: {},
    });
});

export default app;
