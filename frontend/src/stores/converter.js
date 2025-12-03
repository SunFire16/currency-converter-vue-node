import { defineStore } from "pinia";
import axios from "axios";

const API_BASE = "http://localhost:4000/api";

export const useConverterStore = defineStore("converter", {
  state: () => ({
    currencies: [],
    baseCurrency: "USD",
    history: [],
    lastConversion: null,
    favoriteFrom: "USD",
    favoriteTo: "EUR",  
  }),
  actions: {
    async loadCurrencies() {
      try {
        const res = await axios.get(`${API_BASE}/currencies?base=${this.baseCurrency}`);
        this.currencies = res.data.currencies;
        this.baseCurrency = res.data.base;
      } catch (error) {
        console.error("Error loading currencies:", error);
        throw new Error("No se pudieron cargar las monedas");
      }
    },
    async convert(amount, fromCurrency, toCurrency) {
      try {
        const res = await axios.post(`${API_BASE}/convert`, {
          amount,
          fromCurrency,
          toCurrency,
        });
        this.lastConversion = res.data.conversion;

        this.history.unshift(this.lastConversion);

        return this.lastConversion;
      } catch (error) {
        console.error("Error converting:", error);
        throw new Error(
          error.response?.data?.error || "No se pudo realizar la conversión"
        );
      }
    },
    async loadHistory(limit = 20) {
      try {
        const res = await axios.get(`${API_BASE}/history?limit=${limit}`);
        this.history = res.data.history;
      } catch (error) {
        console.error("Error loading history:", error);
        throw new Error("No se pudo cargar el historial");
      }
    },
    setFavorite(from, to) {
      this.favoriteFrom = from;
      this.favoriteTo = to;
    },
  },
});
