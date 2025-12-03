<template>
  <section class="card">
    <div class="card-header">
      <div>
        <h2 class="card-title">Conversor de Monedas</h2>
        <p class="card-description">
          Ingresa una cantidad, elige las monedas y obtén el valor convertido.
        </p>
      </div>
    </div>

    <div v-if="error" class="alert alert-error">
      {{ error }}
    </div>

    <div v-if="lastConversion" class="alert alert-success">
      <p class="alert-main">
        {{ lastConversion.amount }} {{ lastConversion.fromCurrency }}
        =
        <strong>{{ lastConversion.result.toFixed(4) }} {{ lastConversion.toCurrency }}</strong>
      </p>
      <p class="alert-secondary">
        Tasa: {{ lastConversion.rate }} •
        {{ new Date(lastConversion.createdAt).toLocaleString() }}
      </p>
    </div>

    <form @submit.prevent="handleConvert" class="form">
      <div class="form-row">
        <label class="form-label">Cantidad</label>
        <input
          v-model.number="amount"
          type="number"
          min="0"
          step="0.01"
          class="input"
          required
        />
      </div>

      <div class="form-grid">
        <div class="form-row">
          <label class="form-label">Moneda origen</label>
          <select
            v-model="fromCurrency"
            class="input"
            required
          >
            <option v-for="c in currencies" :key="c" :value="c">
              {{ c }}
            </option>
          </select>
        </div>

        <div class="form-row">
          <label class="form-label">Moneda destino</label>
          <select
            v-model="toCurrency"
            class="input"
            required
          >
            <option v-for="c in currencies" :key="c" :value="c">
              {{ c }}
            </option>
          </select>
        </div>
      </div>

      <div class="form-actions">
        <button
          type="submit"
          :disabled="isLoading"
          class="btn btn-primary"
        >
          {{ isLoading ? "Convirtiendo..." : "Convertir" }}
        </button>

        <button
          type="button"
          class="btn btn-ghost"
          @click="setAsFavorite"
        >
          ⭐ Guardar como favoritas
        </button>

        <span class="favorite-text">
          Favoritas: {{ store.favoriteFrom }} → {{ store.favoriteTo }}
        </span>
      </div>
    </form>
  </section>
</template>

<script setup>
import { onMounted, ref, computed } from "vue";
import { useConverterStore } from "../stores/converter";

const store = useConverterStore();

const amount = ref(1);
const fromCurrency = ref("USD");
const toCurrency = ref("EUR");
const isLoading = ref(false);
const error = ref("");

const currencies = computed(() => store.currencies);
const lastConversion = computed(() => store.lastConversion);

onMounted(async () => {
  try {
    if (!store.currencies.length) {
      await store.loadCurrencies();
    }
    fromCurrency.value = store.favoriteFrom || "USD";
    toCurrency.value = store.favoriteTo || "EUR";
    await store.loadHistory(5);
  } catch (e) {
    error.value = e.message;
  }
});

const handleConvert = async () => {
  error.value = "";
  if (!amount.value || amount.value <= 0) {
    error.value = "La cantidad debe ser mayor que 0";
    return;
  }
  if (fromCurrency.value === toCurrency.value) {
    error.value = "Elige monedas distintas para convertir";
    return;
  }

  isLoading.value = true;
  try {
    await store.convert(amount.value, fromCurrency.value, toCurrency.value);
  } catch (e) {
    error.value = e.message;
  } finally {
    isLoading.value = false;
  }
};

const setAsFavorite = () => {
  store.setFavorite(fromCurrency.value, toCurrency.value);
};
</script>
