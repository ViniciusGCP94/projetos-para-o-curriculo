import 'server-only';
import pool from '../db.js';

function mapAnalysisRow(row) {
  return {
    id: row.id,
    jobTitle: row.job_title,
    roleType: row.role_type,
    seniority: row.seniority,
    requiredTechnologies: row.required_technologies || [],
    optionalTechnologies: row.optional_technologies || [],
    createdAt: row.created_at,
  };
}

function mapMatchRow(row) {
  return {
    projectId: row.project_id,
    name: row.project_name,
    score: row.score,
    rank: row.rank,
    passedFilter: row.passed_filter,
    matchedRequired: row.matched_required || [],
    missingRequired: row.missing_required || [],
    matchedOptional: row.matched_optional || [],
    missingOptional: row.missing_optional || [],
    explanation: row.explanation,
  };
}

async function createAnalysisWithMatches(analysisData, matches) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const analysisResult = await client.query(
      `INSERT INTO analyses (
        job_text,
        job_title,
        role_type,
        seniority,
        required_technologies,
        optional_technologies
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING
        id,
        job_title,
        role_type,
        seniority,
        required_technologies,
        optional_technologies,
        created_at`,
      [
        analysisData.jobText,
        analysisData.jobTitle ?? null,
        analysisData.roleType,
        analysisData.seniority,
        analysisData.requiredTechnologies,
        analysisData.optionalTechnologies,
      ]
    );

    const analysis = mapAnalysisRow(analysisResult.rows[0]);

    for (const match of matches) {
      await client.query(
        `INSERT INTO matches (
          analysis_id,
          project_id,
          score,
          rank,
          passed_filter,
          matched_required,
          missing_required,
          matched_optional,
          missing_optional,
          explanation
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          analysis.id,
          match.projectId,
          match.score,
          match.rank,
          match.passedFilter,
          match.matchedRequired,
          match.missingRequired,
          match.matchedOptional,
          match.missingOptional,
          match.explanation,
        ]
      );
    }

    await client.query('COMMIT');
    return analysis;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function listAnalyses() {
  const result = await pool.query(
    `SELECT
      id,
      job_title,
      role_type,
      seniority,
      created_at
    FROM analyses
    ORDER BY created_at DESC`
  );

  return result.rows.map((row) => ({
    id: row.id,
    jobTitle: row.job_title,
    roleType: row.role_type,
    seniority: row.seniority,
    createdAt: row.created_at,
  }));
}

async function findAnalysisById(id) {
  const analysisResult = await pool.query(
    `SELECT
      id,
      job_title,
      role_type,
      seniority,
      required_technologies,
      optional_technologies,
      created_at
    FROM analyses
    WHERE id = $1`,
    [id]
  );

  if (analysisResult.rows.length === 0) {
    return null;
  }

  const matchesResult = await pool.query(
    `SELECT
      m.project_id,
      p.name AS project_name,
      m.score,
      m.rank,
      m.passed_filter,
      m.matched_required,
      m.missing_required,
      m.matched_optional,
      m.missing_optional,
      m.explanation
    FROM matches m
    INNER JOIN projects p ON p.id = m.project_id
    WHERE m.analysis_id = $1
    ORDER BY m.rank ASC`,
    [id]
  );

  return {
    analysis: mapAnalysisRow(analysisResult.rows[0]),
    ranking: matchesResult.rows.map(mapMatchRow),
  };
}

async function deleteAnalysisById(id) {
  const result = await pool.query(
    `DELETE FROM analyses
    WHERE id = $1
    RETURNING id`,
    [id]
  );

  return result.rowCount > 0;
}

export {
  createAnalysisWithMatches,
  listAnalyses,
  findAnalysisById,
  deleteAnalysisById,
};