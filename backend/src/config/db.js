import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 10185),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ssl: {
        rejectUnauthorized: false
    },

    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0
});

const connectDB = async () => {
    try {
        const connection = await pool.getConnection();

        console.log('MySQL Database Connected Successfully!');

        connection.release();
    } catch (error) {
        console.error('Database Connection Failed:', error.message);
        throw error;
    }
};

export { pool };
export default connectDB;