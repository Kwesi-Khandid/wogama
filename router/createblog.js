const { urlencoded } = require("body-parser");
const express = require("express");
const router = express.Router();
const db = require("../config/conn");
const fs = require("fs");
const fileupload = require("express-fileupload");
const path = require("path");

router.use(urlencoded({extented:true}));
router.use(express.json());
router.use(fileupload());



router.get("/", (req,res)=>{
    res.render("createblog")
})

router.get("/:id", async(req,res)=>{
 const id = req.params.id;
 const sql = "UPDATE blogs SET reactions = reactions + 1 WHERE id = ?";
 await db.query(sql,[id]);
 res.redirect("/");
});

router.post('/', async(req,res)=>{

    const filename = req.files.picture;
    const title = req.body.title;
    const content = req.body.content;
    const author = req.body.author; 
    const uniquefilename = `${Date.now()}-${filename.name}`
    if(!fs.existsSync(path.join(__dirname,"uploads"))){
        fs.mkdirSync(path.join(__dirname,"uploads"));
    }

    const filepath = path.join(__dirname,"../uploads",uniquefilename);
    const values =[uniquefilename,filepath,title,content,author];
    try{
    const sql = "INSERT INTO blogs(filename,filepath,title,content,author) VALUES(?,?,?,?,?)"
    await db.query(sql,values);
    filename.mv(filepath);
    res.redirect('/createblog')
    }catch(error){
        console.log(error);
        res.status(500).json({success:false,message:"something went wrong"});
    }
    


})


module.exports = router;