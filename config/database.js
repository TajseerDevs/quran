require('dotenv').config();
const { Sequelize } = require('sequelize');

// Create a Sequelize instance connected to the 'project' database
const sequelize = new Sequelize({
    username: process.env.DB_USER,      // e.g., 'postgres'
    password: process.env.DB_PASSWORD,  // e.g., 'yourpassword'
    database: 'Quran',                // Use the new 'project' database
    host: process.env.DB_HOST,          // e.g., 'localhost'
    dialect: 'postgres',
    port: process.env.DB_PORT || 5432,  // Default PostgreSQL port
    pool: {
        max: 10, // Maximum number of connections
        min: 0,  // Minimum number of connections
        acquire: 30000, // Maximum time (ms) to acquire a connection before throwing error
        idle: 10000, // Maximum time (ms) a connection can be idle before being released
    },
});

sequelize
    .authenticate()
    .then(() => {
        console.log(`Connected to PostgresSQL ${process.env.DB_NAME} DB-RDS `);
    })
    .catch((err) => {
        console.error('Error connecting to MySQL:', err);
    });

module.exports = sequelize;
