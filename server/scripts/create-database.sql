-- Creates the PCT database and its own MySQL user. Run it once, as the MySQL
-- root user (see SETUP.md, step 3), for example from the project folder:
--
--   "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < server\scripts\create-database.sql
--
-- The password below is the same as DB_PASSWORD in server/.env.example, so a
-- local test copy works without editing .env. It is only for a local computer:
-- use your own password (in both places) anywhere else.

CREATE DATABASE IF NOT EXISTS pct CHARACTER SET utf8mb4;

-- The server never connects as root: this user can only use the pct database.
CREATE USER IF NOT EXISTS 'pct_app'@'localhost' IDENTIFIED BY 'Pct_Local_2026';
GRANT ALL PRIVILEGES ON pct.* TO 'pct_app'@'localhost';
FLUSH PRIVILEGES;
