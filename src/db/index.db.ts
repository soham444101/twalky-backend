import { Pool } from "pg";
import { poolConfig } from "./structures/pool.js";

const pool = new Pool(poolConfig);
async function ConnectDb(): Promise<void> {
    await pool.query("SELECT 1");
}

let closePoolPromise: Promise<void> | undefined;

function CloseDb(): Promise<void> {
    closePoolPromise ??= pool.end();
    return closePoolPromise;
}
function getPool() {
    return pool;
}
export {
    ConnectDb,
    CloseDb,
    getPool
}