const bcrypt = require('bcrypt');

const plain = 'pass123';
const hash = '<EMP001>';

bcrypt.compare(plain, hash).then(result => {
    console.log('MATCH:', result);
});
