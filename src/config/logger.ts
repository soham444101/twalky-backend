import pino, { Logger } from "pino";
import { env } from "./env.config.js";

const isLocal = env.nodeEnv !== "production";
let logger: Logger | null = null;

const pinoConfig = {
    level: env.level || "info",
    base: {
        service: "twalky-backend",
        environment: env.nodeEnv,
    },
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: {
        level: (label: string) => ({ level: label })
    },
    //  Already serialize for error log err key not needed.
    // serializers: {
    //     err: pino.stdSerializers.err
    // },

    redact: {
        paths: [
            "req.headers.authorization",
            "req.headers.cookie",
            "res.headers['set-cookie']",
            "password",
            "user.password",
            "accessToken",
            "refreshToken"
        ],
        censor: "[SENSITIVE]"
    },
    // Currenly setup pritter view of logs
    // We see logs on render now , if needed host free-tier Grafana Cloud or Other
    ...(isLocal && {
        transport: {
            target: "pino-pretty",
            options: {
                colorize: true,
                translateTime: "SYS:standard"
            }
        },
    })


}
export function getLogger(): Logger {
    if (logger) {
        return logger;
    }
    try {
        logger = pino(
            pinoConfig
        );

        return logger;

    } catch (error: any) {
        console.error("Logger initialization failed", error);
        throw new Error(`Logger initialization failed `, error)
    }

}
logger = getLogger();
export {
    logger
}