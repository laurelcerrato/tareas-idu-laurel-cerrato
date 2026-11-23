
var VIDEO_ID = "Bv09dyoykbo";

var player;
var reconocimiento;
var escuchando = false;

var btnMic = document.getElementById("btnMic");
var estadoMic = document.getElementById("estadoMic");
var interino = document.getElementById("interino");
var lista = document.getElementById("listaNotas");
var vacio = document.getElementById("vacio");


function onYouTubeIframeAPIReady() {
  player = new YT.Player("player", {
    videoId: VIDEO_ID
  });
}


function agregarNota(texto) {
  var segundos = 0;
  if (player && player.getCurrentTime) {
    segundos = Math.floor(player.getCurrentTime());
  }
  var minutos = Math.floor(segundos / 60);
  var resto = segundos % 60;
  if (resto < 10) {
    resto = "0" + resto;
  }

  var li = document.createElement("li");
  li.className = "list-group-item";
  li.textContent = "[" + minutos + ":" + resto + "] " + texto;
  lista.appendChild(li);
  vacio.hidden = true;
}


var SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
  alert("Tu navegador no soporta la Web Speech API. Usa Chrome o Edge.");
  btnMic.disabled = true;
} else {
  reconocimiento = new SpeechRecognition();
  reconocimiento.lang = "es-HN";
  reconocimiento.continuous = true;
  reconocimiento.interimResults = true;

  reconocimiento.onresult = function (evento) {
    var provisional = "";
    for (var i = evento.resultIndex; i < evento.results.length; i++) {
      var texto = evento.results[i][0].transcript;
      if (evento.results[i].isFinal) {
        agregarNota(texto.trim());
      } else {
        provisional = provisional + texto;
      }
    }
    interino.textContent = provisional;
  };

  // Chrome se detiene solo si hay silencio, así que lo volvemos a iniciar
  reconocimiento.onend = function () {
    if (escuchando) {
      reconocimiento.start();
    }
  };

  reconocimiento.onerror = function (evento) {
    console.log("Error de voz: " + evento.error);
    if (evento.error === "not-allowed") {
      alert("Debes darle permiso al navegador para usar el micrófono.");
      escuchando = false;
      actualizarBoton();
    }
  };
}

function actualizarBoton() {
  if (escuchando) {
    btnMic.textContent = "Detener dictado";
    estadoMic.textContent = "Escuchando...";
    estadoMic.className = "badge estado estado-on";
  } else {
    btnMic.textContent = "Iniciar dictado";
    estadoMic.textContent = "Micrófono apagado";
    estadoMic.className = "badge estado estado-off";
    interino.textContent = "";
  }
}

btnMic.addEventListener("click", function () {
  if (escuchando) {
    escuchando = false;
    reconocimiento.stop();
  } else {
    escuchando = true;
    reconocimiento.start();
  }
  actualizarBoton();
});