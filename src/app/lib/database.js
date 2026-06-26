import mysql from "mysql2/promise";

const connection = await mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  database: "db_bk", 
});

export default connection;
