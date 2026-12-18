import { NextResponse } from "next/server";
import {z} from "zod";
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS, verifyPassword, createSessionToken } from "@/server/auth";

const loginSchema = z.object({
    password: z.string().min(1, "A senha é obrigatória"),
});

async function POST(request) {
    let body;

    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "Corpo da requisição inválido." },
            { status: 400 });
    };

    const parsed =  loginSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: "A senha é obrigatória." },
            { status: 400 }
        );
    }

    let isValid;

    try{
        isValid = verifyPassword(parsed.data.password);
    } catch (error) {
        console.error("Erro na configuração de autenticação:", error);
        return NextResponse.json(
            { error: "Erro interno de autenticação." },
            { status: 500 }
        );
    }

    if (!isValid) {
        return NextResponse.json(
            { error: "Credenciais inválidas." },
            { status: 401 }
        );
    }

    let token;

    try {
    token = createSessionToken();
  } catch (error) {
    console.error('Erro ao criar token de sessão:', error);
    return NextResponse.json(
      { error: 'Erro interno ao criar sessão.' },
      { status: 500 }
    );
  }

  const response = NextResponse.json({ ok: true }, { status: 200 });

  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return response;
}

export { POST };

