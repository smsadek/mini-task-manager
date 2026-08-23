const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', (req, res) => {
  const { title, description } = req.body || {};
  const trimmedTitle = typeof title === 'string' ? title.trim() : '';

  if (!trimmedTitle) {
    return res.status(400).json({ error: 'title is required' });
  }

  const finalDescription = typeof description === 'string' ? description.trim() : '';
  const createdAt = new Date().toISOString();

  const stmt = db.prepare(
    'INSERT INTO tasks (title, description, status, createdAt) VALUES (?, ?, ?, ?)'
  );
  const info = stmt.run(trimmedTitle, finalDescription, 'New', createdAt);

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(info.lastInsertRowid);

  res.status(201).json(task);
});

router.get('/', (req, res) => {
  const tasks = db.prepare('SELECT * FROM tasks ORDER BY id DESC').all();
  res.status(200).json(tasks);
});

module.exports = router;
