import { z } from 'zod';

const MAX_README_LENGTH = 400_000;
const MIN_JOB_TEXT_LENGTH = 30;

const createProjectSchema = z.object({
  name: z
    .string({ required_error: 'O nome do projeto é obrigatório.' })
    .trim()
    .min(1, 'O nome do projeto não pode ficar vazio.')
    .max(150, 'O nome do projeto deve ter no máximo 150 caracteres.'),
  sourceType: z.enum(['upload', 'link'], {
    errorMap: () => ({ message: 'O tipo de origem deve ser "upload" ou "link".' }),
  }),
  sourceUrl: z
    .string()
    .trim()
    .url('A URL informada é inválida.')
    .optional()
    .nullable(),
  readmeText: z
    .string({ required_error: 'O conteúdo do README é obrigatório.' })
    .trim()
    .min(1, 'O conteúdo do README não pode ficar vazio.')
    .max(
      MAX_README_LENGTH,
      'O README excede o limite máximo permitido de 1 MB.'
    ),
});

const updateProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'O nome do projeto não pode ficar vazio.')
      .max(150, 'O nome do projeto deve ter no máximo 150 caracteres.')
      .optional(),
    isActive: z.boolean().optional(),
    manualTechnologies: z
      .array(z.string().trim().min(1, 'Tecnologia inválida.'))
      .nullable()
      .optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.isActive !== undefined ||
      data.manualTechnologies !== undefined,
    {
      message: 'Informe ao menos um campo para atualizar.',
    }
  );

const createAnalysisSchema = z.object({
  jobText: z
    .string({ required_error: 'O texto da vaga é obrigatório.' })
    .trim()
    .min(
      MIN_JOB_TEXT_LENGTH,
      `O texto da vaga deve ter no mínimo ${MIN_JOB_TEXT_LENGTH} caracteres.`
    ),
});

const idSchema = z.uuid();

export {
  MAX_README_LENGTH,
  MIN_JOB_TEXT_LENGTH,
  createProjectSchema,
  updateProjectSchema,
  createAnalysisSchema,
  idSchema
};