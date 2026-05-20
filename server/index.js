require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const Transaction = require("./models/Transaction");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Razorpay Instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Connection Error:", err));

// Socket.io Connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  socket.on("disconnect", () => console.log("Client disconnected"));
});

// --- API Routes ---

// 1. Create Order
app.post("/api/payment/order", async (req, res) => {
  try {
    const { amount, userId, movieTitle, seats, showtimeId } = req.body;
    
    const options = {
      amount: amount * 100, // Amount in paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    // Save initial transaction to DB
    const transaction = new Transaction({
      userId,
      orderId: order.id,
      amount,
      movieTitle,
      seats,
      showtimeId,
      receipt: options.receipt,
    });
    await transaction.save();

    res.json(order);
  } catch (error) {
    console.error("Order Creation Error:", error);
    res.status(500).json({ message: "Order creation failed" });
  }
});

// 2. Verify Payment
app.post("/api/payment/verify", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      // Payment successful
      await Transaction.findOneAndUpdate(
        { orderId: razorpay_order_id },
        { status: "success", paymentId: razorpay_payment_id }
      );

      // Emit real-time update
      io.emit("paymentStatus", { 
        orderId: razorpay_order_id, 
        status: "success", 
        paymentId: razorpay_payment_id 
      });

      res.json({ status: "ok" });
    } else {
      await Transaction.findOneAndUpdate(
        { orderId: razorpay_order_id },
        { status: "failed" }
      );
      
      io.emit("paymentStatus", { 
        orderId: razorpay_order_id, 
        status: "failed" 
      });

      res.status(400).json({ status: "failed" });
    }
  } catch (error) {
    console.error("Verification Error:", error);
    res.status(500).json({ message: "Verification failed" });
  }
});

// 3. Get Transactions (Admin/User)
app.get("/api/transactions", async (req, res) => {
  try {
    const { userId, isAdmin } = req.query;
    let query = {};
    if (!isAdmin && userId) query.userId = userId;
    
    const transactions = await Transaction.find(query).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
