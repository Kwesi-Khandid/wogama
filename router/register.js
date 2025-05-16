const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const db = require('../config/conn');
const argon2 = require("argon2");
const nodemailer = require('nodemailer');
require("dotenv").config();

router.use(express.urlencoded({ extended: true }));
router.use(express.json());


router.post('/',
    [
        check('username').isAlphanumeric().withMessage("Username must be alphanumeric").trim().escape(),
        check('email').isEmail().withMessage('Enter a valid email').trim().escape(),
        check('phone').isMobilePhone('any').withMessage('Number must be a valid contact').trim().escape(),
        check('passwd').isLength({min: 6}).withMessage("password must not be less than 6 words").trim().escape()
    ],

    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }
    
        const formdata = req.body;
        try {
            const salt = 10;
            const hpasswd = await argon2.hash(formdata.passwd);
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            const values = [formdata.username,formdata.phone,hpasswd,code];
    
            // Insert user into the database
            const sql = 'INSERT INTO users (username,phone,passwd,code) VALUES (?, ?, ?, ?)';
            await db.query(sql, values);
    
            // Email transport setup
            const transporter = nodemailer.createTransport({
                host: 'smtp.gmail.com',
                port: 465,
                secure: true,
                auth: {
                    user: "khandidmart@gmail.com",
                    pass: "fhtijzaioozuukyr"
                }
            });
    
            // Send email
            const link = `http://localhost:${3000}/verify?code=${code}&email=${formdata.email}`;
            await transporter.sendMail({
                from: 'khandidmart@gmail.com',
                to: formdata.email,
                subject: 'Verification',
                text: `Your OTP is ${link}`,
                html: `<p><a href='${link}' class='btn btn-outline-primary'  style='background-color:rgb(0, 14, 216); color: white; padding: 10px 20px; text-align: center; text-decoration: none; display: inline-block;'>Verify</a></p>`
            });
    
            res.json({ success: true, message: 'Please check your email to get your verification code' });
        } catch (error) {
            console.error(error);
            if (!res.headersSent) {
                res.status(500).json({ success: false, error: 'Server error. Please try again later.' });
            }
        }
    }
);

module.exports = router;
