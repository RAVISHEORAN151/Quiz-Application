import express from 'express';

import {
    getQuestions
} from '../controllers/question.controller.js';

const router = express.Router();

// Get 15 random questions
router.get('/', getQuestions);

export default router;