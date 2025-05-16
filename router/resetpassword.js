const express = require("express");
const router = express.Router();
const db = require("../config/conn");
const { urlencoded } = require("body-parser");
const {check, validationResult} = require("express-validator");
const nodemailer = require("nodemailer");
const { redirect } = require("express/lib/response");
require("dotenv").config();

router.use(express.urlencoded({extended:true}));
router.use(express.json());

router.get('/',(req,res)=>{
    res.render("resetpassword");
})


router.post('/',
    [
        check('email')
        .notEmpty().withMessage("Email cannot be empty")
        .isEmail().withMessage("Enter a valid email address")
        .trim()
        .escape(),

        check('passwd')
        .notEmpty().withMessage("password can not be empty")
        .isLength({min:6}).withMessage("password must not be less than 6")
        .trim()
        .escape()
    ],
    async(req,res)=>{
    const error = validationResult(req);
    if (!error.isEmpty()) {
        return res.send("an error occured");
    }

    const email = req.body.email;
    const passwd = req.body.passwd;

    const sql = "SELECT * FROM users WHERE email = ?";
    const [rows] = await db.query(sql,[email]);
    if (rows.length===0) {
        res.send("this email is not registered here");
        
    }
 

    else{
      const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
                user: "khandidmart@gmail.com",
                pass: "fhtijzaioozuukyr"
            }
        });
    try{
        // Send email
        const link = `http://localhost:${3000}/resetpassword?passwd=${passwd}&email=${email}`;
        await transporter.sendMail({
            from: 'khandidmart@gmail.com',
            to: email,
            subject: 'Verification',
            text: `Your OTP is ${link}`,
            html: `<p><a href='${link}' class='btn btn-outline-primary'  style='background-color:rgb(0, 14, 216); color: white; padding: 10px 20px; text-align: center; text-decoration: none; display: inline-block;'>Verify</a></p>`
        });
        
       req.flash("success", "Verification sent to your email");
       res.redirect("/login");
    }catch(error) {
        console.error(error);
        if (!res.headersSent) {
            res.status(500).json({ success: false, error: 'Server error. Please try again later.' });
        }
            
    }

    }

})



module.exports=router;