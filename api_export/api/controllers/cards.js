const db = require('../db');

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
