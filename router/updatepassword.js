const express = require('express');
const router = express.Router();
const db = require('../config/conn');
const { redirect } = require('express/lib/response');
const argon2 = require("argon2");

require('dotenv').config();
router.use(express.urlencoded({ extended: true }));
router.use(express.json());


router.get('/',async(req,res)=>{
    const email = req.query.email;
    const passwd = req.query.passwd;
    const values = [passwd,email];
    const hpasswd = await argon2.hash(passwd);
    const sql = "UPDATE userss SET passwd=? WHERE email= ?";
    const result = await db.query(sql,values);
    if (result) {
        req.flash("success", "Password updated succesfully")
        res.redirect('/login');
    }else{
        res.send("Error updating password");
        req.flash("error", "error updating the password")
    }



});

module.exports = router;