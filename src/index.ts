// Must stay first: ES modules evaluate imports in order, so env vars load before server.js reads them.
import "dotenv/config";
import { startServer } from "./server.js";

// startServer();
import pino from "pino";

export const logger = pino();
logger.info({ port: 5000 }, "Server started");

logger.debug("Debugging application");

logger.warn({ attempt: 1 }, "Retrying database connection");

logger.error(
    { database: "PostgreSQL" },
    "Connection failed"
);
