<template>
  <div class="app-root">
    <header class="app-header">
      <div class="app-header-left">
        <div class="logo-circle">
          💱
        </div>
        <div>
          <h1 class="app-title">Currency Converter</h1>
          <p class="app-subtitle">Convierte monedas en tiempo real</p>
        </div>
      </div>

      <nav class="app-nav">
        <RouterLink
          to="/"
          class="nav-link"
          active-class="nav-link-active"
        >
          Conversor
        </RouterLink>
        <RouterLink
          to="/history"
          class="nav-link"
          active-class="nav-link-active"
        >
          Historial
        </RouterLink>
      </nav>
    </header>

    <main class="app-main">
      <RouterView />
    </main>

    <footer class="app-footer">
      <span>⚙️ Vue 3 + Node + MongoDB</span>
      <span>Mario Samuel Maldonado Bonilla</span>
    </footer>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from "vue-router";
</script>
