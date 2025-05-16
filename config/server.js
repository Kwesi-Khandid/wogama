const express = require('express') 
const app = require('../app');
const http = require('http');

const port = process.env.PORT || 3000;  //we using any port or 3000

function startServer (app,port=3000) {
    const server = http.createServer(app);
    server.listen(port);
    return server;
}

startServer(app,port);