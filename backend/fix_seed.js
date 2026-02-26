const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '../database/seed.sql');
let content = fs.readFileSync(file, 'utf8');
// Fix employee hash
content = content.replaceAll(
    '$2b$10$rQZ3J8Y5K6M2N1P4Q7R9S.uGvHxIyJzKlMnOpQrStUvWxYzAb',
    '$2a$10$VVdo69m163Qh4b2BBffmaeq3kfqcbv.G1O258dgRo751DdhiH0hsK'
);
fs.writeFileSync(file, content, 'utf8');
console.log('seed.sql updated with correct bcrypt hashes');
