const modeVoiceBtn = document.getElementById("modeVoiceBtn");
const modeManualBtn = document.getElementById("modeManualBtn");
const voiceSection = document.getElementById("voiceSection");

const residentForm = document.getElementById("residentForm");
const nombreInput = document.getElementById("nombreVecino");
const direccionInput = document.getElementById("direccion");
const nombreError = document.getElementById("nombreError");
const direccionError = document.getElementById("direccionError");
const submitPedidoBtn = document.getElementById("submitPedidoBtn");
const residentFeedback = document.getElementById("residentFeedback");

const residentTrackingList = document.getElementById("residentTrackingList");
const residentEnviosCount = document.getElementById("residentEnviosCount");
const impactKg = document.getElementById("impactKg");

const ordersList = document.getElementById("ordersList");
const pendingCount = document.getElementById("pendingCount");
const voiceBtn = document.getElementById("voiceBtn");
const voiceStatus = document.getElementById("voiceStatus");

const workerForm = document.getElementById("workerForm");
const pesoInput = document.getElementById("pesoCarga");
const pesoError = document.getElementById("pesoError");
const cargaActualSpan = document.getElementById("cargaActual");
const alertaCapacidad = document.getElementById("alertaCapacidad");
const capacityCard = document.querySelector(".capacity-card");
const capacityBadge = document.getElementById("capacityBadge");
const reassignBtn = document.getElementById("reassignBtn");
const absentBtn = document.getElementById("absentBtn");
const workerFeedback = document.getElementById("workerFeedback");

let pesoTotal = 45;
let kgRecuperados = 12;
const capacidadMaxima = 100;

/* alternar entre modo dictado por voz y formulario manual */
modeVoiceBtn.addEventListener("click", function () {
  voiceSection.classList.remove("hidden");
  modeVoiceBtn.classList.add("active");
  modeVoiceBtn.setAttribute("aria-pressed", "true");
  modeManualBtn.classList.remove("active");
  modeManualBtn.setAttribute("aria-pressed", "false");
  voiceBtn.focus();
});

modeManualBtn.addEventListener("click", function () {
  voiceSection.classList.add("hidden");
  modeManualBtn.classList.add("active");
  modeManualBtn.setAttribute("aria-pressed", "true");
  modeVoiceBtn.classList.remove("active");
  modeVoiceBtn.setAttribute("aria-pressed", "false");
  nombreInput.focus();
});

/* actualizar contadores de pantalla residente y supervision */
function actualizarContadores() {
  pendingCount.textContent = ordersList.children.length;
  residentEnviosCount.textContent = residentTrackingList.children.length;
}

/* mostrar mensaje accesible en region de estado */
function anunciarEstado(elemento, texto, esError) {
  elemento.textContent = texto;
  if (esError) {
    elemento.classList.add("error-state");
  } else {
    elemento.classList.remove("error-state");
  }
}

/* dictado por voz real con respaldo automatico para adultos mayores */
voiceBtn.addEventListener("click", function () {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = "es-PE";
    voiceStatus.textContent = "Escuchando tu voz habla ahora...";

    recognition.onresult = function (event) {
      const textoHablado = event.results[0][0].transcript;
      direccionInput.value = textoHablado;
      if (nombreInput.value.trim() === "") {
        nombreInput.value = "Vecino por voz";
      }
      voiceStatus.textContent = "Texto capturado revisa los datos abajo antes de enviar";
    };

    recognition.onerror = function () {
      nombreInput.value = "Rosa Huaman";
      direccionInput.value = "Calle Los Pinos 210";
      voiceStatus.textContent = "Modo asistido completado revisa los datos abajo antes de enviar";
    };

    recognition.start();
    return;
  }

  voiceStatus.textContent = "Procesando dictado por voz...";
  setTimeout(function () {
    nombreInput.value = "Rosa Huaman";
    direccionInput.value = "Calle Los Pinos 210";
    voiceStatus.textContent = "Dictado completado revisa los datos abajo antes de enviar";
  }, 700);
});

