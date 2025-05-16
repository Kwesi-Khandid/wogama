const express = require("express");
const router = express.Router();
const db = require("../config/conn");
const { urlencoded } = require("body-parser");
const { array } = require("three/tsl");
const { ArrayCamera } = require("three/webgpu");
router.use(urlencoded({extended:true}));
router.use(express.json());

function isAuthenticated(req, res, next) {
    if (req.session && req.session.loggedin) {
      return next();
    }
    return res.redirect('/login'); 
  }

router.get('/clear', isAuthenticated, (req,res)=>{
    req.session.cart = [];
    res.redirect("/");
})

router.get('/', isAuthenticated, (req, res) => {
    if (!req.session.cart || req.session.cart.length === 0) {
        return res.redirect('/'); // exit here if cart is empty
    }
    res.render('cart', { sessionitems: req.session.cart , payable : req.session.payable}); // only runs if cart is not empty
});


router.post('/', isAuthenticated, async (req, res) => {
    const orderid = Math.floor(Math.random() * 999) + 1000;
    const postdata = req.body;
    const itemtotal = parseInt(postdata.quantity) * parseFloat(postdata.price);

    if (!req.session.cart) {
        req.session.cart = [];
        req.session.payable = 0;
        req.session.carttotal = 0;
    }

    const existingitemIndex = req.session.cart.findIndex(cartitems => cartitems.itemid === postdata.itemid);

    if (existingitemIndex !== -1) {
        req.session.cart[existingitemIndex].quantity = parseInt(req.session.cart[existingitemIndex].quantity) + parseInt(postdata.quantity);
        req.session.cart[existingitemIndex].total += itemtotal;
    } else {
        req.session.cart.push({
            orderid:  orderid,
            filename: postdata.filename,
            itemid:   postdata.itemid,
            title:    postdata.title,
            price:    postdata.price,
            quantity: postdata.quantity,
            total:    itemtotal,
            email:    req.session.email
        });
    }

    req.session.payable = 0;
    for (const cartitems of req.session.cart) {
        req.session.payable += cartitems.total;
    }

    req.session.carttotal = req.session.cart.length;

    res.render('cart', { sessionitems: req.session.cart ,payable : req.session.payable});
});



router.delete('/:itemid', async (req, res) => {
    const delItemId = req.params.itemid;
    if (req.session.cart) {
        req.session.cart = req.session.cart.filter(cartitems => String(cartitems.itemid) !== delItemId);
        req.session.carttotal = req.session.cart.length; 
        req.session.payable = 0;
        for (const cartitems of req.session.cart) {
            req.session.payable += cartitems.total;
        }
        res.status(200).json({ message: 'Item removed from cart', cart: req.session.cart }); // Send a success response
    } else {
        res.status(400).json({ message: 'Cart not found' });
    }
});




module.exports = router;



