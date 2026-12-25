const jwt = require("jsonwebtoken");

let adminMiddleware = async (req, res, next) => {
  try {
    let authorizationToken = req.headers.authorization;
    if (!authorizationToken) {
      return res.status(401).json({
        success: false,
        message: "You are not login",
      });
    }

    let token = authorizationToken.split(" ")[1];
    let decoded = jwt.verify(token, process.env.JWT_VERIFY_SECRET);

    if (decoded.role !== "admin") {
      return res.status(401).json({
        success: false,
        message: "You are not authorized",
      });
    } else {
      req.user = decoded;
      next();
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

let vendorMiddleware = async (req, res, next) => {
  try {
    let authorizationToken = req.headers.authorization;
    if (!authorizationToken) {
      return res.status(401).json({
        success: false,
        message: "You are not login",
      });
    }

    let token = authorizationToken.split(" ")[1];
    let decoded = jwt.verify(token, process.env.JWT_VERIFY_SECRET);

    if (!["vendor", "admin"].includes(decoded.role)) {
      return res.status(401).json({
        success: false,
        message: "You are not authorized",
      });
    } else {
      req.user = decoded;
      next();
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

let userMiddleware = async (req, res, next) => {
  try {
    let authorizationToken = req.headers.authorization;
    if (!authorizationToken) {
      return res.status(401).json({
        success: false,
        message: "You are not login",
      });
    }

    let token = authorizationToken.split(" ")[1];
    let decoded = jwt.verify(token, process.env.JWT_VERIFY_SECRET);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: "You are not login",
      });
    } else {
      req.user = decoded;
      next();
    }
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

module.exports = { adminMiddleware, vendorMiddleware, userMiddleware };