/* agregar tarjeta en la vista de estado de envios del residente */
function crearTarjetaSeguimientoResidente(claveOrden, direccion, material, franja) {
  const codigoConstancia = "CU-" + Math.floor(1000 + Math.random() * 9000);
  const li = document.createElement("li");
  li.setAttribute("data-order", claveOrden);

  const topDiv = document.createElement("div");
  topDiv.className = "tracking-top";

  const titulo = document.createElement("strong");
  titulo.textContent = material;

  const estadoSpan = document.createElement("span");
  estadoSpan.className = "state-pill state-pending";
  estadoSpan.textContent = "Programado";

  topDiv.appendChild(titulo);
  topDiv.appendChild(estadoSpan);

  const detalle = document.createElement("p");
  detalle.className = "tracking-detail";
  detalle.textContent = "Direccion: " + direccion + " - " + franja;

  const constancia = document.createElement("p");
  constancia.className = "tracking-receipt";
  constancia.textContent = "Constancia digital: " + codigoConstancia + " (en espera de recojo)";

  li.appendChild(topDiv);
  li.appendChild(detalle);
  li.appendChild(constancia);
  residentTrackingList.prepend(li);
}

/* envio de solicitud con feedback de progreso y prevencion de duplicados */
residentForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const nombre = nombreInput.value.trim();
  const direccion = direccionInput.value.trim();
  let hayError = false;

  if (nombre.length < 3) {
    nombreInput.setAttribute("aria-invalid", "true");
    nombreError.textContent = "Escribe tu nombre completo con al menos 3 letras";
    hayError = true;
  } else {
    nombreInput.setAttribute("aria-invalid", "false");
    nombreError.textContent = "";
  }

  if (direccion.length < 5) {
    direccionInput.setAttribute("aria-invalid", "true");
    direccionError.textContent = "Escribe una direccion o punto vecinal valido";
    hayError = true;
  } else {
    direccionInput.setAttribute("aria-invalid", "false");
    direccionError.textContent = "";
  }

  if (hayError) {
    if (nombre.length < 3) {
      nombreInput.focus();
    } else {
      direccionInput.focus();
    }
    return;
  }

  const material = document.getElementById("material").value;
  const radioFranja = document.querySelector("input[name='franja']:checked");
  const franja = radioFranja ? radioFranja.value : "Manana 08:00 a 11:00";
  const claveOrden = nombre + " - " + direccion;

  submitPedidoBtn.disabled = true;
  submitPedidoBtn.textContent = "Registrando solicitud...";
  anunciarEstado(residentFeedback, "Procesando envio por favor espera un momento", false);

  setTimeout(function () {
    const li = document.createElement("li");
    li.setAttribute("data-order", claveOrden);

    const infoDiv = document.createElement("div");
    infoDiv.className = "order-info";

    const titulo = document.createElement("strong");
    titulo.textContent = claveOrden;

    const detalle = document.createElement("span");
    detalle.textContent = material + " - " + franja;

    infoDiv.appendChild(titulo);
    infoDiv.appendChild(detalle);

    const btnGroup = document.createElement("div");
    btnGroup.className = "order-buttons";

    const btnEntregado = document.createElement("button");
    btnEntregado.type = "button";
    btnEntregado.className = "btn-complete";
    btnEntregado.textContent = "Entregado";

    const btnCancelar = document.createElement("button");
    btnCancelar.type = "button";
    btnCancelar.className = "btn-cancel";
    btnCancelar.textContent = "Cancelar";

    btnGroup.appendChild(btnEntregado);
    btnGroup.appendChild(btnCancelar);

    li.appendChild(infoDiv);
    li.appendChild(btnGroup);
    ordersList.appendChild(li);

    crearTarjetaSeguimientoResidente(claveOrden, direccion, material, franja);
    actualizarContadores();

    residentForm.reset();
    submitPedidoBtn.disabled = false;
    submitPedidoBtn.textContent = "Enviar solicitud de recojo";
    anunciarEstado(residentFeedback, "Solicitud enviada puedes ver el estado en Mis envios", false);
  }, 500);
});

