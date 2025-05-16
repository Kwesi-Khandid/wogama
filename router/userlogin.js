const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const db = require('../config/conn');
const argon2 = require("argon2");
require('dotenv').config();

router.use(express.urlencoded({ extended: true }));
router.use(express.json());

router.post('/',
  [
    check('email')
        .notEmpty().withMessage('Email cannot be empty')
        .isEmail().withMessage('Enter a valid email')
        .trim()
        .escape(),
    check('passwd')
        .notEmpty().withMessage('Password cannot be empty')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
        .trim()
        .escape()
],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, message: errors.array()[0].msg });
        }

        const email = req.body.email;
        const password = req.body.passwd; // Corrected variable name

        try {
            const sql = "SELECT email, passwd FROM users WHERE email = ?";
            const [row] = await db.query(sql, [email]); 
            const storedHash = row[0].passwd; 
            if (row.length===0) {
                return res.status(401).send("Invalid login credentials" );
            }

            const verify = await argon2.verify(storedHash,password);
            if (verify) {
                req.session.email = email;
                req.session.loggedin = true;
                req.session.verified = 1;
                return res.redirect("/");
            } else {
                return res.status(401).send("login failed");
            }
        } catch (error) {
          return res.status(500).send("internal server error");
      }
      
    });

module.exports = router;