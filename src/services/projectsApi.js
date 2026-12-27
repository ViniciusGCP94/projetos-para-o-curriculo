async function parseJsonResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.error ||
      payload?.message ||
      `Erro na requisição (HTTP ${response.status}).`;
    const error = new Error(message);
    error.status = response.status;
    error.details = payload?.details || null;
    throw error;
  }

  return payload;
}

async function listProjects() {
  const response = await fetch('/api/projects', {
    method: 'GET',
    cache: 'no-store',
  });
  return parseJsonResponse(response);
}

async function upsertProject({ name, sourceType, readmeText, sourceUrl }) {
  const response = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name,
      sourceType,
      readmeText,
      sourceUrl: sourceUrl || null,
    }),
  });
  return parseJsonResponse(response);
}

async function updateProject(id, data) {
  const response = await fetch(`/api/projects/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseJsonResponse(response);
}

async function deleteProject(id) {
  const response = await fetch(`/api/projects/${id}`, {
    method: 'DELETE',
  });
  return parseJsonResponse(response);
}

export { listProjects, upsertProject, updateProject, deleteProject };