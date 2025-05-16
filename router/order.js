const express = require("express");
const session = require("express-session");
const router = express.Router();
const db = require("../config/conn");

const { urlencoded } = require("body-parser");

router.use(express.urlencoded({ extended: true }));
router.use(express.json());


router.post('/', async(req, res) => {
  const orderItems = req.body;
  const email = req.session.email;

  try {
    
    for (const item of orderItems) {
      const itemValue = [
        item.orderid,      // Fix: was item.orderitem
        item.title,
        item.itemid,
        item.price,
        item.quantity,           // Use email from session, not item.email
        item.filename,
        item.itemtotal,
        email,  
      ];
      const sql = "INSERT INTO orders (orderid,itemname,itemid,price,quantity,filename,total,email) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

      await db.query(sql, itemValue);
      
    }
    
  } catch (error) {
    console.log(error);
    //res.status(500).json({ success: false, message: "Failed to place order", error: error.message });
  }
    req.session.cart= [];
    req.session.payable=0;
    req.session.carttotal=0;
    res.redirect('/all');
});

module.exports = router;
