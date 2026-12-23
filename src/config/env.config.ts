import {
    validateBoolean,
    validateEnum,
    validateNumber,
    validateString,
    validateUrl
} from "../utils/helper.js";

const DEFAULT_PORT = 5000;
const NODE_ENV_VALUES = ["development", "production", "test"] as const;
const LOG_LEVEL_VALUES = ["fatal", "error", "warn", "info", "debug", "trace", "silent"] as const;

function readOrigins(): string[] {
    const originsString = validateString(process.env.ORIGINS, "ORIGINS");
    const origins = originsString.split(",").map((origin) => origin.trim());

    if (origins.some((origin) => origin.length === 0)) {
        throw new Error("ORIGINS must contain at least one non-empty origin.");
    }

    for (const origin of origins) {
        const parsedOrigin = validateUrl(origin, "ORIGINS entry", ["http:", "https:"]);
        if (parsedOrigin.origin !== origin) {
            throw new Error(`Invalid ORIGINS entry "${origin}". Expected an http(s) origin without a path.`);
        }
    }

    return origins;
}

export const env = Object.freeze({
    nodeEnv: validateEnum(process.env.NODE_ENV, "NODE_ENV", NODE_ENV_VALUES, "production"),
    dbUrl: validateUrl(process.env.DB_URL, "DB_URL", ["postgres:", "postgresql:"]).toString(),
    port: validateNumber(process.env.PORT, "PORT", {
        mode: "specific",
        defaultValue: DEFAULT_PORT,
        integer: true,
        min: 1,
        max: 65535
    }),
    origins: validateBoolean(process.env.ALLORIGINS, "ALLORIGINS", false) ? "*" : readOrigins(),
    level: validateEnum(process.env.LOG_LEVEL, "LOG_LEVEL", LOG_LEVEL_VALUES, "info")
});
