const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const verifyToken = require("../middleware/auth");

const router = express.Router();
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

router.get("/", verifyToken, async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json({ count: products.length, products });
  } catch (err) {
    res.status(500).json({ error: "Internal server error." });
  }
});

router.get("/:id", verifyToken, async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ error: "Invalid product ID." });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found." });
    res.status(200).json({ product });
  } catch (err) {
    res.status(500).json({ error: "Internal server error." });
  }
});

router.post("/", verifyToken, async (req, res) => {
  try {
    const { name, description, price, category, inStock, imageUrl } = req.body;
    if (!name || name.trim() === "")
      return res.status(400).json({ error: "Product name is required." });
    if (price === undefined || typeof price !== "number" || price < 0)
      return res.status(400).json({ error: "Price must be a positive number." });

    const product = await Product.create({
      name: name.trim(), description, price, category,
      inStock: inStock !== undefined ? inStock : true, imageUrl,
    });
    res.status(201).json({ message: "Product created successfully.", product });
  } catch (err) {
    res.status(500).json({ error: "Internal server error." });
  }
});

router.patch("/:id", verifyToken, async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ error: "Invalid product ID." });

    const { name, description, price, category, inStock, imageUrl } = req.body;
    if (price !== undefined && (typeof price !== "number" || price < 0))
      return res.status(400).json({ error: "Price must be a positive number." });

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = price;
    if (category !== undefined) updates.category = category;
    if (inStock !== undefined) updates.inStock = inStock;
    if (imageUrl !== undefined) updates.imageUrl = imageUrl;

    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!product) return res.status(404).json({ error: "Product not found." });
    res.status(200).json({ message: "Product updated successfully.", product });
  } catch (err) {
    res.status(500).json({ error: "Internal server error." });
  }
});

router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (!isValidId(req.params.id))
      return res.status(400).json({ error: "Invalid product ID." });
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found." });
    res.status(200).json({ message: "Product deleted successfully.", product });
  } catch (err) {
    res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = router;