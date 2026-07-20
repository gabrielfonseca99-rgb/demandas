import os

os.makedirs("api_export/database", exist_ok=True)
os.makedirs("api_export/api/controllers", exist_ok=True)
os.makedirs("api_export/api/routes", exist_ok=True)

schema = """-- Script SQL para criar as tabelas principais no PostgreSQL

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
"""

with open("api_export/database/schema.sql", "w") as f:
    f.write(schema)

db_js = """const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};
"""

with open("api_export/api/db.js", "w") as f:
    f.write(db_js)

projects_controller = """const db = require('../db');

exports.getAllProjects = async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM projects');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createProject = async (req, res) => {
  const { id, name, type, parent_id, brand_id } = req.body;
  try {
    const { rows } = await db.query(
      'INSERT INTO projects (id, name, type, parent_id, brand_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [id, name, type, parent_id, brand_id]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteProject = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM projects WHERE id = $1', [id]);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
"""

with open("api_export/api/controllers/projects.js", "w") as f:
    f.write(projects_controller)

cards_controller = """const db = require('../db');

exports.getAllCards = async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM demand_cards');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createCard = async (req, res) => {
  const { id, brand_id, project_id, title, stage, created_by } = req.body;
  try {
    const { rows } = await db.query(
      'INSERT INTO demand_cards (id, brand_id, project_id, title, stage, created_by) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [id, brand_id, project_id, title, stage, created_by]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateCard = async (req, res) => {
  const { id } = req.params;
  const { title, stage, approval_status } = req.body;
  try {
    const { rows } = await db.query(
      'UPDATE demand_cards SET title = $1, stage = $2, approval_status = $3, updated_at = NOW() WHERE id = $4 RETURNING *',
      [title, stage, approval_status, id]
    );
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
"""

with open("api_export/api/controllers/cards.js", "w") as f:
    f.write(cards_controller)

routes = """const express = require('express');
const router = express.Router();
const projectsController = require('./controllers/projects');
const cardsController = require('./controllers/cards');

// Projects
router.get('/projects', projectsController.getAllProjects);
router.post('/projects', projectsController.createProject);
router.delete('/projects/:id', projectsController.deleteProject);

// Demand Cards
router.get('/cards', cardsController.getAllCards);
router.post('/cards', cardsController.createCard);
router.put('/cards/:id', cardsController.updateCard);

module.exports = router;
"""

with open("api_export/api/routes.js", "w") as f:
    f.write(routes)

index_js = """const express = require('express');
const apiRoutes = require('./routes');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Montar todas as rotas em /api
app.use('/api', apiRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend rodando na porta ${PORT}`);
});
"""

with open("api_export/api/index.js", "w") as f:
    f.write(index_js)

