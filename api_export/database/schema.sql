-- Script SQL para criar as tabelas principais no PostgreSQL

CREATE TABLE users (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    role VARCHAR(50) DEFAULT 'criativo',
    brand_scope VARCHAR(255),
    avatar_color VARCHAR(50),
    avatar_url TEXT
);

CREATE TABLE brands (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    tagline TEXT,
    primary_color VARCHAR(50),
    secondary_color VARCHAR(50),
    background_color VARCHAR(50),
    text_color VARCHAR(50),
    font_family VARCHAR(255),
    font_style VARCHAR(50),
    logo_placeholder TEXT,
    logo_usage_notes TEXT,
    voice_guidelines TEXT
);

CREATE TABLE projects (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) DEFAULT 'project',
    parent_id VARCHAR(255) REFERENCES projects(id) ON DELETE CASCADE,
    description TEXT,
    leader_id VARCHAR(255) REFERENCES users(id) ON DELETE SET NULL,
    brand_id VARCHAR(255) REFERENCES brands(id) ON DELETE SET NULL,
    color VARCHAR(50),
    is_favorite BOOLEAN DEFAULT FALSE,
    drive_folder_id VARCHAR(255),
    drive_folder_url TEXT
);

CREATE TABLE demand_cards (
    id VARCHAR(255) PRIMARY KEY,
    brand_id VARCHAR(255) REFERENCES brands(id) ON DELETE CASCADE,
    project_id VARCHAR(255) REFERENCES projects(id) ON DELETE CASCADE,
    parent_task_id VARCHAR(255) REFERENCES demand_cards(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    theme VARCHAR(255),
    copy_text TEXT,
    art_url TEXT,
    stage VARCHAR(100),
    approval_status VARCHAR(50) DEFAULT 'pendente',
    rejection_reason TEXT,
    created_by VARCHAR(255) REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date TIMESTAMP,
    priority_name VARCHAR(50),
    priority_color VARCHAR(50),
    notes TEXT,
    description TEXT,
    figma_url TEXT,
    docs_url TEXT,
    drive_folder_id VARCHAR(255),
    drive_folder_url TEXT
);

CREATE TABLE card_assignees (
    card_id VARCHAR(255) REFERENCES demand_cards(id) ON DELETE CASCADE,
    user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (card_id, user_id)
);

CREATE TABLE kanban_columns (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subtitle VARCHAR(255),
    position INT NOT NULL
);

CREATE TABLE comments (
    id VARCHAR(255) PRIMARY KEY,
    card_id VARCHAR(255) REFERENCES demand_cards(id) ON DELETE CASCADE,
    author VARCHAR(255),
    text TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    attachment_url TEXT,
    parent_comment_id VARCHAR(255) REFERENCES comments(id) ON DELETE CASCADE
);
