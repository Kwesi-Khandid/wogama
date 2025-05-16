const express = require("express");
const router = express.Router();
const db = require("../config/conn");
const session = require("express-session");
const { urlencoded } = require("body-parser");

router.use(express.urlencoded({extended:true}))
router.use(express.json());

router.get("/",async(req,res)=>{
    const email = req.session.email;
    const sql = "SELECT * FROM orders WHERE email = ?"
    const [rows] = await db.query(sql,[email]);
    res.render("userorders",{userorders:rows, sessionuser:req.session.email});

})


router.get("/:orderid", async(req,res)=>{
    const orderid = req.params.orderid;
    const sql = "DELETE FROM orders WHERE orderid=?";
    await db.query(sql,[orderid]);
    res.redirect("/userorders");
})














module.exports = router;