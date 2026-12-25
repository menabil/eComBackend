let Cat = require("../models/categorySchema");
let SubCat = require("../models/subCategorySchema");
const promiseOwnerCategory = require("../utils/ownerWiseCategory");

// Create Category
let createCategory = async (req, res) => {
  let { name, owner } = req.body;

  let existingName = await Cat.findOne({ name: name.toLowerCase() });

  if (existingName) {
    return res.status(400).json({
      success: false,
      message: "Category already exists",
    });
  }

  let cat = await new Cat({
    name: name.toLowerCase(),
    owner: owner,
  }).save();

  return res.status(201).json({
    success: true,
    message: "Category created",
  });
};

// Get all category
let getAllCategory = async (req, res) => {
  let cat = await Cat.find({}).populate("owner");
  // let cat = await Cat.find({}).populate({
  //   path: "owner",
  //   select: "-password",
  // });

  return res.status(200).json({
    success: true,
    message: "All category",
    data: cat,
  });
};

// Create sub category
let createSubCategory = async (req, res) => {
  let { name, parentCategory } = req.body;

  let existingName = await SubCat.findOne({ name: name.toLowerCase() });

  if (existingName) {
    return res.status(400).json({
      success: false,
      message: "Sub category already exists",
    });
  }

  let subCat = await new SubCat({
    name: name.toLowerCase(),
    parentCategory: parentCategory,
  }).save();

  let catUpdate = await Cat.findByIdAndUpdate(
    { _id: parentCategory },
    { $push: { subCategory: subCat._id } },
  );

  return res.status(201).json({
    success: true,
    message: "Sub category created",
  });
};

// Get all sub category
let getAllSubCategory = async (req, res) => {
  let subCategories = await SubCat.find({}).populate("parentCategory");

  return res.status(200).json({
    success: true,
    message: "All sub category",
    data: subCategories,
  });
};

// Get all category wise sub category
let getAllCategoryWiseSubCategory = async (req, res) => {
  let { id } = req.params;
  let subCategories = await SubCat.find({ parentCategory: id });

  return res.status(200).json({
    success: true,
    message: "All category wise sub category",
    data: subCategories,
  });
};

// Get all owner wise sub category
const getAllOwnerWiseSubCategory = async (req, res) => {
  let { id } = req.params;

  const data = await promiseOwnerCategory(id);

  return res.status(200).json({
    success: true,
    message: "Owner wise category fetched",
    data: data,
  });
};

module.exports = {
  createCategory,
  getAllCategory,
  createSubCategory,
  getAllSubCategory,
  getAllCategoryWiseSubCategory,
  getAllOwnerWiseSubCategory,
};
