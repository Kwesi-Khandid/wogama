const express = require("express");
const router = express.Router();
const path = require('path');
const db = require("../config/conn");
const { urlencoded } = require("body-parser");

router.use(urlencoded({extended:true}));
router.use(express.json());

router.get('/', async function (req, res) {

    const sql = "SELECT * FROM item ORDER BY dates";
    const [rows] = await db.query(sql);
    res.render("all",{items:rows});

});

module.exports = router;