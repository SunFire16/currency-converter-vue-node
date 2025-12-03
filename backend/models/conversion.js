import mongoose from "mongoose";

const conversionSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  fromCurrency: { type: String, required: true },
  toCurrency: { type: String, required: true },
  rate: { type: Number, required: true },
  result: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Conversion = mongoose.model("Conversion", conversionSchema);
