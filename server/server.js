
import express from "express";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

// Load environment variables
dotenv.config({
  path: fileURLToPath(new URL("./.env", import.meta.url))
});

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is missing in server/.env");
}

const port = Number(process.env.PORT || 5000);
const client = new MongoClient(mongoUri);

const app = express();

let database;
let orders;

// Middleware
app.use(express.json({ limit: "16kb" }));

// Check MongoDB connection
app.get("/api/health", async (req, res) => {
  try {
    if (!database) {
      return res.status(503).json({
        status: "error",
        database: "not connected"
      });
    }

    await database.command({ ping: 1 });

    res.json({
      status: "ok",
      database: "connected"
    });

  } catch (error) {
    console.error("Health check failed:", error.message);

    res.status(503).json({
      error: "MongoDB is unavailable"
    });
  }
});

// Save customer order
app.post("/api/orders", async (req, res) => {
  try {
    const { customer, product, quantity } = req.body ?? {};

    // Validate customer
    const validCustomer =
      customer &&
      ["name", "email", "address", "phone"].every(
        (field) =>
          typeof customer[field] === "string" &&
          customer[field].trim().length > 0
      );

    // Validate product
    const validProduct =
      product &&
      ["id", "title", "image"].every(
        (field) =>
          typeof product[field] === "string" &&
          product[field].trim().length > 0
      ) &&
      product.price !== undefined &&
      product.price !== null &&
      String(product.price).trim() !== "" &&
      Number.isFinite(Number(product.price)) &&
      Number(product.price) >= 0;

    // Validate quantity
    const validQuantity =
      Number.isSafeInteger(quantity) && quantity >= 1;

    // Return validation error
    if (!validCustomer || !validProduct || !validQuantity) {
      return res.status(400).json({
        error: "Valid customer, product, and quantity are required.",
        details: {
          validCustomer: Boolean(validCustomer),
          validProduct: Boolean(validProduct),
          validQuantity: Boolean(validQuantity)
        }
      });
    }

    // Prepare order
    const price = Number(product.price);

    const order = {
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim(),
        address: customer.address.trim(),
        phone: customer.phone.trim()
      },

      product: {
        id: product.id.trim(),
        title: product.title.trim(),
        image: product.image.trim(),
        price: price
      },

      quantity: quantity,

      totalAmount: price * quantity,

      status: "Pending",

      createdAt: new Date()
    };

    // Save order to MongoDB
    const result = await orders.insertOne(order);

    res.status(201).json({
      success: true,
      message: "Order saved successfully!",
      order: {
        ...order,
        id: result.insertedId.toString()
      }
    });

  } catch (error) {
    console.error("Failed to save order:", error);

    res.status(500).json({
      error: "Could not save your order. Please try again."
    });
  }
});

// Start backend
async function startServer() {
  try {
    await client.connect();

    database = process.env.MONGODB_DB
      ? client.db(process.env.MONGODB_DB)
      : client.db();

    await database.command({ ping: 1 });

    orders = database.collection("orders");

    app.listen(port, () => {
      console.log("--------------------------------");
      console.log(`API running on port ${port}`);
      console.log("MongoDB connected successfully");
      console.log(`Database: ${database.databaseName}`);
      console.log("Collection: orders");
      console.log("--------------------------------");
    });

  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
}

startServer();
