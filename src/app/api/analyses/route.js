import { NextResponse } from 'next/server';
import { createAnalysisSchema } from '../../../lib/schemas.js';
import { createAnalysis, getAnalyses } from '../../../server/services/analysisService.js';

async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Corpo da requisição em JSON inválido.' },
      { status: 400 }
    );
  }

  const parsed = createAnalysisSchema.safeParse(body);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || 'Dados da vaga inválidos.' },
      { status: 400 }
    );
  }

  try {
    const result = await createAnalysis(parsed.data.jobText);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const status = error?.statusCode;

    if (status === 400 || status === 422 || status === 502) {
      return NextResponse.json(
        { error: error.message },
        { status }
      );
    }

    console.error('Erro ao criar análise:', error);
    return NextResponse.json(
      { error: 'Erro interno ao processar a análise.' },
      { status: 500 }
    );
  }
}

async function GET() {
  try {
    const analyses = await getAnalyses();
    return NextResponse.json(analyses, { status: 200 });
  } catch (error) {
    console.error('Erro ao listar análises:', error);
    return NextResponse.json(
      { error: 'Erro interno ao listar análises.' },
      { status: 500 }
    );
  }
}

export { POST, GET };