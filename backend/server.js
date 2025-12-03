import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import axios from "axios";
import { Conversion } from "./models/Conversion.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Conectado a MongoDB"))
  .catch((err) => {
    console.error("❌ Error conectando a MongoDB:", err.message);
    process.exit(1);
  });

const EXCHANGE_API_BASE = "https://open.er-api.com/v6/latest";

app.get("/api/currencies", async (req, res) => {
  try {
    const base = req.query.base || "USD";
    const response = await axios.get(`${EXCHANGE_API_BASE}/${base}`);
    const data = response.data;

    if (data.result !== "success") {
      return res.status(500).json({ error: "Error obteniendo tipos de cambio" });
    }

    const currencies = Object.keys(data.rates);
    return res.json({
      base: data.base_code,
      currencies,
    });
  } catch (error) {
    console.error("Error /api/currencies:", error.message);
    return res
      .status(500)
      .json({ error: "No se pudieron obtener las monedas disponibles" });
  }
});

app.post("/api/convert", async (req, res) => {
  try {
    const { amount, fromCurrency, toCurrency } = req.body;

    if (!amount || !fromCurrency || !toCurrency) {
      return res.status(400).json({ error: "Datos incompletos" });
    }

    const response = await axios.get(`${EXCHANGE_API_BASE}/${fromCurrency}`);
    const data = response.data;

    if (data.result !== "success") {
      return res.status(500).json({ error: "Error en la API de tipos de cambio" });
    }

    const rates = data.rates;
    const rate = rates[toCurrency];

    if (!rate) {
      return res
        .status(400)
        .json({ error: `No hay tasa disponible para ${toCurrency}` });
    }

    const result = amount * rate;

    const conversion = await Conversion.create({
      amount,
      fromCurrency,
      toCurrency,
      rate,
      result,
    });

    return res.json({
      success: true,
      conversion: {
        id: conversion._id,
        amount,
        fromCurrency,
        toCurrency,
        rate,
        result,
        createdAt: conversion.createdAt,
      },
    });
  } catch (error) {
    console.error("Error /api/convert:", error.message);
    return res
      .status(500)
      .json({ error: "No se pudo realizar la conversión" });
  }
});

app.get("/api/history", async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 20;

    const history = await Conversion.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.json({ history });
  } catch (error) {
    console.error("Error /api/history:", error.message);
    return res
      .status(500)
      .json({ error: "No se pudo obtener el historial" });
  }
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`🚀 Backend escuchando en http://localhost:${PORT}`);
});
