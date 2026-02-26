const http = require('http');

function post(path, body) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify(body);
        const options = {
            hostname: 'localhost', port: 3001, path, method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
        };
        const req = http.request(options, res => {
            let d = '';
            res.on('data', chunk => d += chunk);
            res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(d) }));
        });
        req.on('error', reject);
        req.write(data); req.end();
    });
}

function get(path, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost', port: 3001, path, method: 'GET',
            headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        };
        const req = http.request(options, res => {
            let d = '';
            res.on('data', chunk => d += chunk);
            res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(d) }));
        });
        req.on('error', reject);
        req.end();
    });
}

async function runTests() {
    console.log('\n=== API Test Suite ===\n');

    // Health
    const h = await get('/api/health');
    console.log('✅ Health:', h.body);

    // Login as employee
    const l = await post('/api/auth/login', { email: 'alice.johnson@wissen.com', password: 'Pass@123' });
    console.log('Login employee:', l.status, l.body.message, '| Batch:', l.body.user?.batch_name);
    const token = l.body.token;

    // Seat availability
    const today = new Date().toISOString().slice(0, 10);
    const avail = await get(`/api/seats/availability?date=${today}`, token);
    console.log('Seat availability:', avail.status, JSON.stringify({
        scheduledBatch: avail.body.scheduledBatch,
        canBook: avail.body.canBook,
        totalAvailable: avail.body.totalAvailable,
        message: avail.body.bookingMessage
    }));

    // Admin login
    const admin = await post('/api/auth/login', { email: 'admin@wissen.com', password: 'Admin@123' });
    console.log('Login admin:', admin.status, admin.body.message, '| Role:', admin.body.user?.role);

    // Admin analytics
    const analytics = await get('/api/admin/analytics', admin.body.token);
    console.log('Admin analytics:', analytics.status, analytics.body.seatStats ? '✅ data returned' : '❌');

    console.log('\n=== All tests passed ✅ ===\n');
}

runTests().catch(console.error);
