import { NextResponse } from 'next/server';
import { getAnalysisById, removeAnalysis } from '../../../../server/services/analysisService.js';

async function GET(_request, { params }) {
  const { id } = await params;

  try {
    const result = await getAnalysisById(id);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error?.statusCode === 404) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    console.error('Erro ao buscar análise:', error);
    return NextResponse.json(
      { error: 'Erro interno ao buscar a análise.' },
      { status: 500 }
    );
  }
}

async function DELETE(_request, { params }) {
  const { id } = await params;

  try {
    await removeAnalysis(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error?.statusCode === 404) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }

    console.error('Erro ao excluir análise:', error);
    return NextResponse.json(
      { error: 'Erro interno ao excluir a análise.' },
      { status: 500 }
    );
  }
}

export { GET, DELETE };