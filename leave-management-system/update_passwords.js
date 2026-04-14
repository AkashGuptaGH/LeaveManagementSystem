const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'backend', '.env') });

async function updatePasswords() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || '127.0.0.1',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'leave_management',
        port: parseInt(process.env.DB_PORT) || 5507
    });

    const passwords = {
        'admin': 'admin123',
        'EMP001': 'pass123',
        'EMP002': 'pass456',
        'EMP003': 'pass789'
    };

    for (const [userId, rawPassword] of Object.entries(passwords)) {
        const hashedPassword = await bcrypt.hash(rawPassword, 10);
        await connection.execute('UPDATE users SET password = ? WHERE user_id = ?', [hashedPassword, userId]);
        console.log(`Updated password for ${userId} (hashed: ${hashedPassword})`);
    }

    await connection.end();
    console.log('Done!');
}

updatePasswords().catch(console.error);
