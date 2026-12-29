function createApiError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function redirectToLogin() {
  if (typeof window !== 'undefined' && window.location.pathname !== '/entrar') {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = '/entrar';
  }
}

async function request(url, options = {}) {
  let response;

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    throw createApiError(
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
      0
    );
  }

  if (response.status === 401) {
    redirectToLogin();
    throw createApiError('Sua sessão expirou. Faça login novamente.', 401);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.error ||
      data?.message ||
      'Ocorreu um erro ao processar a requisição.';
    throw createApiError(message, response.status);
  }

  return data;
}

async function createAnalysis(jobText) {
  return request('/api/analyses', {
    method: 'POST',
    body: JSON.stringify({ jobText }),
  });
}

async function listAnalyses() {
  return request('/api/analyses', {
    method: 'GET',
  });
}

async function getAnalysisById(id) {
  return request(`/api/analyses/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
}

async function deleteAnalysis(id) {
  return request(`/api/analyses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export { createAnalysis, listAnalyses, getAnalysisById, deleteAnalysis };