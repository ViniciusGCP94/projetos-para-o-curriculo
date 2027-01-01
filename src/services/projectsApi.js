function redirectToLogin() {
  if (typeof window !== 'undefined' && window.location.pathname !== '/entrar') {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = '/entrar';
  }
}

async function parseJsonResponse(response) {
  if (response.status === 401) {
    redirectToLogin();
    const error = new Error('Sua sessão expirou. Faça login novamente.');
    error.status = 401;
    throw error;
  }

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

async function safeFetch(url, options) {
  try {
    return await fetch(url, options);
  } catch {
    const error = new Error(
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.'
    );
    error.status = 0;
    throw error;
  }
}

async function listProjects() {
  const response = await safeFetch('/api/projects', {
    method: 'GET',
    cache: 'no-store',
  });
  return parseJsonResponse(response);
}

async function upsertProject({ name, sourceType, readmeText, sourceUrl }) {
  const response = await safeFetch('/api/projects', {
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
  const response = await safeFetch(`/api/projects/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return parseJsonResponse(response);
}

async function deleteProject(id) {
  const response = await safeFetch(`/api/projects/${id}`, {
    method: 'DELETE',
  });
  return parseJsonResponse(response);
}

export { listProjects, upsertProject, updateProject, deleteProject };