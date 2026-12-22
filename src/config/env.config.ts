const DEFAULT_PORT = 5000;

function readOrigin(): string[] {
    try {
        const configuredOrigins: unknown = process.env.ORIGINS;
        const rawOrigins = typeof configuredOrigins === "string"
            ? configuredOrigins
            : String(configuredOrigins ?? "");
        const originsString = rawOrigins.trim();

        if (!originsString) {
            throw new Error("ORIGINS must be a non-empty comma-separated string.");
        }

        const origins = originsString.split(",").map((origin) => origin.trim());
        if (origins.length === 0 || origins.some((origin) => origin.length === 0)) {
            throw new Error("ORIGINS must contain at least one non-empty origin.");
        }

        for (const origin of origins) {
            const parsedOrigin = new URL(origin);
            if ((parsedOrigin.protocol !== "http:" && parsedOrigin.protocol !== "https:") || parsedOrigin.origin !== origin) {
                throw new Error(`Invalid origin "${origin}". Expected an http(s) origin without a path.`);
            }
        }

        return origins;
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to read ORIGINS: ${message}`, { cause: error });
    }
}

function readPort(): number {
    // console.log("Read port called")
    const rawPort = process.env.PORT?.trim();

    if (!rawPort) {
        return DEFAULT_PORT;
    }

    const port = Number(rawPort);

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error(`Invalid PORT "${rawPort}". Expected an integer between 1 and 65535.`);
    }

    return port;
}

export const env = {
    nodeEnv: process.env.NODE_ENV ?? "production",
    dbUrl: process.env.DB_URL,
    port: readPort(),
    origins: process.env.ALLORIGINS ? "*" : readOrigin(),
    level:process.env.LOG_LEVEL
};
