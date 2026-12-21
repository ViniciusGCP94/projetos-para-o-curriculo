import { NextResponse } from 'next/server';
import { createProjectSchema } from '@/lib/schemas.js';
import {
  listProjects,
  saveProjectFromReadme,
} from '@/server/services/projectService.js';

async function GET() {
  try {
    const projects = await listProjects();
    return NextResponse.json(projects, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Não foi possível listar os projetos.' },
      { status: 500 }
    );
  }
}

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

  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Dados inválidos.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const { project, action } = await saveProjectFromReadme(parsed.data);
    const status = action === 'created' ? 201 : 200;

    return NextResponse.json({ project, action }, { status });
  } catch (error) {
    if (error?.statusCode === 502) {
      return NextResponse.json(
        {
          code: error.code || 'GEMINI_ERROR',
          error: error.message,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { error: 'Não foi possível salvar o projeto.' },
      { status: 500 }
    );
  }
}

export { GET, POST };