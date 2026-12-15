var PRECIOS = {
  plegable: 15,
  prefabricado: 20,
  multidireccional: 25,
  tubular: 18,
  "escalera-andamio": 12,
  mezcladora: 350,
  bailarina: 400,
  escalera: 50,
  muleta: 10
};

var form = document.querySelector("form");
var selProducto = document.getElementById("producto");
var inCantidad = document.getElementById("cantidad");
var inTiempo = document.getElementById("tiempo");
var selUnidad = document.getElementById("unidad");
var inUbicacion = document.getElementById("ubicacion");

var rServicio = document.getElementById("r-servicio");
var rProducto = document.getElementById("r-producto");
var rCantidad = document.getElementById("r-cantidad");
var rTiempo = document.getElementById("r-tiempo");
var rUbicacion = document.getElementById("r-ubicacion");
var total = document.getElementById("total");
var notaTotal = document.getElementById("nota-total");

var lista = document.getElementById("lista");
var vacio = document.getElementById("vacio");
var solicitudes = [];

try {
  solicitudes = JSON.parse(localStorage.getItem("ince-solicitudes")) || [];
} catch (err) {
  solicitudes = [];
}

function servicioElegido() {
  var marcado = document.querySelector('input[name="servicio"]:checked');
  return marcado ? marcado.value : "";
}

function formatear(numero) {
  return "L " + numero.toLocaleString("es-HN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function calcular() {
  var precioDia = PRECIOS[selProducto.value];
  var cantidad = parseInt(inCantidad.value, 10);
  var tiempo = parseInt(inTiempo.value, 10);
  if (!precioDia || !cantidad || !tiempo) {
    return null;
  }
  var factor = 1;
  if (selUnidad.value === "hora") {
    factor = 1 / 8;
  } else if (selUnidad.value === "semana") {
    factor = 6;
  }
  return precioDia * factor * cantidad * tiempo;
}

// Muestra solo los productos del servicio elegido
function filtrarProductos() {
  var servicio = servicioElegido();
  var grupos = selProducto.querySelectorAll("optgroup");
  grupos[0].disabled = servicio === "equipos";
  grupos[1].disabled = servicio === "andamios";
  if (selProducto.selectedOptions[0] && selProducto.selectedOptions[0].disabled) {
    selProducto.value = "";
  }
}

function actualizarResumen() {
  var servicio = servicioElegido();
  rServicio.textContent = servicio === "andamios" ? "Alquiler de andamios" : servicio === "equipos" ? "Renta de equipo" : "—";
  rProducto.textContent = selProducto.value ? selProducto.selectedOptions[0].textContent : "—";
  rCantidad.textContent = inCantidad.value ? inCantidad.value + " pieza(s)" : "—";
  rTiempo.textContent = inTiempo.value ? inTiempo.value + " " + selUnidad.selectedOptions[0].textContent.toLowerCase() : "—";
  rUbicacion.textContent = inUbicacion.value.trim() || "—";

  var costo = calcular();
  if (costo === null) {
    total.textContent = "L 0.00";
    notaTotal.textContent = "Completa los pasos para ver el estimado.";
  } else {
    total.textContent = formatear(costo);
    notaTotal.textContent = "Estimado. El precio final se confirma con el ingeniero.";
  }
}

function mostrarSolicitudes() {
  lista.innerHTML = "";
  vacio.hidden = solicitudes.length > 0;
  for (var i = solicitudes.length - 1; i >= 0; i--) {
    var s = solicitudes[i];
    var li = document.createElement("li");
    li.className = "tarjeta";
    li.textContent = s.fecha + " · " + s.producto + " x" + s.cantidad + " · " + s.tiempo + " · " + s.ubicacion + " · " + s.total;
    lista.appendChild(li);
  }
}

form.addEventListener("input", function () {
  filtrarProductos();
  actualizarResumen();
});

form.addEventListener("reset", function () {
  setTimeout(function () {
    filtrarProductos();
    actualizarResumen();
  }, 0);
});

form.addEventListener("submit", function (evento) {
  evento.preventDefault();
  var costo = calcular();
  if (costo === null) {
    return;
  }
  solicitudes.push({
    fecha: new Date().toLocaleDateString("es-HN"),
    producto: selProducto.selectedOptions[0].textContent,
    cantidad: inCantidad.value,
    tiempo: inTiempo.value + " " + selUnidad.selectedOptions[0].textContent.toLowerCase(),
    ubicacion: inUbicacion.value.trim(),
    total: formatear(costo)
  });
  try {
    localStorage.setItem("ince-solicitudes", JSON.stringify(solicitudes));
  } catch (err) {}
  mostrarSolicitudes();
  form.reset();
  notaTotal.textContent = "¡Solicitud guardada! Nos pondremos en contacto contigo.";
});

filtrarProductos();
actualizarResumen();
mostrarSolicitudes();