const fs = require("fs");
const ExcelJS = require("exceljs");
const Product = require("../models/productSchema");
const { readSheet } = require("read-excel-file/node");

// Create Product
const createProduct = async (req, res) => {
  let {
    title,
    description,
    shortDescription,
    price,
    discountType,
    discountPrice,
    category,
    subCategory,
    isMain,
    owner,
    stock,
  } = req.body;

  if (!title || !price) {
    return res.status(400).json({
      success: false,
      message: "Please fill all required fields",
    });
  }

  if (discountType && discountPrice !== undefined) {
    if (discountType === "percent") {
      let afterDiscount = (Number(price) * Number(discountPrice)) / 100;
      if (afterDiscount >= Number(price)) {
        return res.status(400).json({
          success: false,
          message: "Invalid discount",
        });
      }
    } else if (discountType === "fixed") {
      if (Number(discountPrice) >= Number(price)) {
        return res.status(400).json({
          success: false,
          message: "Invalid discount",
        });
      }
    }
  }

  let images = [];

  req.files?.map((item, index) => {
    images.push({
      url: item.path,
      isMain: index == isMain ? true : false,
    });
  });

  let slug = title.toLowerCase().split(" ").join("-");

  let existingProductSlug = await Product.findOne({ slug });
  if (existingProductSlug) {
    return res.status(400).json({
      success: false,
      message: "This product already exist",
    });
  }

  let sku = `eco-${Date.now()}`;

  let existingSku = await Product.findOne({ sku });
  if (existingSku) {
    return res.status(400).json({
      success: false,
      message: "This product already exist",
    });
  }

  let product = await new Product({
    title,
    description,
    shortDescription,
    price,
    discountType,
    discountPrice,
    category,
    subCategory,
    slug,
    sku,
    images,
    owner,
    stock,
  }).save();

  return res.status(201).json({
    success: true,
    message: "Product Created",
    product: product,
  });
};

// All Products
const allProducts = async (req, res) => {
  let allProducts = await Product.find({}).populate([
    "category",
    "subCategory",
    "owner",
  ]);

  return res.status(200).json({
    success: true,
    message: "All products",
    count: allProducts.length,
    product: allProducts,
  });
};

// Single Product
const getSingleProduct = async (req, res) => {
  let { slug } = req.params;

  let product = await Product.findOne({ slug }).populate([
    "category",
    "subCategory",
    "owner",
  ]);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Single product",
    product: product,
  });
};

// Delete Product
const deleteProduct = async (req, res) => {
  const { id } = req.params;

  const deletedProduct = await Product.findByIdAndDelete(id);

  if (!deletedProduct) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Product deleted",
    data: deletedProduct,
  });
};

// Category wise product
const categoryWiseProduct = async (req, res) => {
  const { id } = req.params;

  let products = await Product.find({ category: id });

  return res.status(200).json({
    success: true,
    message: "Category wise product",
    count: products.length,
    product: products,
  });
};

// Sub category wise products
const subCategoryWiseProduct = async (req, res) => {
  const { id } = req.params;

  let products = await Product.find({ subCategory: id });

  return res.status(200).json({
    success: true,
    message: "Subcategory wise product",
    count: products.length,
    product: products,
  });
};

// Owner wise products
const ownerWiseProduct = async (req, res) => {
  const { id } = req.params;

  let products = await Product.find({ owner: id });

  return res.status(200).json({
    success: true,
    message: "Owner wise product",
    count: products.length,
    product: products,
  });
};

// Bulk product upload
const schema = {
  title: {
    column: "title",
    type: String,
  },
  description: {
    column: "description",
    type: String,
  },
  shortDescription: {
    column: "shortDescription",
    type: String,
  },
  price: {
    column: "price",
    type: Number,
  },
  images: {
    column: "images.url",
    type: String,
  },
  discountType: {
    column: "discountType",
    type: String,
  },
  discountPrice: {
    column: "discountPrice",
    type: Number,
  },
  stock: {
    column: "stock",
    type: Number,
  },
  status: {
    column: "status",
    type: String,
  },
  sku: {
    column: "sku",
    type: String,
  },
  slug: {
    column: "slug",
    type: String,
  },
};

