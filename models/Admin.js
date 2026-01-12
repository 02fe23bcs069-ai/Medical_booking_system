const db = require('../config/database');
const bcrypt = require('bcryptjs');

class Admin {
    static async findByUsername(username) {
        const [rows] = await db.execute(
            'SELECT * FROM admins WHERE username = ?',
            [username]
        );
        return rows[0];
    }

    static async validatePassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    static async create(username, password, email) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await db.execute(
            'INSERT INTO admins (username, password, email) VALUES (?, ?, ?)',
            [username, hashedPassword, email]
        );
        return result.insertId;
    }
}

module.exports = Admin;

