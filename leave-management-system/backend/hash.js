const bcrypt = require('bcrypt');

async function run() {
    const passwords = ['pass123', 'pass456', 'pass789', 'admin123'];

    for (const p of passwords) {
        const hash = await bcrypt.hash(p, 10);
        console.log(`${p} => ${hash}`);
    }
}

run();
