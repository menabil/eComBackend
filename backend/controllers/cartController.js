const Product = require("../models/productSchema");
const Cart = require("../models/cartSchema");

// Create Cart
let createCart = async (req, res) => {
  let { productId, quantity = 1, owner } = req.body;

  if (!owner || !productId) {
    return res.status(400).json({
      success: false,
      message: "Invalid data",
    });
  }

  let existingProduct = await Product.findOne({ _id: productId });
  if (!existingProduct) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  let existingCart = await Cart.findOne({ productId: productId, owner: owner });
  if (existingCart) {
    let total = existingCart.quantity + Number(quantity);
    if (total > existingProduct.stock) {
      return res.status(400).json({
        success: false,
        message: "Out of stock",
      });
    }

    existingCart.quantity = total;
    await existingCart.save();

    return res.status(201).json({
      success: true,
      message: "Cart added",
    });
  }

  if (existingProduct.stock >= Number(quantity)) {
    let cart = new Cart({
      productId: productId,
      quantity: Number(quantity),
      owner: owner,
    });

    await cart.save();

    return res.status(201).json({
      success: true,
      message: "Cart added",
    });
  } else {
    return res.status(400).json({
      success: false,
      message: "Out of stock",
    });
  }
};

// Increment / Decrement Cart
let increDecre = async (req, res) => {
  let { cartId, quantity = 1, owner, type } = req.body;

  let existingCart = await Cart.findOne({ _id: cartId, owner: owner }).populate(
    "productId",
  );
  if (!existingCart) {
    return res.status(404).json({
      success: false,
      message: "Cart item not found",
    });
  }

  if (type === "plus") {
    let total = existingCart.quantity + Number(quantity);
    if (total > existingCart.productId.stock) {
      return res.status(400).json({
        success: false,
        message: "Out of stock",
      });
    } else {
      existingCart.quantity = total;
    }
  } else {
    if (existingCart.quantity > Number(quantity)) {
      existingCart.quantity = existingCart.quantity - Number(quantity);
    } else {
      return res.status(400).json({
        success: false,
        message: "Quantity value must be greater than 1",
      });
    }
  }

  await existingCart.save();

  return res.status(200).json({
    success: true,
    message: "Cart updated",
  });
};

// Get Cart
let getCart = async (req, res) => {
  let owner = req.body?.owner || req.user?._id;

  let carts = await Cart.find({ owner }).populate("productId");

  return res.status(200).json({
    success: true,
    message: "All cart",
    cart: carts,
  });
};

module.exports = { createCart, increDecre, getCart };
