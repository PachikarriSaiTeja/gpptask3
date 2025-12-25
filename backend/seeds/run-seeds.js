const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

// Database configuration
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'saas_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
});

async function runSeeds() {
    console.log('🌱 Starting database seeding...');

    try {
        // Generate password hashes
        console.log('\n🔐 Generating password hashes...');
        const superAdminHash = await bcrypt.hash('Admin@123', 10);
        const demoAdminHash = await bcrypt.hash('Demo@123', 10);
        const userHash = await bcrypt.hash('User@123', 10);

        console.log('✅ Password hashes generated');

        // Read seed file
        const seedFile = path.join(__dirname, 'seed_data.sql');
        let sql = fs.readFileSync(seedFile, 'utf8');

        // Replace placeholder hashes with actual hashes
        sql = sql.replace(/\$2b\$10\$YourActualHashWillBeGeneratedByBackend123456789012345678901234/g,
            (match, offset) => {
                // First occurrence: super admin
                if (sql.indexOf(match) === offset) return superAdminHash;
                // Second occurrence: demo admin
                if (sql.indexOf(match, offset + 1) === sql.indexOf(match, sql.indexOf(match) + 1)) return demoAdminHash;
                // Remaining occurrences: regular users
                return userHash;
            });

        // Actually replace them properly
        const occurrences = sql.match(/\$2b\$10\$YourActualHashWillBeGeneratedByBackend123456789012345678901234/g);
        if (occurrences) {
            const hashes = [superAdminHash, demoAdminHash, userHash, userHash];
            let index = 0;
            sql = sql.replace(/\$2b\$10\$YourActualHashWillBeGeneratedByBackend123456789012345678901234/g,
                () => hashes[index++]);
        }

        console.log('\n📄 Running seed data...');
        await pool.query(sql);

        console.log('\n✨ Seed data inserted successfully!');
        console.log('\n📋 Default Credentials:');
        console.log('   Super Admin: superadmin@system.com / Admin@123');
        console.log('   Demo Admin:  admin@demo.com / Demo@123');
        console.log('   Demo User 1: user1@demo.com / User@123');
        console.log('   Demo User 2: user2@demo.com / User@123');

    } catch (error) {
        console.error('❌ Seeding failed:', error.message);
        console.error(error);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

// Run seeds
runSeeds();
