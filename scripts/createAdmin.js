// Script to create admin user with hashed password
const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createAdmin() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'medical_appointments'
    });

    const username = 'admin';
    const password = 'admin123';
    const email = 'admin@medicalsystem.com';

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        // Check if admin exists
        const [existing] = await connection.execute(
            'SELECT id FROM admins WHERE username = ?',
            [username]
        );

        if (existing.length > 0) {
            // Update existing admin
            await connection.execute(
                'UPDATE admins SET password = ?, email = ? WHERE username = ?',
                [hashedPassword, email, username]
            );
            console.log('✅ Admin user updated successfully');
        } else {
            // Create new admin
            await connection.execute(
                'INSERT INTO admins (username, password, email) VALUES (?, ?, ?)',
                [username, hashedPassword, email]
            );
            console.log('✅ Admin user created successfully');
        }

        console.log('\n📋 Admin Credentials:');
        console.log('   Username: admin');
        console.log('   Password: admin123');
    } catch (error) {
        console.error('❌ Error creating admin:', error.message);
    } finally {
        await connection.end();
    }
}

createAdmin();

