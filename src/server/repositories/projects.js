import 'server-only';
import { pool } from '../db.js';

function mapProjectRow(row) {
  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    sourceType: row.source_type,
    sourceUrl: row.source_url,
    readmeHash: row.readme_hash,
    isActive: row.is_active,
    rawTechnologies: row.raw_technologies || [],
    detectedTechnologies: row.detected_technologies || [],
    manualTechnologies: row.manual_technologies,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function listProjects() {
  const result = await pool.query(
    `SELECT *
     FROM projects
     ORDER BY updated_at DESC, name ASC`
  );
  return result.rows.map(mapProjectRow);
}

async function findProjectById(id) {
  const result = await pool.query(
    `SELECT *
     FROM projects
     WHERE id = $1`,
    [id]
  );
  return mapProjectRow(result.rows[0]);
}

async function findProjectByNameOrUrl(name, sourceUrl) {
  if (sourceUrl) {
    const result = await pool.query(
      `SELECT *
       FROM projects
       WHERE LOWER(name) = LOWER($1) OR source_url = $2
       LIMIT 1`,
      [name, sourceUrl]
    );
    return mapProjectRow(result.rows[0]);
  }

  const result = await pool.query(
    `SELECT *
     FROM projects
     WHERE LOWER(name) = LOWER($1)
     LIMIT 1`,
    [name]
  );
  return mapProjectRow(result.rows[0]);
}

async function insertProject({
  name,
  sourceType,
  sourceUrl,
  readmeHash,
  rawTechnologies,
  detectedTechnologies,
}) {
  const result = await pool.query(
    `INSERT INTO projects (
       name,
       source_type,
       source_url,
       readme_hash,
       raw_technologies,
       detected_technologies,
       updated_at
     )
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     RETURNING *`,
    [
      name,
      sourceType,
      sourceUrl ?? null,
      readmeHash,
      rawTechnologies,
      detectedTechnologies,
    ]
  );
  return mapProjectRow(result.rows[0]);
}

async function updateProject(id, fields) {
  const updates = [];
  const values = [];
  let index = 1;

  if (fields.name !== undefined) {
    updates.push(`name = $${index}`);
    values.push(fields.name);
    index += 1;
  }

  if (fields.sourceType !== undefined) {
    updates.push(`source_type = $${index}`);
    values.push(fields.sourceType);
    index += 1;
  }

  if (fields.sourceUrl !== undefined) {
    updates.push(`source_url = $${index}`);
    values.push(fields.sourceUrl ?? null);
    index += 1;
  }

  if (fields.readmeHash !== undefined) {
    updates.push(`readme_hash = $${index}`);
    values.push(fields.readmeHash);
    index += 1;
  }

  if (fields.isActive !== undefined) {
    updates.push(`is_active = $${index}`);
    values.push(fields.isActive);
    index += 1;
  }

  if (fields.rawTechnologies !== undefined) {
    updates.push(`raw_technologies = $${index}`);
    values.push(fields.rawTechnologies);
    index += 1;
  }

  if (fields.detectedTechnologies !== undefined) {
    updates.push(`detected_technologies = $${index}`);
    values.push(fields.detectedTechnologies);
    index += 1;
  }

  if (fields.manualTechnologies !== undefined) {
    updates.push(`manual_technologies = $${index}`);
    values.push(fields.manualTechnologies);
    index += 1;
  }

  if (updates.length === 0) {
    return findProjectById(id);
  }

  updates.push('updated_at = NOW()');
  values.push(id);

  const result = await pool.query(
    `UPDATE projects
     SET ${updates.join(', ')}
     WHERE id = $${index}
     RETURNING *`,
    values
  );

  return mapProjectRow(result.rows[0]);
}

async function deleteProject(id) {
  const result = await pool.query(
    `DELETE FROM projects
     WHERE id = $1
     RETURNING id`,
    [id]
  );
  return result.rowCount > 0;
}

export {
  listProjects,
  findProjectById,
  findProjectByNameOrUrl,
  insertProject,
  updateProject,
  deleteProject,
};