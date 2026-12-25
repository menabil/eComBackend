const axios = require("axios");
const Cart = require("../models/cartSchema");
const Coupon = require("../models/couponSchema");
const Order = require("../models/orderSchema");
const Product = require("../models/productSchema");

// Create Payment
let paymentController = async (req, res) => {
  let {
    desc,
    cus_name,
    cus_email,
    cus_add1,
    cus_add2,
    cus_city,
    cus_state,
    cus_postcode,
    cus_phone,
    owner,
    coupon,
  } = req.body;

  let findCart = await Cart.find({ owner: owner }).populate("productId").lean();
  if (!findCart.length) {
    return res.status(400).json({
      success: false,
      message: "Cart is empty",
    });
  }

  let total = 0;

  findCart.map((item) => {
    let price = Number(item.productId.price) || 0;
    let discountPrice = Number(item.productId.discountPrice) || 0;

    if (item.productId.discountType === "percent") {
      let discountAmount = (price * discountPrice) / 100;
      total += (price - discountAmount) * item.quantity;
    } else {
      total += (price - discountPrice) * item.quantity;
    }
  });

  if (coupon) {
    let existingCoupon = await Coupon.findOne({ code: coupon });
    if (!existingCoupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    if (total < existingCoupon.minimumAmount) {
      return res.status(400).json({
        success: false,
        message: "Please add more amount",
      });
    }

    if (existingCoupon.couponType === "percent") {
      let afterDiscount = (total * existingCoupon.couponAmount) / 100;
      total = total - afterDiscount;
    } else {
      total = total - existingCoupon.couponAmount;
    }
  }

  const tran_id = `${Date.now()}`;

  try {
    const paymentData = {
      store_id: process.env.AAMARPAY_STORE_ID || "aamarpaytest",
      tran_id: tran_id,
      success_url:
        process.env.AAMARPAY_SUCCESS_URL ||
        "http://www.merchantdomain.com/successpage.html",
      fail_url:
        process.env.AAMARPAY_FAIL_URL ||
        "http://www.merchantdomain.com/failedpage.html",
      cancel_url:
        process.env.AAMARPAY_CANCEL_URL ||
        "http://www.merchantdomain.com/cancelpage.html",
      amount: total,
      currency: "BDT",
      signature_key:
        process.env.AAMARPAY_SIGNATURE_KEY ||
        "dbb74894e82415a2f7ff0ec3a97e4183",
      desc: desc,
      cus_name: cus_name,
      cus_email: cus_email,
      cus_add1: cus_add1,
      cus_add2: cus_add2,
      cus_city: cus_city,
      cus_state: cus_state,
      cus_postcode: cus_postcode,
      cus_country: "Bangladesh",
      cus_phone: cus_phone,
      type: "json",
    };

    const response = await axios.post(
      "https://sandbox.aamarpay.com/jsonpost.php",
      paymentData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    let order = new Order({
      tran_id: tran_id,
      owner: owner,
      amount: total,
      coupon: coupon,
      desc: desc,
      products: findCart,
      status: "PENDING",
    });

    await order.save();

    return res.status(200).json(response.data);
  } catch (error) {
    console.error("Payment Error:", error.response?.data || error.message);

    return res.status(500).json({
      success: false,
      message: "Payment initialization failed",
      error: error.response?.data || error.message,
    });
  }
};

// Verify Payment
let paymentVerify = async (req, res) => {
  let { id, owner } = req.params;
  let storeId = process.env.AAMARPAY_STORE_ID || "aamarpaytest";
  let signatureKey =
    process.env.AAMARPAY_SIGNATURE_KEY || "dbb74894e82415a2f7ff0ec3a97e4183";

  const response = await axios.get(
    `https://sandbox.aamarpay.com/api/v1/trxcheck/request.php?request_id=${id}&store_id=${storeId}&signature_key=${signatureKey}&type=json`,
    {
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  if (response.data.pay_status === "Successful") {
    await Order.findOneAndUpdate({ tran_id: id }, { status: "PAID" });
    await Cart.deleteMany({ owner: owner });
  } else if (response.data.pay_status === "Failed") {
    await Order.findOneAndUpdate({ tran_id: id }, { status: "FAILED" });
  }

  return res.status(200).json({
    success: true,
    message: "Payment status updated",
    pay_status: response.data.pay_status,
  });
};

// Reorder
let reOrder = async (req, res) => {
  let { orderId } = req.body;

  let orderData = await Order.findOne({ _id: orderId });
  if (!orderData) {
    return res.status(404).json({
      success: false,
      message: "Order not found",
    });
  }

  await Promise.all(
    orderData.products.map(async (item) => {
      let existingProduct = await Product.findOne({ _id: item.productId._id });
      if (existingProduct && existingProduct.stock >= item.quantity) {
        let existingCart = await Cart.findOne({
          productId: item.productId._id,
          owner: item.owner,
        });
        if (existingCart) {
          existingCart.quantity = existingCart.quantity + item.quantity;
          await existingCart.save();
        } else {
          let cartItem = new Cart({
            productId: item.productId._id,
            quantity: item.quantity,
            owner: item.owner,
          });
          await cartItem.save();
        }
      }
    }),
  );

  return res.status(200).json({
    success: true,
    message: "Order items added to cart",
  });
};

// Retry Failed Payment
let retryPayment = async (req, res) => {
  let { orderId } = req.params;
  let owner = req.body?.owner || req.user?._id;
  let {
    cus_name,
    cus_email,
    cus_add1,
    cus_add2,
    cus_city,
    cus_state,
    cus_postcode,
    cus_phone,
  } = req.body || {};

  let order = await Order.findById(orderId);
  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order not found",
    });
  }

  if (owner && order.owner.toString() !== owner.toString()) {
    return res.status(401).json({
      success: false,
      message: "You are not authorized to retry this order",
    });
  }

  if (order.status !== "FAILED") {
    return res.status(400).json({
      success: false,
      message: "Only FAILED orders can be retried",
    });
  }

  const tran_id = `${Date.now()}`;

  try {
    const paymentData = {
      store_id: process.env.AAMARPAY_STORE_ID || "aamarpaytest",
      tran_id: tran_id,
      success_url:
        process.env.AAMARPAY_SUCCESS_URL ||
        "http://www.merchantdomain.com/successpage.html",
      fail_url:
        process.env.AAMARPAY_FAIL_URL ||
        "http://www.merchantdomain.com/failedpage.html",
      cancel_url:
        process.env.AAMARPAY_CANCEL_URL ||
        "http://www.merchantdomain.com/cancelpage.html",
      amount: order.amount,
      currency: "BDT",
      signature_key:
        process.env.AAMARPAY_SIGNATURE_KEY ||
        "dbb74894e82415a2f7ff0ec3a97e4183",
      desc: order.desc || "Order payment retry",
      cus_name: cus_name || "Customer",
      cus_email: cus_email || req.user?.email || "customer@example.com",
      cus_add1: cus_add1 || "Dhaka",
      cus_add2: cus_add2 || "Dhaka",
      cus_city: cus_city || "Dhaka",
      cus_state: cus_state || "Dhaka",
      cus_postcode: cus_postcode || "1200",
      cus_country: "Bangladesh",
      cus_phone: cus_phone || "01700000000",
      type: "json",
    };

    const response = await axios.post(
      "https://sandbox.aamarpay.com/jsonpost.php",
      paymentData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    order.tran_id = tran_id;
    order.status = "PENDING";
    await order.save();

    return res.status(200).json(response.data);
  } catch (error) {
    console.error("Retry Payment Error:", error.response?.data || error.message);

    return res.status(500).json({
      success: false,
      message: "Payment retry failed",
      error: error.response?.data || error.message,
    });
  }
};

module.exports = { paymentController, paymentVerify, reOrder, retryPayment };
