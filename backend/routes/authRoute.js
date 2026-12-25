const express = require("express");
const {
  registrationController,
  loginController,
  verifyEmailController,
  forgotPassword,
  resetPassword,
  resendVerificationEmail,
} = require("../controllers/authController");
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: authentication routes
 */

/**
 * @swagger
 * /api/v1/auth/registration:
 *   post:
 *     summary: register a new user
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *               terms:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: registration complete
 */
router.post("/registration", registrationController);

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: login user
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: login complete
 */
router.post("/login", loginController);

/**
 * @swagger
 * /api/v1/auth/verify/{token}:
 *   post:
 *     summary: verify email token
 *     tags: [Auth]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: account verified
 */
router.post("/verify/:token", verifyEmailController);

/**
 * @swagger
 * /api/v1/auth/forgot-password:
 *   post:
 *     summary: request forget password email
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: email sent
 */
router.post("/forgot-password", forgotPassword);

/**
 * @swagger
 * /api/v1/auth/reset-password/{token}:
 *   post:
 *     summary: reset password
 *     tags: [Auth]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: token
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
 *               newPassword:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: password reset successful
 */
router.post("/reset-password/:token", resetPassword);

/**
 * @swagger
 * /api/v1/auth/resend/verify/{email}:
 *   post:
 *     summary: resend verification email
 *     tags: [Auth]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: verification email sent
 */
router.post("/resend/verify/:email", resendVerificationEmail);

module.exports = router;
