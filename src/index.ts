// Must stay first: ES modules evaluate imports in order, so env vars load before server.js reads them.
import "dotenv/config";
import { startServer } from "./server.js";
import { logger } from "./config/logger.js"
import { env } from "./config/env.config.js"
logger?.info("Server start with logger")
startServer();