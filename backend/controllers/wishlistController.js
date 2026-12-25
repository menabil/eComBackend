const Wishlist = require("../models/wishlistSchema");
const Product = require("../models/productSchema");

// Add to Wishlist
let addToWishlist = async (req, res) => {
  let owner = req.body?.owner || req.user?._id;
  let { productId } = req.body;

  if (!owner || !productId) {
    return res.status(400).json({
      success: false,
      message: "Owner and productId are required",
    });
  }

  let product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  let existing = await Wishlist.findOne({ owner, product: productId });
  if (existing) {
    return res.status(400).json({
      success: false,
      message: "Product already in wishlist",
    });
  }

  let item = new Wishlist({
    owner,
    product: productId,
  });

  await item.save();

  return res.status(201).json({
    success: true,
    message: "Added to wishlist",
    data: item,
  });
};

// Get Wishlist
let getWishlist = async (req, res) => {
  let owner = req.query?.owner || req.body?.owner || req.user?._id;

  let items = await Wishlist.find({ owner }).populate("product");

  return res.status(200).json({
    success: true,
    message: "All wishlist items",
    count: items.length,
    data: items,
  });
};

// Remove from Wishlist
let removeFromWishlist = async (req, res) => {
  let owner = req.body?.owner || req.user?._id;
  let { productId } = req.params;

  let deleted = await Wishlist.findOneAndDelete({ owner, product: productId });
  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: "Wishlist item not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Removed from wishlist",
  });
};

module.exports = { addToWishlist, getWishlist, removeFromWishlist };
