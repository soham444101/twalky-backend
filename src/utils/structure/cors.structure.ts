import { env } from "../../config/env.config.js";
import type { CorsOptions } from "cors";

const corsOptions: CorsOptions = {
    origin: env.origins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    // exposedHeaders: [
    //     "X-Request-ID",
    //     "X-RateLimit-Remaining"
    // ],
    maxAge: 300,
    preflightContinue: false,
    optionsSuccessStatus: 204,
};

export default corsOptions;
