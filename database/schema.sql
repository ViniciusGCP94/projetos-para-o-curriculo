CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- Identificador único do projeto
    name VARCHAR(150) NOT NULL, -- Nome do projeto
    source_type VARCHAR(20) NOT NULL CHECK (source_type IN ('upload', 'link')), -- Tipo de origem do projeto (upload ou link)
    source_url TEXT, -- URL de origem do projeto, se aplicável
    readme_hash VARCHAR(64) NOT NULL, -- Hash do README do projeto
    raw_technologies TEXT[] NOT NULL DEFAULT '{}', -- Tecnologias brutas associadas ao projeto
    detected_technologies TEXT[] NOT NULL DEFAULT '{}', -- Tecnologias detectadas automaticamente
    manual_technologies TEXT[], -- Tecnologias adicionadas manualmente
    is_active BOOLEAN NOT NULL DEFAULT TRUE, -- Indica se o projeto está ativo
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), -- Data de criação do projeto
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW() -- Data da última atualização do projeto
);

CREATE TABLE IF NOT EXISTS analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- Identificador único da análise
    job_text TEXT NOT NULL, -- Texto da vaga analisada
    job_title VARCHAR(200), -- Título da vaga
    role_type VARCHAR(30) NOT NULL CHECK (role_type IN ('frontend', 'backend', 'fullstack', 'desconhecido')), -- Tipo de função da vaga
    seniority VARCHAR(30) NOT NULL CHECK (seniority IN ('estagio', 'trainee', 'junior', 'pleno', 'senior', 'desconhecido')), -- Nível de senioridade da vaga
    required_technologies TEXT[] NOT NULL DEFAULT '{}', -- Tecnologias obrigatórias para a vaga
    optional_technologies TEXT[] NOT NULL DEFAULT '{}', -- Tecnologias opcionais para a vaga
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW() -- Data de criação da análise
);

CREATE TABLE IF NOT EXISTS matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- Identificador único da correspondência
    analysis_id UUID NOT NULL REFERENCES analyses(id) ON DELETE CASCADE, -- Referência à análise correspondente
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE, -- Referência ao projeto correspondente
    score INT NOT NULL CHECK (score >= 0 AND score <= 100), -- Pontuação da correspondência
    rank INT NOT NULL CHECK (rank >= 1), -- Classificação da correspondência
    passed_filter BOOLEAN NOT NULL, -- Indica se a correspondência passou nos filtros
    matched_required TEXT[] NOT NULL DEFAULT '{}', -- Tecnologias obrigatórias que foram correspondidas
    missing_required TEXT[] NOT NULL DEFAULT '{}', -- Tecnologias obrigatórias que estão faltando
    matched_optional TEXT[] NOT NULL DEFAULT '{}', -- Tecnologias opcionais que foram correspondidas
    missing_optional TEXT[] NOT NULL DEFAULT '{}', -- Tecnologias opcionais que estão faltando
    explanation TEXT, -- Explicação para a correspondência
    CONSTRAINT uq_matches_analysis_project UNIQUE (analysis_id, project_id) -- Restrições de unicidade para análise e projeto
);

-- Índice único para garantir que os nomes dos projetos sejam armazenados em minúsculas
CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_lower_name 
ON projects (LOWER(name));

-- Índice único para garantir que a URL de origem dos projetos seja única, se fornecida
CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_source_url 
ON projects (source_url) 
WHERE source_url IS NOT NULL;

-- Índice para otimizar consultas baseadas no ID da análise nas correspondências
CREATE INDEX IF NOT EXISTS idx_matches_analysis_id 
ON matches (analysis_id);
