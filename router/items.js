const express = require('express');
const router = express.Router();
const db = require("../config/conn");
const { check, validationResult } = require('express-validator');
const fs = require("fs");
require("dotenv").config();
const { error } = require('console');
const fileupload = require('express-fileupload');
const path = require("path");

router.use(express.urlencoded({ extended: true }));
router.use(express.json());
router.use(fileupload());


router.get('/', (req,res)=>{
    res.render("items")
})


router.post('/', async (req, res) =>{

    if (!req.files || !req.files.picture) {
        return res.status(400).send('No file uploaded or file type not supported');
    }

    const filename = req.files.picture;
    const title = req.body.title;
    const price = req.body.price;
    const details = req.body.details
    const uniquefilename = `${Date.now()}-${filename.name}`
    const filepath = path.join(__dirname, "../uploads", uniquefilename);

    const values =[title,price,uniquefilename,filepath,details];

    // Ensure "uploads" directory exists
    if (!fs.existsSync(path.join(__dirname, "uploads"))) {
        fs.mkdirSync(path.join(__dirname, "uploads"));
    }

    filename.mv(filepath, err => {
        if (err) {
            return res.status(500).send(err);
        }
    });

    try {
        const sql = "INSERT INTO item (title,price,filename,filepath,details) VALUES (?,?,?,?,?)";
        const result = await db.query(sql,values);

        if (result) {
            res.json({ success: true, message: "Upload success", result });
        }

    } catch (error) {
        console.error("Failed to save image", error);
        res.status(500).json({ success: false, error: 'Failed to upload image' });
    }
});


module.exports=router;

