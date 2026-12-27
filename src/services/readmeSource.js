const MAX_README_LENGTH = 400_000;
const ALLOWED_EXTENSIONS = ['.md', '.txt'];

function normalizeReadmeUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    throw new Error('Informe um link para o README.');
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Link inválido. Verifique se o endereço começa com https://.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('O link precisa usar protocolo http:// ou https://.');
  }

  if (parsed.hostname === 'raw.githubusercontent.com') {
    return parsed.toString();
  }

  if (parsed.hostname === 'github.com') {
    const parts = parsed.pathname.split('/').filter(Boolean);
    // Formato esperado: /{owner}/{repo}/blob/{branch}/{...path}
    if (parts.length >= 5 && parts[2] === 'blob') {
      const owner = parts[0];
      const repo = parts[1];
      const rest = parts.slice(3).join('/');
      return `https://raw.githubusercontent.com/${owner}/${repo}/${rest}`;
    }
  }

  return parsed.toString();
}

function readReadmeFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Selecione um arquivo .md ou .txt.'));
      return;
    }

    const fileName = String(file.name || '').toLowerCase();
    const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) => fileName.endsWith(ext));

    if (!hasValidExtension) {
      reject(new Error('Tipo de arquivo inválido. Envie um arquivo .md ou .txt.'));
      return;
    }

    if (file.size === 0) {
      reject(new Error('O arquivo está vazio.'));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      if (!text.trim()) {
        reject(new Error('O arquivo está vazio ou não contém texto legível.'));
        return;
      }

      if (text.length > MAX_README_LENGTH) {
        reject(
          new Error(
            `O arquivo excede o limite de ${MAX_README_LENGTH.toLocaleString('pt-BR')} caracteres.`
          )
        );
        return;
      }

      resolve(text);
    };

    reader.onerror = () => {
      reject(new Error('Não foi possível ler o arquivo selecionado.'));
    };

    reader.readAsText(file, 'utf-8');
  });
}

async function fetchReadmeFromUrl(rawUrl) {
  const targetUrl = normalizeReadmeUrl(rawUrl);

  let response;
  try {
    response = await fetch(targetUrl);
  } catch {
    throw new Error(
      'Não foi possível acessar o link informado. Tente enviar o arquivo .md ou .txt manualmente.'
    );
  }

  if (!response.ok) {
    throw new Error(
      `Falha ao baixar o README (HTTP ${response.status}). Tente enviar o arquivo .md ou .txt manualmente.`
    );
  }

  const text = await response.text();
  if (!text.trim()) {
    throw new Error('O conteúdo retornado pelo link está vazio.');
  }

  if (text.length > MAX_README_LENGTH) {
    throw new Error(
      `O README excede o limite de ${MAX_README_LENGTH.toLocaleString('pt-BR')} caracteres.`
    );
  }

  return {
    readmeText: text,
    sourceUrl: targetUrl,
  };
}

export { normalizeReadmeUrl, readReadmeFile, fetchReadmeFromUrl };