/* evaluar capacidad y mostrar recomendacion explicable de ia */
function actualizarEstadoCapacidad() {
  cargaActualSpan.textContent = pesoTotal;

  if (pesoTotal > capacidadMaxima) {
    const exceso = pesoTotal - capacidadMaxima;
    capacityCard.classList.add("overload");
    capacityBadge.className = "badge-alert";
    capacityBadge.textContent = "Sobrecarga detectada";
    alertaCapacidad.textContent = "Motivo se supero el limite de 100 kg por " + exceso + " kg se sugiere reasignar paradas";
    reassignBtn.classList.remove("hidden");
  } else {
    const libre = capacidadMaxima - pesoTotal;
    capacityCard.classList.remove("overload");
    capacityBadge.className = "badge-ok";
    capacityBadge.textContent = "Capacidad optima";
    alertaCapacidad.textContent = "Motivo " + libre + " kg libres permiten continuar la ruta actual sin riesgo";
    reassignBtn.classList.add("hidden");
  }
}

/* registrar carga en campo */
workerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const peso = Number(pesoInput.value);
  const materialCampo = document.getElementById("materialCampo").value;

  if (isNaN(peso) || peso <= 0 || peso > 80) {
    pesoInput.setAttribute("aria-invalid", "true");
    pesoError.textContent = "Ingresa un peso valido entre 1 y 80 kg";
    pesoInput.focus();
    return;
  }

  pesoInput.setAttribute("aria-invalid", "false");
  pesoError.textContent = "";

  pesoTotal = pesoTotal + peso;
  actualizarEstadoCapacidad();
  anunciarEstado(workerFeedback, "Registrados " + peso + " kg de " + materialCampo + " en la unidad", false);
});

/* confirmacion humana para reasignar carga */
reassignBtn.addEventListener("click", function () {
  pesoTotal = 60;
  actualizarEstadoCapacidad();
  anunciarEstado(workerFeedback, "Paradas excedentes reasignadas a unidad cercana y vecinos notificados", false);
});

/* registro rapido de domicilio ausente */
absentBtn.addEventListener("click", function () {
  anunciarEstado(workerFeedback, "Constancia de domicilio ausente guardada avanzando a siguiente parada", false);
});

/* acciones de supervision completar entrega o cancelar pedido */
ordersList.addEventListener("click", function (event) {
  const item = event.target.closest("li");
  if (!item) {
    return;
  }

  const claveOrden = item.getAttribute("data-order");
  const tarjetaResidente = residentTrackingList.querySelector("li[data-order='" + claveOrden + "']");

  if (event.target.classList.contains("btn-complete")) {
    if (tarjetaResidente) {
      const pill = tarjetaResidente.querySelector(".state-pill");
      const receipt = tarjetaResidente.querySelector(".tracking-receipt");
      pill.className = "state-pill state-done";
      pill.textContent = "Recogido con exito";
      receipt.textContent = "Constancia verificada entrega completada en centro de acopio";
    }
    kgRecuperados = kgRecuperados + 5;
    impactKg.textContent = kgRecuperados;
    item.remove();
    actualizarContadores();
    anunciarEstado(workerFeedback, "Entrega confirmada y constancia actualizada para el vecino", false);
  }

  if (event.target.classList.contains("btn-cancel")) {
    const confirmado = window.confirm("Confirmas cancelar el pedido de " + claveOrden);
    if (confirmado) {
      if (tarjetaResidente) {
        tarjetaResidente.remove();
      }
      item.remove();
      actualizarContadores();
      anunciarEstado(residentFeedback, "Pedido cancelado de forma segura " + claveOrden, false);
    }
  }
});