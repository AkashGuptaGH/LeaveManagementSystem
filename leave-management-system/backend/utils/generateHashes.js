const bcrypt = require('bcrypt');

const passwords = {
    admin: 'admin123',
    EMP001: 'pass123',
    EMP002: 'pass456',
    EMP003: 'pass789'
};

async function generateHashes() {
    console.log('Generating password hashes...\n');
    
    for (const [user, password] of Object.entries(passwords)) {
        const hash = await bcrypt.hash(password, 10);
        console.log(`${user}:`);
        console.log(`  Password: ${password}`);
        console.log(`  Hash: ${hash}\n`);
    }
}

generateHashes();
