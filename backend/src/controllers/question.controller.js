
import { pool } from '../config/db.js';


export const getQuestions = async (req, res, next) => {
    try {
        const [questions] = await pool.execute(
            `SELECT id, topic, question, options
             FROM questions
             ORDER BY RAND()
             LIMIT 15`
        );

        res.status(200).json({
            success: true,
            count: questions.length,
            questions
        });

    } catch (error) {
        next(error);
    }
};
