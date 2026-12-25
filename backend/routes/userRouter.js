const express = require("express");
const { userController } = require("../controllers/userController");
const { getSingleProduct } = require("../controllers/productController");
const {
  createCart,
  increDecre,
  getCart,
} = require("../controllers/cartController");
const {
  paymentController,
  paymentVerify,
  reOrder,
  retryPayment,
} = require("../controllers/paymentController");
const {
  ratingController,
  deleteReviewImages,
} = require("../controllers/ratingController");
const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
} = require("../controllers/wishlistController");
const upload = require("../utils/imageStorage");
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: User
 *   description: user panel routes
 */

/**
 * @swagger
 * /api/v1/user/all/user:
 *   get:
 *     summary: user endpoint
 *     tags: [User]
 *     responses:
 *       200:
 *         description: success
 */
router.get("/all/user", userController);

/**
 * @swagger
 * /api/v1/user/single/product/{slug}:
 *   get:
 *     summary: get single product by slug
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: success
 */
router.get("/single/product/:slug", getSingleProduct);

/**
 * @swagger
 * /api/v1/user/create/cart:
 *   post:
 *     summary: add product to cart
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               productId:
 *                 type: string
 *               quantity:
 *                 type: number
 *               owner:
 *                 type: string
 *     responses:
 *       201:
 *         description: cart added
 */
router.post("/create/cart", createCart);

/**
 * @swagger
 * /api/v1/user/cart/incredecre:
 *   post:
 *     summary: increment or decrement cart quantity
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cartId:
 *                 type: string
 *               quantity:
 *                 type: number
 *               owner:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [plus, minus]
 *     responses:
 *       200:
 *         description: cart updated
 */
router.post("/cart/incredecre", increDecre);

/**
 * @swagger
 * /api/v1/user/get/cart:
 *   get:
 *     summary: get user cart
 *     tags: [User]
 *     responses:
 *       200:
 *         description: success
 */
router.get("/get/cart", getCart);

/**
 * @swagger
 * /api/v1/user/payment:
 *   post:
 *     summary: initialize payment with aamarPay
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               owner:
 *                 type: string
 *               coupon:
 *                 type: string
 *               desc:
 *                 type: string
 *               cus_name:
 *                 type: string
 *               cus_email:
 *                 type: string
 *               cus_add1:
 *                 type: string
 *               cus_add2:
 *                 type: string
 *               cus_city:
 *                 type: string
 *               cus_state:
 *                 type: string
 *               cus_postcode:
 *                 type: string
 *               cus_phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: payment initialized
 */
router.post("/payment", paymentController);

/**
 * @swagger
 * /api/v1/user/reorder:
 *   post:
 *     summary: reorder items from a previous order
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               orderId:
 *                 type: string
 *     responses:
 *       200:
 *         description: items added to cart
 */
router.post("/reorder", reOrder);

/**
 * @swagger
 * /api/v1/user/payment/verify/{id}/{owner}:
 *   get:
 *     summary: verify payment transaction status
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: owner
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: payment verified
 */
router.get("/payment/verify/:id/:owner", paymentVerify);

/**
 * @swagger
 * /api/v1/user/rating:
 *   post:
 *     summary: submit a product review and rating
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               user:
 *                 type: string
 *               productId:
 *                 type: string
 *               rating:
 *                 type: number
 *               comment:
 *                 type: string
 *               photo:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: review submitted
 */
router.post("/rating", upload.array("photo"), ratingController);

/**
 * @swagger
 * /api/v1/user/rating/{id}/images:
 *   delete:
 *     summary: delete multiple images from a review
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               user:
 *                 type: string
 *               deleteImages:
 *                 type: array
 *                 items:
 *                   type: number
 *     responses:
 *       200:
 *         description: review images deleted
 */
router.delete("/rating/:id/images", deleteReviewImages);

/**
 * @swagger
 * /api/v1/user/payment/retry/{orderId}:
 *   post:
 *     summary: retry payment for a failed order
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               owner:
 *                 type: string
 *               cus_name:
 *                 type: string
 *               cus_email:
 *                 type: string
 *               cus_add1:
 *                 type: string
 *               cus_add2:
 *                 type: string
 *               cus_city:
 *                 type: string
 *               cus_state:
 *                 type: string
 *               cus_postcode:
 *                 type: string
 *               cus_phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: payment retry initialized
 */
router.post("/payment/retry/:orderId", retryPayment);

/**
 * @swagger
 * /api/v1/user/wishlist:
 *   post:
 *     summary: add product to wishlist
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               owner:
 *                 type: string
 *               productId:
 *                 type: string
 *     responses:
 *       201:
 *         description: added to wishlist
 */
router.post("/wishlist", addToWishlist);

/**
 * @swagger
 * /api/v1/user/wishlist:
 *   get:
 *     summary: get user wishlist
 *     tags: [User]
 *     parameters:
 *       - in: query
 *         name: owner
 *         required: false
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: success
 */
router.get("/wishlist", getWishlist);

/**
 * @swagger
 * /api/v1/user/wishlist/{productId}:
 *   delete:
 *     summary: remove product from wishlist
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               owner:
 *                 type: string
 *     responses:
 *       200:
 *         description: removed from wishlist
 */
router.delete("/wishlist/:productId", removeFromWishlist);

module.exports = router;
