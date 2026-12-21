import { createServer } from "node:http";
import app from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { SHUTDOWN_TIMEOUT_MS } from "./utils/constants/index.js";

export function startServer(): void {

    const server = createServer(app);

    server.on("error", (error: NodeJS.ErrnoException) => {
        if (error.code === "EADDRINUSE") {
            logger?.error(error, `Port ${env.port} is already in use.`);
        } else {
            logger?.error(error, "Server failed to start:");
        }
        process.exit(1);
    });

    server.listen(env.port, () => {
        logger?.info(`Server listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });

    let isShuttingDown = false;

    const shutdown = (signal: NodeJS.Signals): void => {
        if (isShuttingDown) {
            return;
        }
        isShuttingDown = true;
        logger?.warn({ signal: signal }, `${signal} received, shutting down...`);

        const forceExit = setTimeout(() => {
            logger?.error("Shutdown timed out, forcing exit.");
            process.exit(1);
        }, SHUTDOWN_TIMEOUT_MS);
        forceExit.unref();

        server.close((error) => {
            if (error) {
                logger?.error(error, "Error during shutdown:");
                process.exit(1);
            }
            process.exit(0);
        });
        server.closeIdleConnections();
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
}
