require('dotenv').config();
const mysql = require('mysql2');
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password : '',
    database : 'ogama',
    waitForConnections : true,
    connectionLimit: 10,
    queueLimit: 0

})
const db=pool.promise();
module.exports=db;