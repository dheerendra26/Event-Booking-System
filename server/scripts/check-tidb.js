require("dotenv").config();

const mysql = require("mysql2/promise");

async function main() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT),
      database: process.env.DB_NAME,
      ssl: {
        rejectUnauthorized: true,
      },
    });

    console.log("Connected to TiDB Cloud");

    const [result] = await connection.query(`
      SELECT
        USER() AS connected_user,
        CURRENT_USER() AS authenticated_user,
        DATABASE() AS database_name
    `);

    console.log("Connection details:", result[0]);

    const [grants] = await connection.query("SHOW GRANTS");

    console.log("User grants:", grants);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS test_permissions (
        id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100)
      )
    `);

    console.log("CREATE TABLE permission verified");

    await connection.query("DROP TABLE test_permissions");

    console.log("Test table cleaned up");
  } catch (error) {
    console.error("Database error:", error.message);
    console.error("Error code:", error.code);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

main();
