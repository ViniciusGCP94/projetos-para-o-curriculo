import { NextResponse } from 'next/server';
import { updateProjectSchema } from '@/lib/schemas.js';
import {
  updateProject,
  deleteProject,
} from '@/server/services/projectService.js';

async function PATCH(request, { params }) {
  const { id } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Corpo da requisição em JSON inválido.' },
      { status: 400 }
    );
  }

  const parsed = updateProjectSchema.safeParse(body);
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
    const project = await updateProject(id, parsed.data);
    if (!project) {
      return NextResponse.json(
        { error: 'Projeto não encontrado.' },
        { status: 404 }
      );
    }

    return NextResponse.json(project, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Não foi possível atualizar o projeto.' },
      { status: 500 }
    );
  }
}

async function DELETE(_request, { params }) {
  const { id } = await params;

  try {
    const deleted = await deleteProject(id);
    if (!deleted) {
      return NextResponse.json(
        { error: 'Projeto não encontrado.' },
        { status: 404 }
      );
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Não foi possível apagar o projeto.' },
      { status: 500 }
    );
  }
}

export { PATCH, DELETE };