import {NextResponse} from 'next/server';
import pool from '@/server/db';

async function GET() {
    try {
        await pool.query('SELECT 1');
        return NextResponse.json({ status: 'ok' }, { status: 200 });
    } catch {
        return NextResponse.json(
            { status: 'erro', message: 'Banco de dados indisponível.' }, 
            { status: 503 }
        );
    }    
}

export { GET };