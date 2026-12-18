import express from 'express';


import {
    createResult,
    getResults,
    getResultsSummary,
    getLeaderboard,
    deleteMyData,
    getLatestResult
} from '../controllers/result.controller.js';

import authMiddleware from '../middleware/auth.middleware.js';

const router = express.Router();

// All result routes require authentication
router.use(authMiddleware);

// Save quiz result
router.post('/', createResult);

// Get user's quiz history
router.get('/', getResults);

// Get user's result statistics
router.get('/summary', getResultsSummary);

// Get leaderboard
router.get('/leaderboard', getLeaderboard);

// Delete user's quiz history
router.delete('/my-data', deleteMyData);

// Get latest quiz result with answers
router.get('/latest', authMiddleware, getLatestResult);

export default router;