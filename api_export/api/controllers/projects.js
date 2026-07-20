const db = require('../db');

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
