<template>
  <section class="card">
    <div class="card-header">
      <div>
        <h2 class="card-title">Historial de conversiones</h2>
        <p class="card-description">
          Últimas operaciones almacenadas en la base de datos.
        </p>
      </div>

      <button class="btn btn-ghost" @click="reload">
        🔄 Recargar
      </button>
    </div>

    <div v-if="error" class="alert alert-error">
      {{ error }}
    </div>

    <div v-if="history.length" class="table-wrapper">
      <table class="table">
        <thead>
          <tr>
            <th>Fecha</th>
            <th class="align-right">Cantidad</th>
            <th>De</th>
            <th>A</th>
            <th class="align-right">Resultado</th>
            <th class="align-right">Tasa</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in history" :key="item._id || item.id">
            <td>
              {{ new Date(item.createdAt).toLocaleString() }}
            </td>
            <td class="align-right">
              {{ item.amount }}
            </td>
            <td>{{ item.fromCurrency }}</td>
            <td>{{ item.toCurrency }}</td>
            <td class="align-right">
              {{ item.result.toFixed(4) }}
            </td>
            <td class="align-right">
              {{ item.rate }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-else class="empty-text">
      Todavía no hay conversiones registradas.  
      Realiza la primera desde el conversor.
    </p>
  </section>
</template>

<script setup>
import { onMounted, ref, computed } from "vue";
import { useConverterStore } from "../stores/converter";

const store = useConverterStore();
const error = ref("");

const history = computed(() => store.history);

const load = async () => {
  error.value = "";
  try {
    await store.loadHistory(50);
  } catch (e) {
    error.value = e.message;
  }
};

onMounted(load);

const reload = () => {
  load();
};
</script>
