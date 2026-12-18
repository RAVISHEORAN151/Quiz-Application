import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            email: user.email
        },
        process.env.JWT_SECRET,
        { expiresIn: '7d'}
    );
};

// Authentication

// Register User

export const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Validate input
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email and password.'
            });
        }

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (!trimmedName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid name and email.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long.'
            });
        }

        // Check whether user already exists
        const [existingUser] = await pool.execute(
            'SELECT id FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered.'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const [result] = await pool.execute(
            'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
            [trimmedName, normalizedEmail, hashedPassword]
        );

        // Generate JWT
        const token = jwt.sign(
            {
                id: result.insertId,
                email: normalizedEmail
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'Registration successful.',
            token,
            user: {
                id: result.insertId,
                name: trimmedName,
                email: normalizedEmail
            }
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered.'
            });
        }

        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email.'
            });
        }

        // Find user
        const [users] = await pool.execute(
            'SELECT id, name, email, password_hash FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const user = users[0];

        // Compare password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(200).json({
            success: true,
            message: 'Login successful.',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        next(error);
    }
};

export const logout = async (req, res, next) => {
    try {
        // JWT is stateless, so the frontend must remove its stored token.
        res.status(200).json({
            success: true,
            message: 'Logout successful. Please remove the token from client storage.'
        });

    } catch (error) {
        next(error);
    }
};

// User Profile
export const getMe = async (req, res, next) => {
    try {
        // Get logged-in user's ID from JWT middleware
        const userId = req.user.id;

        // Find user in database
        const [users] = await pool.execute(
            'SELECT id, name, email, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User details fetched successfully.',
            user: users[0]
        });

    } catch (error) {
        next(error);
    }
};

export const updateProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { name, email } = req.body;

        // Validate input
        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name and email.'
            });
        }

        const trimmedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (!trimmedName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid name and email.'
            });
        }

        // Check whether email is already used by another user
        const [existingUser] = await pool.execute(
            'SELECT id FROM users WHERE email = ? AND id != ?',
            [normalizedEmail, userId]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email is already being used by another account.'
            });
        }

        // Update user profile
        await pool.execute(
            'UPDATE users SET name = ?, email = ? WHERE id = ?',
            [trimmedName, normalizedEmail, userId]
        );

        // Fetch updated user
        const [updatedUsers] = await pool.execute(
            'SELECT id, name, email, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (updatedUsers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully.',
            user: updatedUsers[0]
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Email is already being used by another account.'
            });
        }

        next(error);
    }
};

// Password Management

export const updatePassword = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const { currentPassword, newPassword } = req.body;

        // Validate input
        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please provide current and new passwords.'
            });
        }

        if (
            typeof currentPassword !== 'string' ||
            typeof newPassword !== 'string'
        ) {
            return res.status(400).json({
                success: false,
                message: 'Passwords must be strings.'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 8 characters long.'
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different from current password.'
            });
        }

        // Find user
        const [users] = await pool.execute(
            'SELECT password_hash FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        // Verify current password
        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            users[0].password_hash
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect.'
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        // Update password in database
        const [result] = await pool.execute(
            'UPDATE users SET password_hash = ? WHERE id = ?',
            [hashedPassword, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: 'Password could not be updated.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Password updated successfully.'
        });

    } catch (error) {
        next(error);
    }
};


export const resetPassword = async (req, res, next) => {
    let connection;

    try {
        const { token, newPassword } = req.body;

        // Validate input
        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Please provide reset token and new password.'
            });
        }

        if (typeof token !== 'string' || typeof newPassword !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Invalid input.'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters long.'
            });
        }

        // Hash the received token
        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        connection = await pool.getConnection();

        await connection.beginTransaction();

        // Find valid, unused, non-expired token
        const [resetRecords] = await connection.execute(
            `SELECT id, user_id
             FROM password_resets
             WHERE token_hash = ?
             AND expires_at > NOW()
             AND used_at IS NULL
             FOR UPDATE`,
            [tokenHash]
        );

        if (resetRecords.length === 0) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: 'Invalid or expired password reset link.'
            });
        }

        const resetRecord = resetRecords[0];

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        // Update user's password
        await connection.execute(
            'UPDATE users SET password_hash = ? WHERE id = ?',
            [hashedPassword, resetRecord.user_id]
        );

        // Mark reset token as used
        await connection.execute(
            'UPDATE password_resets SET used_at = NOW() WHERE id = ?',
            [resetRecord.id]
        );

        // Remove other reset tokens for this user
        await connection.execute(
            'DELETE FROM password_resets WHERE user_id = ? AND id != ?',
            [resetRecord.user_id, resetRecord.id]
        );

        await connection.commit();

        res.status(200).json({
            success: true,
            message: 'Password reset successfully. You can now log in.'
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

// Account Management
export const deleteAccount = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { password } = req.body;

        // Validate password
        if (!password || typeof password !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Please provide your password to delete your account.'
            });
        }

        // Find user
        const [users] = await pool.execute(
            'SELECT id, password_hash FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        // Verify password before deleting account
        const isPasswordCorrect = await bcrypt.compare(
            password,
            users[0].password_hash
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Incorrect password. Account deletion cancelled.'
            });
        }

        // Delete user account
        await pool.execute(
            'DELETE FROM users WHERE id = ?',
            [userId]
        );

        res.status(200).json({
            success: true,
            message: 'Your account has been permanently deleted.'
        });

    } catch (error) {
        next(error);
    }
};
