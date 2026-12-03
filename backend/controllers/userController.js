const jwt = require("jsonwebtoken");
const User = require("../models/userSchema");
let Cat = require("../models/categorySchema");

let userController = async (req, res) => {};

// update profile by user
const updateprofileController = async (req, res) => {
  try {
    let userId;
    if (req.user && req.user._id) {
      userId = req.user._id;
    } else if (req.headers.authorization) {
      let token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET_ACCESS || process.env.JWT_VERIFY_SECRET,
      );
      userId = decoded._id;
    } else {
      return res.status(401).json({
        success: false,
        message: "token is missing",
      });
    }

    let updatedUser = await User.findByIdAndUpdate(userId, req.body, {
      new: true,
    });

    return res.status(200).json({
      success: true,
      message: "profile updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "server error",
    });
  }
};

module.exports = { userController, updateprofileController };
