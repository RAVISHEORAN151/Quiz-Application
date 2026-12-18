
import { pool } from '../config/db.js';

// Create and save quiz result with individual answers
export const createResult = async (req, res, next) => {
    let connection;

    try {
        const userId = req.user.id;
        const { answers, timeSeconds } = req.body;

        // Validate answers
        if (!Array.isArray(answers) || answers.length !== 15) {
            return res.status(400).json({
                success: false,
                message: 'Exactly 15 answers are required.'
            });
        }

        // Validate quiz time
        if (
            !Number.isInteger(timeSeconds) ||
            timeSeconds < 0 ||
            timeSeconds > 300
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid quiz time.'
            });
        }

        // Validate answer structure
        const questionIds = answers.map(answer => answer?.questionId);

        if (
            answers.some(answer =>
                !answer ||
                !Number.isInteger(answer.questionId) ||
                answer.questionId <= 0 ||
                (
                    answer.selectedAnswer !== null &&
                    typeof answer.selectedAnswer !== 'string'
                )
            ) ||
            new Set(questionIds).size !== 15
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or duplicate answers.'
            });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        let correct = 0;
        let wrong = 0;
        let skipped = 0;

        const answerDetails = [];

        // Get question details and check answers
        for (const answer of answers) {
            const [questions] = await connection.execute(
                `SELECT
                    id,
                    question,
                    options,
                    correct_answer,
                    explanation
                 FROM questions
                 WHERE id = ?`,
                [answer.questionId]
            );

            if (questions.length === 0) {
                throw new Error(
                    `Question ${answer.questionId} not found.`
                );
            }

            const question = questions[0];

            const selectedAnswer =
                answer.selectedAnswer?.trim() || null;

            if (selectedAnswer === null) {
                skipped++;
            } else if (
                selectedAnswer.toLowerCase() ===
                question.correct_answer.trim().toLowerCase()
            ) {
                correct++;
            } else {
                wrong++;
            }

            answerDetails.push({
                questionId: question.id,
                questionText: question.question,
                options: question.options,
                selectedAnswer,
                correctAnswer: question.correct_answer,
                explanation: question.explanation
            });
        }

        const total = 15;

        // Save overall quiz result
        const [result] = await connection.execute(
            `INSERT INTO results
             (user_id, correct, wrong, skipped, total, time_seconds)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, correct, wrong, skipped, total, timeSeconds]
        );

        const resultId = result.insertId;

        // Save individual answers with explanations
        for (const answer of answerDetails) {
            await connection.execute(
                `INSERT INTO result_answers
                 (
                    result_id,
                    question_id,
                    question_text,
                    options,
                    selected_answer,
                    correct_answer,
                    explanation
                 )
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    resultId,
                    answer.questionId,
                    answer.questionText,
                    JSON.stringify(answer.options),
                    answer.selectedAnswer,
                    answer.correctAnswer,
                    answer.explanation
                ]
            );
        }

        await connection.commit();

        const percentage = Math.round((correct / total) * 100);

        res.status(201).json({
            success: true,
            message: 'Quiz result saved successfully.',
            result: {
                id: resultId,
                total,
                correct,
                wrong,
                skipped,
                percentage,
                timeSeconds
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        next(error);

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// Get logged-in user's quiz history
export const getResults = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const [results] = await pool.execute(
            `SELECT
                id,
                correct,
                wrong,
                skipped,
                total,
                time_seconds,
                created_at
             FROM results
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [userId]
        );

        res.status(200).json({
            success: true,
            count: results.length,
            results
        });

    } catch (error) {
        next(error);
    }
};


// Get user's quiz statistics
export const getResultsSummary = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const [summary] = await pool.execute(
            `SELECT
                COUNT(*) AS totalQuizzes,
                COALESCE(SUM(correct), 0) AS totalCorrect,
                COALESCE(SUM(wrong), 0) AS totalWrong,
                COALESCE(SUM(skipped), 0) AS totalSkipped,
                COALESCE(MAX(ROUND((correct / total) * 100)), 0) AS bestScore,
                COALESCE(ROUND(AVG((correct / total) * 100)), 0) AS averageScore,
                MAX(created_at) AS lastPlayed
             FROM results
             WHERE user_id = ?`,
            [userId]
        );

        res.status(200).json({
            success: true,
            summary: summary[0]
        });

    } catch (error) {
        next(error);
    }
};


// Get top 10 users on leaderboard
export const getLeaderboard = async (req, res, next) => {
    try {
        const [leaderboard] = await pool.execute(`
            SELECT
                u.id AS user_id,
                u.name,
                r.correct,
                r.total,
                ROUND((r.correct / r.total) * 100) AS percentage,
                r.created_at
            FROM users u
            INNER JOIN results r
                ON u.id = r.user_id
            WHERE r.total > 0
            AND NOT EXISTS (
                SELECT 1
                FROM results better
                WHERE better.user_id = r.user_id
                AND better.total > 0
                AND (
                    better.correct * r.total > r.correct * better.total
                    OR (
                        better.correct * r.total = r.correct * better.total
                        AND (
                            better.created_at > r.created_at
                            OR (
                                better.created_at = r.created_at
                                AND better.id > r.id
                            )
                        )
                    )
                )
            )
            ORDER BY percentage DESC, r.correct DESC
            LIMIT 10
        `);

        res.status(200).json({
            success: true,
            count: leaderboard.length,
            leaderboard
        });

    } catch (error) {
        next(error);
    }
};


// Delete logged-in user's quiz history
export const deleteMyData = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const [result] = await pool.execute(
            'DELETE FROM results WHERE user_id = ?',
            [userId]
        );

        res.status(200).json({
            success: true,
            message: 'Your quiz history has been deleted.',
            deletedCount: result.affectedRows
        });

    } catch (error) {
        next(error);
    }
};


// Get logged-in user's latest quiz result with all answers
export const getLatestResult = async (req, res, next) => {
    try {
        const userId = req.user.id;

        // Get latest quiz result
        const [results] = await pool.execute(
            `SELECT
                id,
                correct,
                wrong,
                skipped,
                total,
                time_seconds,
                created_at,
                ROUND((correct / total) * 100) AS percentage
             FROM results
             WHERE user_id = ?
             ORDER BY created_at DESC, id DESC
             LIMIT 1`,
            [userId]
        );

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No quiz result found.'
            });
        }

        const latestResult = results[0];

        // Get all answers including explanations
        const [answers] = await pool.execute(
            `SELECT
                question_id,
                question_text,
                options,
                selected_answer,
                correct_answer,
                explanation
             FROM result_answers
             WHERE result_id = ?
             ORDER BY id ASC`,
            [latestResult.id]
        );

        res.status(200).json({
            success: true,
            result: {
                ...latestResult,
                answers
            }
        });

    } catch (error) {
        next(error);
    }
};
