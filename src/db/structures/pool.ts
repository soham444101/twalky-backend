import { PoolConfig } from "pg";
import { env } from "../../config/env.config.js";

const poolConfig: PoolConfig = {
    connectionString: env.dbUrl,

    application_name: `twalky-${env.nodeEnv}`,
    max: 5,
    min: 0,

    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    maxLifetimeSeconds: 300,

    statement_timeout: 10000,
    query_timeout: 12000,

    keepAlive: true,
    idle_in_transaction_session_timeout: 15000
};
export {
    poolConfig
}