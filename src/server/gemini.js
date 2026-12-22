import 'server-only';
import { GoogleGenAI, Type } from '@google/genai';
import {
  README_SYSTEM_INSTRUCTION,
  JOB_SYSTEM_INSTRUCTION,
  buildReadmePrompt,
  buildJobPrompt,
} from './prompts.js';

const MAX_README_CHARS = 15000;
const VALID_ROLE_TYPES = ['frontend', 'backend', 'fullstack', 'desconhecido'];
const VALID_SENIORITIES = [
  'estagio',
  'trainee',
  'junior',
  'pleno',
  'senior',
  'desconhecido',
];

function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;

  if (!apiKey) {
    const err = new Error('Chave da API do Gemini não configurada no servidor.');
    err.statusCode = 502;
    err.code = 'MISSING_API_KEY';
    throw err;
  }

  if (!model) {
    const err = new Error('Modelo do Gemini (GEMINI_MODEL) não configurado no servidor.');
    err.statusCode = 502;
    err.code = 'MISSING_MODEL';
    throw err;
  }

  return {
    ai: new GoogleGenAI({ apiKey }),
    model,
  };
}

function classifyGeminiError(error) {
  const rawMessage = String(error?.message || error || '');
  const status = error?.status || error?.statusCode;

  if (
    status === 429 ||
    rawMessage.includes('RESOURCE_EXHAUSTED') ||
    rawMessage.toLowerCase().includes('quota') ||
    rawMessage.includes('429')
  ) {
    const err = new Error(
      'Cota da API do Gemini esgotada no momento. Aguarde alguns instantes e tente novamente.'
    );
    err.statusCode = 502;
    err.code = 'QUOTA_EXCEEDED';
    return err;
  }

  if (
    status === 401 ||
    status === 403 ||
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED') ||
    error?.code === 'MISSING_API_KEY' ||
    error?.code === 'MISSING_MODEL'
  ) {
    const err = new Error(
      'Não foi possível autenticar com o Gemini. Verifique a configuração da chave e do modelo no servidor.'
    );
    err.statusCode = 502;
    err.code = error?.code || 'API_KEY_ERROR';
    return err;
  }

  if (error?.code === 'INVALID_JSON') {
    const err = new Error(
      'A IA retornou uma resposta em formato inválido. Tente novamente.'
    );
    err.statusCode = 502;
    err.code = 'INVALID_JSON';
    return err;
  }

  const err = new Error(
    'Não foi possível concluir a extração com o Gemini agora. Tente novamente em instantes.'
  );
  err.statusCode = 502;
  err.code = 'GEMINI_ERROR';
  return err;
}

function parseJsonStrict(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Empty response text');
  }

  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  return JSON.parse(cleaned);
}

async function generateJsonWithRetry(ai, requestParams, validator) {
  let lastError = null;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await ai.models.generateContent(requestParams);
      const parsed = parseJsonStrict(response.text);

      if (validator && !validator(parsed)) {
        throw new Error('Schema validation failed');
      }

      return parsed;
    } catch (err) {
      lastError = err;
      const status = err?.status || err?.statusCode;
      const msg = String(err?.message || '');

      if (
        status === 429 ||
        status === 401 ||
        status === 403 ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED')
      ) {
        throw err;
      }
    }
  }

  const invalidJsonError = new Error('Invalid JSON after retry');
  invalidJsonError.code = 'INVALID_JSON';
  invalidJsonError.cause = lastError;
  throw invalidJsonError;
}

function cleanStringList(list) {
  return list
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
}

async function extractStackFromReadme(readmeText) {
  const snippet = String(readmeText || '').slice(0, MAX_README_CHARS);

  try {
    const { ai, model } = getGeminiConfig();

    const data = await generateJsonWithRetry(
      ai,
      {
        model,
        contents: buildReadmePrompt(snippet),
        config: {
          systemInstruction: README_SYSTEM_INSTRUCTION,
          temperature: 0,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              technologies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  'Lista de tecnologias, conceitos e padrões técnicos individuais (um item por entrada, sem números de versão) explicitamente usados pelo projeto segundo o README.',
              },
            },
            required: ['technologies'],
          },
        },
      },
      (parsed) => parsed && Array.isArray(parsed.technologies)
    );

    return cleanStringList(data.technologies);
  } catch (error) {
    throw classifyGeminiError(error);
  }
}

async function extractRequirementsFromJob(jobText) {
  const text = String(jobText || '').trim();

  try {
    const { ai, model } = getGeminiConfig();

    const data = await generateJsonWithRetry(
      ai,
      {
        model,
        contents: buildJobPrompt(text),
        config: {
          systemInstruction: JOB_SYSTEM_INSTRUCTION,
          seed: 42,
          thinkingConfig: { thinkingLevel: 'LOW' },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              jobTitle: {
                type: Type.STRING,
                nullable: true,
                description: 'Título da vaga, ou null se não estiver claro.',
              },
              roleType: {
                type: Type.STRING,
                enum: VALID_ROLE_TYPES,
                description: 'Tipo de atuação da vaga.',
              },
              seniority: {
                type: Type.STRING,
                enum: VALID_SENIORITIES,
                description: 'Senioridade da vaga sem acento.',
              },
              requiredTechnologies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Tecnologias obrigatórias exigidas pela vaga.',
              },
              niceToHaveTechnologies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Tecnologias diferenciais ou desejáveis.',
              },
            },
            required: [
              'jobTitle',
              'roleType',
              'seniority',
              'requiredTechnologies',
              'niceToHaveTechnologies',
            ],
          },
        },
      },
      (parsed) =>
        parsed &&
        (parsed.jobTitle === null || typeof parsed.jobTitle === 'string') &&
        VALID_ROLE_TYPES.includes(parsed.roleType) &&
        VALID_SENIORITIES.includes(parsed.seniority) &&
        Array.isArray(parsed.requiredTechnologies) &&
        Array.isArray(parsed.niceToHaveTechnologies)
    );

    const jobTitle =
      typeof data.jobTitle === 'string' && data.jobTitle.trim()
        ? data.jobTitle.trim()
        : null;

    return {
      jobTitle,
      roleType: data.roleType,
      seniority: data.seniority,
      requiredTechnologies: cleanStringList(data.requiredTechnologies),
      niceToHaveTechnologies: cleanStringList(data.niceToHaveTechnologies),
    };
  } catch (error) {
    throw classifyGeminiError(error);
  }
}

export {
  extractStackFromReadme,
  extractRequirementsFromJob,
  classifyGeminiError,
};