const express = require("express");
const router = express.Router();
const db = require("../config/conn");
router.use(express.json());
router.use(express.urlencoded({extended:true}));

router.get('/:id', async(req,res)=>{
    const id = req.params.id;
    const sql = "SELECT * FROM blogs WHERE id = ?";
    const[rows] = await db.query(sql,[id]);
    res.render("blog", {blogs:rows});
});


module.exports= router