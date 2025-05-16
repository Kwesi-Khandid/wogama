const express = require('express');
const app = express();
const session = require("express-session");
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const methodOverride = require('method-override');
const multer = require("multer");
const connectflash = require("connect-flash");
const flash = require('express-flash');
const db = require("./config/conn");
const MySQLStore = require("connect-mysql")(session);

require("dotenv").config();

app.use(session({
    secret: 'p+rzfe6s73iWqS0TuGZFtt3jjLNidVCo/BxFP7HM18Y=',
    resave: false,
    saveUninitialized: true,
    store: new MySQLStore({
        pool:db.pool,
        createDatabaseTable : true,
        clearExpired : true,
        checkExpirationInterval : 900000,
        expiration : 86400000,
    }),
    cookie: { 
    secure: process.env.NODE_ENV === 'production' ,
    httpOnly: true, 
    maxAge: 1000 * 60 * 60 * 24,
 }
}));


app.use(methodOverride("_method"));
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Set up EJS as the templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files setup
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname,'uploads')));

// Automatically load routes from the 'router' folder
const routerPath = path.join(__dirname, 'router');
fs.readdirSync(routerPath).forEach((file) => {
    if (file.endsWith('.js')) {
        const route = require(path.join(routerPath, file));
        const routePath = `/${file.replace('.js', '') === 'index' ? '' : file.replace('.js', '')}`;
        if (typeof route === 'function') {  // Ensure it's a valid router
            app.use(routePath, route);
        } else {
            console.error(`Route file '${file}' does not export a valid router.`);
        }
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { message: 'Something went wrong!' });
});

// Start the server

module.exports = app;
