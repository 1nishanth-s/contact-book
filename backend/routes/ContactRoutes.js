const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Contact = require("../models/contact");

// Validate MongoDB ObjectId format
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// CREATE a new contact
router.post("/", async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: "Name and phone are required" });
    }

    const savedContact = await Contact.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email ? email.trim() : "",
      address: address ? address.trim() : "",
    });

    res.status(201).json(savedContact);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create contact",
      error: error.message,
    });
  }
});

// READ all contacts
router.get("/", async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch contacts",
      error: error.message,
    });
  }
});

// READ single contact by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(404).json({ message: "Contact not found" });
    }

    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(404).json({ message: "Contact not found" });
    }

    res.json(contact);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch contact",
      error: error.message,
    });
  }
});

// UPDATE contact by ID
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, email, address } = req.body;

    if (!isValidObjectId(id)) {
      return res.status(404).json({ message: "Contact not found" });
    }

    if (!name || !phone) {
      return res.status(400).json({ message: "Name and phone are required" });
    }

    const updatedContact = await Contact.findByIdAndUpdate(
      id,
      {
        name: name.trim(),
        phone: phone.trim(),
        email: email ? email.trim() : "",
        address: address ? address.trim() : "",
      },
      { returnDocument: "after", runValidators: true }
    );

    if (!updatedContact) {
      return res.status(404).json({ message: "Contact not found" });
    }

    res.json(updatedContact);
  } catch (error) {
    res.status(500).json({
      message: "Failed to update contact",
      error: error.message,
    });
  }
});

// DELETE contact by ID
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(404).json({ message: "Contact not found" });
    }

    const deletedContact = await Contact.findByIdAndDelete(id);

    if (!deletedContact) {
      return res.status(404).json({ message: "Contact not found" });
    }

    res.json({ message: "Contact deleted successfully" });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete contact",
      error: error.message,
    });
  }
});

module.exports = router;
