import { SESSION_COOKIE_NAME } from "@/server/auth";
import {NextResponse} from "next/server";

async function POST(){
    const response = NextResponse.json(
        {ok: true}, 
        {status: 200}
    );
    response.cookies.set(SESSION_COOKIE_NAME, '', {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 0,
    });

    return response;
}

export { POST };