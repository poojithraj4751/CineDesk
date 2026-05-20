const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  orderId: { type: String, required: true, unique: true },
  paymentId: { type: String },
  amount: { type: Number, required: true },
  currency: { type: String, default: "INR" },
  status: { type: String, enum: ["created", "success", "failed"], default: "created" },
  movieTitle: { type: String },
  seats: { type: Array },
  showtimeId: { type: String },
  bookedAt: { type: Date, default: Date.now },
  receipt: { type: String },
}, { timestamps: true });

module.exports = mongoose.model("Transaction", TransactionSchema);
