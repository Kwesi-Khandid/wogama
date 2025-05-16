const express = require("express");
const session = require("express-session");
const router = express.Router();
const path = require('path');
const db = require("../config/conn");
const { urlencoded } = require("body-parser");
router.use(urlencoded({extended:true}));
router.use(express.json());



router.get('/', async function (req, res) {
    const sql = "SELECT * FROM item ORDER BY dates";
    const [rows] = await db.query(sql);

    const sql2 = "SELECT * FROM blogs ORDER BY updated";
    const [result] = await db.query(sql2);

    const sql3 = " SELECT * FROM blogs WHERE updated >= now() - INTERVAL 6 DAY";
    const [result2] = await db.query(sql3);
    if(result2.length===0){
        const latest = 0;
    }else{
        const latest = result2.length; 
    }

    if(!req.session.cart || req.session.cart.length===0){
        const payable = 0;
        const carttotal = 0;
    }else{
   const payable = req.session.payable;
   const carttotal = req.session.carttotal;
    }
    res.render("index",{items:rows, payable:req.session.payable,carttotal:req.session.carttotal, blogs: result,latest:result2.length});

});



module.exports = router;