let bulkProductUpload = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload a file",
    });
  }

  const { objects, errors } = await readSheet(req.file.path, { schema });

  if (errors?.length) {
    return res.status(400).json({
      success: false,
      message: "Please upload valid information",
      errors: errors,
    });
  }
  const products = objects.map((item) => {
    return {
      ...item,
      slug: item.slug
        ? item.slug
        : item.title.toLowerCase().split(" ").join("-"),
      sku: item.sku
        ? item.sku
        : `eco-${item.title.substring(0, 4)}-${Date.now()}`,
      images: [
        {
          url: item.images,
          isMain: false,
        },
      ],
    };
  });

  await Product.insertMany(products);

  return res.status(201).json({
    success: true,
    message: "All product upload successfully",
  });
};

// Update product controller
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const exProduct = await Product.findOne({ _id: id });

  if (!exProduct) {
    return res.status(404).json({
      success: false,
      message: "Product not found",
    });
  }

  if (req.body.sku || req.body.slug) {
    return res.status(400).json({
      success: false,
      message: "SKU or Slug are not update",
    });
  }

  const images = [...exProduct.images];

  if (req.files) {
    req.files.map((item) => {
      images.push({
        url: item.path,
        isMain: false,
      });
    });
  }

  exProduct.images = images;

  await Product.findByIdAndUpdate(id, req.body, { new: true });
  let indicesToDelete = [];
  if (Array.isArray(req.body.deleteImages)) {
    indicesToDelete = req.body.deleteImages.map(Number);
  } else if (req.body.deleteImage !== undefined) {
    indicesToDelete = [Number(req.body.deleteImage)];
  }

  if (indicesToDelete.length > 0) {
    let sortedIndices = [...new Set(indicesToDelete)]
      .filter(
        (idx) => !Number.isNaN(idx) && idx >= 0 && idx < exProduct.images.length,
      )
      .sort((a, b) => b - a);

    let mainDeleted = false;
    for (let idx of sortedIndices) {
      let img = exProduct.images[idx];
      if (img?.isMain === true) {
        mainDeleted = true;
      }
      if (img?.url && fs.existsSync(img.url)) {
        fs.unlinkSync(img.url);
      }
      exProduct.images.splice(idx, 1);
    }

    if (mainDeleted && exProduct.images.length > 0) {
      exProduct.images[0].isMain = true;
    }
  }

  if (req.body.isMain) {
    exProduct.images.map((item) => {
      item.isMain = false;
    });
    exProduct.images[req.body.isMain].isMain = true;
  }

  await exProduct.save();

  res.status(200).json({
    success: true,
    message: "Product updated",
  });
};

// Export All Products as Excel
const exportProductsExcel = async (req, res) => {
  const products = await Product.find({}).populate([
    "category",
    "subCategory",
    "owner",
  ]);

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Products");

  worksheet.columns = [
    { header: "Title", key: "title", width: 25 },
    { header: "SKU", key: "sku", width: 20 },
    { header: "Slug", key: "slug", width: 25 },
    { header: "Price", key: "price", width: 12 },
    { header: "Discount Type", key: "discountType", width: 15 },
    { header: "Discount Price", key: "discountPrice", width: 15 },
    { header: "Stock", key: "stock", width: 10 },
    { header: "Status", key: "status", width: 12 },
    { header: "Category", key: "category", width: 20 },
    { header: "SubCategory", key: "subCategory", width: 20 },
    { header: "Owner", key: "owner", width: 25 },
  ];

  products.forEach((item) => {
    worksheet.addRow({
      title: item.title,
      sku: item.sku,
      slug: item.slug,
      price: item.price,
      discountType: item.discountType || "",
      discountPrice: item.discountPrice || 0,
      stock: item.stock || 0,
      status: item.status,
      category: item.category?.name || "",
      subCategory: item.subCategory?.name || "",
      owner: item.owner?.fullName || item.owner?.email || "",
    });
  });

  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
  res.setHeader("Content-Disposition", 'attachment; filename="products.xlsx"');

  await workbook.xlsx.write(res);
  res.end();
};

module.exports = {
  createProduct,
  allProducts,
  getSingleProduct,
  deleteProduct,
  categoryWiseProduct,
  subCategoryWiseProduct,
  ownerWiseProduct,
  bulkProductUpload,
  updateProduct,
  exportProductsExcel,
};
