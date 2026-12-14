var player = document.getElementById("player");
var reconocimiento;
var escuchando = false;

var btnMic = document.getElementById("btnMic");
var estadoMic = document.getElementById("estadoMic");
var interino = document.getElementById("interino");
var lista = document.getElementById("listaNotas");
var vacio = document.getElementById("vacio");

function agregarNota(texto) {
  var segundos = Math.floor(player.currentTime);
  var minutos = Math.floor(segundos / 60);
  var resto = segundos % 60;
  if (resto < 10) {
    resto = "0" + resto;
  }

  var li = document.createElement("li");
  li.className = "nota";
  li.textContent = "[" + minutos + ":" + resto + "] " + texto;
  lista.appendChild(li);
  lista.scrollTop = lista.scrollHeight;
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
      try {
        reconocimiento.start();
      } catch (err) {}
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
    btnMic.textContent = "Detener transcripción";
    estadoMic.textContent = "Escuchando...";
    estadoMic.className = "estado estado--on";
  } else {
    btnMic.textContent = "Iniciar transcripción";
    estadoMic.textContent = "Micrófono apagado";
    estadoMic.className = "estado estado--off";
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