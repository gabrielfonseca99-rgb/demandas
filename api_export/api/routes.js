const express = require('express');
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
