const express = require('express');
const router = express.Router();
const db = require('../config/conn');
const { redirect } = require('express/lib/response');
require('dotenv').config();
router.use(express.urlencoded({ extended: true }));
router.use(express.json());

router.get('/',async(req,res)=>{
    const email = req.query.email;
    const code = req.query.code;
    const values = [email,1,code];
    const check = "SELECT * FROM users WHERE email = ?";
    const result = await db.query(check,[email]);
    if (result!==0) {
        res.send("Email already registered");
    }else{
        try {
        const sql = "UPDATE users SET email=?, verified=? WHERE code =?";
        await db.query(sql,values);
        res.json({ success: true, message:"verification complete"});
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: "verification failed" });
        res.redirect(302, "/");
    }

    }

});

module.exports = router;