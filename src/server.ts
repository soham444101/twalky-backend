import { createServer } from "node:http";
import app from "./app.js";
import { env } from "./config/env.config.js";
import { logger } from "./config/logger.js";
import { CloseDb, ConnectDb } from "./db/index.db.js";
import { SHUTDOWN_TIMEOUT_MS } from "./utils/constants/index.js";

export async function startServer(): Promise<void> {
    try {
        await ConnectDb();
        logger?.info("Database connection established.");
    } catch (error) {
        logger?.error(error, "Database connection failed; server will not start.");
        try {
            await CloseDb();
        } catch (closeError) {
            logger?.error(closeError, "Failed to close database pool:");
        }
        process.exit(1);
    }

    const server = createServer(app);

    server.on("error", (error: NodeJS.ErrnoException) => {
        if (error.code === "EADDRINUSE") {
            logger?.error(error, `Port ${env.port} is already in use.`);
        } else {
            logger?.error(error, "Server failed to start:");
        }
        void CloseDb().then(
            () => process.exit(1),
            (closeError) => {
                logger?.error(closeError, "Failed to close database pool:");
                process.exit(1);
            }
        );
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
            }
            void CloseDb()
                .then(() => {
                    process.exit(error ? 1 : 0);
                })
                .catch((closeError) => {
                    logger?.error(closeError, "Failed to close database pool");
                    process.exit(1);
                });
        });
        server.closeIdleConnections();
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
}
