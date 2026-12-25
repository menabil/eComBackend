const fs = require("fs");
const mongoose = require("mongoose");
const Order = require("../models/orderSchema");
const Rating = require("../models/review");

// Create Rating / Review
let ratingController = async (req, res) => {
  let { user, productId, rating, comment } = req.body;

  let arr = [];
  req.files?.map((item) => {
    arr.push({
      url: item.path,
    });
  });

  let existingOrder = await Order.findOne({
    owner: user,
    status: "PAID",
    "products.productId._id": new mongoose.Types.ObjectId(productId),
  });

  if (!existingOrder) {
    return res.status(400).json({
      success: false,
      message: "You are not eligible",
    });
  }

  let review = new Rating({
    user: user,
    product: productId,
    rating: rating,
    comment: comment,
    images: arr,
  });

  await review.save();

  return res.status(201).json({
    success: true,
    message: "Review submitted",
    data: review,
  });
};

// Delete Multiple Images from Review
let deleteReviewImages = async (req, res) => {
  let { id } = req.params;
  let owner = req.body?.user || req.user?._id;
  let { deleteImages } = req.body;

  let review = await Rating.findById(id);
  if (!review) {
    return res.status(404).json({
      success: false,
      message: "Review not found",
    });
  }

  if (owner && review.user.toString() !== owner.toString()) {
    return res.status(401).json({
      success: false,
      message: "You are not authorized",
    });
  }

  if (!Array.isArray(deleteImages) || !deleteImages.length) {
    return res.status(400).json({
      success: false,
      message: "deleteImages must be a non-empty array of indices",
    });
  }

  let sortedIndices = [...new Set(deleteImages.map(Number))]
    .filter((idx) => !Number.isNaN(idx) && idx >= 0 && idx < review.images.length)
    .sort((a, b) => b - a);

  for (let idx of sortedIndices) {
    let img = review.images[idx];
    if (img?.url && fs.existsSync(img.url)) {
      fs.unlinkSync(img.url);
    }
    review.images.splice(idx, 1);
  }

  await review.save();

  return res.status(200).json({
    success: true,
    message: "Review images deleted",
    data: review,
  });
};

module.exports = { ratingController, deleteReviewImages };
