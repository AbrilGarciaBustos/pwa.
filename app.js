const $ = (selector) => document.querySelector(selector);

const permisoSpan = $("#permiso");
const latSpan = $("#lat");
const lngSpan = $("#lng");
const accSpan = $("#acc");
const timestampSpan = $("#timestamp");
const mensajeP = $("#mensaje");
const linkMaps = $("#link-maps");
const btnUbicacion = $("#btn-ubicacion");
const btnDetener = $("#btn-detener");

let watchId = null;

// Verificar permisos si el navegador lo soporta
if ("permissions" in navigator && navigator.permissions.query) {
  navigator.permissions.query({ name: "geolocation" }).then((result) => {
    permisoSpan.textContent = result.state;
    result.onchange = () => {
      permisoSpan.textContent = result.state;
    };
  }).catch(() => {
    permisoSpan.textContent = "Info de permisos no disponible";
  });
}

function formatTimestamp(ts) {
  return new Date(ts).toLocaleString();
}

function onPositionSuccess(position) {
  const { latitude, longitude, accuracy } = position.coords;

  latSpan.textContent = latitude.toFixed(6);
  lngSpan.textContent = longitude.toFixed(6);
  accSpan.textContent = accuracy.toFixed(2);
  timestampSpan.textContent = formatTimestamp(position.timestamp);

  mensajeP.textContent = "Ubicación actualizada correctamente.";

  // CORRECCIÓN: Link estándar de Google Maps
  const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
  linkMaps.href = url;
  linkMaps.style.display = "inline-block";
}

function onPositionError(error) {
  console.error(error);
  switch (error.code) {
    case error.PERMISSION_DENIED:
      mensajeP.textContent = "Permiso denegado. Habilita la ubicación.";
      break;
    case error.POSITION_UNAVAILABLE:
      mensajeP.textContent = "Ubicación no disponible.";
      break;
    case error.TIMEOUT:
      mensajeP.textContent = "Tiempo de espera agotado.";
      break;
    default:
      mensajeP.textContent = "Error desconocido.";
  }
}

const geoOptions = {
  enableHighAccuracy: true, 
  timeout: 10000,            
  maximumAge: 0              
};

btnUbicacion.addEventListener("click", () => {
  if (!("geolocation" in navigator)) {
    mensajeP.textContent = "Tu navegador no soporta geolocalización.";
    return;
  }

  mensajeP.textContent = "Solicitando permiso...";
  
  // 1. Obtener posición actual
  navigator.geolocation.getCurrentPosition(onPositionSuccess, onPositionError, geoOptions);

  // 2. Iniciar seguimiento (watch)
  if (watchId === null) {
    watchId = navigator.geolocation.watchPosition(onPositionSuccess, onPositionError, geoOptions);
    btnDetener.disabled = false;
    mensajeP.textContent = "Rastreo activado.";
  }
});

btnDetener.addEventListener("click", () => {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
    mensajeP.textContent = "Rastreo detenido.";
    btnDetener.disabled = true;
  }
});

// Registro del Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .then(reg => console.log("SW registrado:", reg.scope))
      .catch(err => console.error("Error SW:", err));
  });
}