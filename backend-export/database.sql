-- Comandos para criar o banco de dados no MySQL

CREATE TABLE IF NOT EXISTS brands (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  primary_color VARCHAR(20),
  secondary_color VARCHAR(20),
  text_color VARCHAR(20) DEFAULT '#ffffff',
  drive_folder_id VARCHAR(100),
  drive_folder_url VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  type ENUM('folder', 'project') NOT NULL,
  parent_id VARCHAR(50) DEFAULT NULL,
  description TEXT,
  leader VARCHAR(100),
  brand_id VARCHAR(50) DEFAULT NULL,
  drive_folder_id VARCHAR(100),
  drive_folder_url VARCHAR(255),
  is_favorite BOOLEAN DEFAULT FALSE,
  is_expanded BOOLEAN DEFAULT TRUE,
  color VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL,
  FOREIGN KEY (parent_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cards (
  id VARCHAR(50) PRIMARY KEY,
  brand_id VARCHAR(50) NOT NULL,
  project_id VARCHAR(50),
  parent_task_id VARCHAR(50),
  title VARCHAR(200) NOT NULL,
  theme VARCHAR(255),
  stage VARCHAR(50) NOT NULL,
  priority_name VARCHAR(20),
  priority_color VARCHAR(20),
  due_date DATE,
  description TEXT,
  copy_text TEXT,
  figma_url VARCHAR(255),
  docs_url VARCHAR(255),
  folder_id VARCHAR(100),
  folder_url VARCHAR(255),
  docs_id VARCHAR(100),
  sheets_url VARCHAR(255),
  sheets_id VARCHAR(100),
  slides_url VARCHAR(255),
  slides_id VARCHAR(100),
  custom_status_name VARCHAR(50),
  custom_status_color VARCHAR(20),
  custom_status_text_color VARCHAR(20),
  is_paused BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
  FOREIGN KEY (parent_task_id) REFERENCES cards(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS card_assignees (
  card_id VARCHAR(50) NOT NULL,
  user_name VARCHAR(100) NOT NULL,
  PRIMARY KEY (card_id, user_name),
  FOREIGN KEY (card_id) REFERENCES cards(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150),
  role ENUM('admin', 'manager', 'designer', 'copywriter', 'social_media') NOT NULL,
  avatar_url VARCHAR(255),
  brands_access JSON
);

CREATE TABLE IF NOT EXISTS cover_templates (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  brand_id VARCHAR(50) NOT NULL,
  image_url VARCHAR(255) NOT NULL,
  FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE CASCADE
);

-- Inserir algumas marcas padrão
INSERT IGNORE INTO brands (id, name, primary_color) VALUES 
('gcr', 'GCR', '#6366f1'),
('solar', 'Solar Energy', '#eab308');
