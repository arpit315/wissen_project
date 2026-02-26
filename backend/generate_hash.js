// Run this once to generate password hashes for seed.sql
const bcrypt = require('bcryptjs');

async function generateHashes() {
    const empHash = await bcrypt.hash('Pass@123', 10);
    const adminHash = await bcrypt.hash('Admin@123', 10);
    console.log('Employee hash (Pass@123):', empHash);
    console.log('Admin hash (Admin@123):', adminHash);
}
generateHashes();
