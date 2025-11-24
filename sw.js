self.addEventListener("install", (event) => {
  console.log("Service Worker: Instalado");
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  console.log("Service Worker: Activado");
  return self.clients.claim();
});