import 'server-only';
import { Pool } from 'pg';


function criarPool() {
    return new Pool({
        connectionString: process.env.DATABASE_URL,
        max: 5,
    }); 
};

const pool = globalThis.pgPool || criarPool();

if (process.env.NODE_ENV !== 'production') {
    globalThis.pgPool = pool;
}

export default pool;