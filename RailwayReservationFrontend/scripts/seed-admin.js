/**
 * Admin Seed Script for RailYatra
 * 
 * Run: node scripts/seed-admin.js
 * Requires: UserService running on localhost:8081
 * 
 * Creates admin account: admin@gmail.com / qwerty123
 */

const http = require('http');

const adminData = {
  email: 'admin@gmail.com',
  firstName: 'Admin',
  lastName: 'RailYatra',
  password: 'qwerty123',
  phoneNumber: '9999999999'
};

const body = JSON.stringify(adminData);

const options = {
  hostname: 'localhost',
  port: 8081,
  path: '/api/v1/auth/signup',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body)
  }
};

console.log('🚀 Creating admin account...');
console.log('📧 Email:', adminData.email);
console.log('🔑 Password:', adminData.password);
console.log('');

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    if (res.statusCode === 201 || res.statusCode === 200) {
      const parsed = JSON.parse(data);
      console.log('✅ Admin account created successfully!');
      console.log('📧 Email:', adminData.email);
      console.log('🔑 Password:', adminData.password);
      if (parsed.token) {
        console.log('🎫 JWT Token (for testing):', parsed.token.substring(0, 50) + '...');
      }
    } else if (res.statusCode === 409 || data.includes('already')) {
      console.log('ℹ️  Admin account already exists. You can log in with:');
      console.log('   Email: admin@gmail.com');
      console.log('   Password: qwerty123');
    } else {
      console.log('❌ Failed to create admin account');
      console.log('   Status:', res.statusCode);
      console.log('   Response:', data.substring(0, 300));
    }
  });
});

req.on('error', (err) => {
  if (err.code === 'ECONNREFUSED') {
    console.error('❌ Cannot connect to UserService on port 8081.');
    console.error('   Please make sure the UserService is running first.');
    console.error('   Start it with: cd RailwayReservationBackend/UserService && ./gradlew bootRun');
  } else {
    console.error('❌ Error:', err.message);
  }
});

req.write(body);
req.end();
