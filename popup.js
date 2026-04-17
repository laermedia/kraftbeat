const ESTADOS =
{
    CONFIG: "config",
    LISTO: "listo",
    SUBIDA: "subida",
    BAJADA: "bajada",
    REST: "rest",
    FINAL: "final"
};

let estadoActual = ESTADOS.CONFIG;
let pausado = false;

let seriesTotales = 3;
let repsTotales = 8;
let descansoTotal = 30;

let serieActual = 1;
let repActual = 1;

let tiempoEstado = 0;
let duracionEstado = 0;

const configPanel = document.getElementById("configPanel");
const finalPanel = document.getElementById("finalPanel");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const panelBotones = document.getElementById("panelBotones");
const pauseBtn = document.getElementById("pauseBtn");
const cancelBtn = document.getElementById("cancelBtn");

const seriesInput = document.getElementById("seriesInput");
const repsInput = document.getElementById("repsInput");
const restInput = document.getElementById("restInput");

const firma = document.getElementById("firma");

startBtn.addEventListener("click", iniciarEntrenamiento);
restartBtn.addEventListener("click", reiniciarEntrenamiento);
pauseBtn.addEventListener("click", pausarEntrenamiento);
cancelBtn.addEventListener("click", volverAlInicio);

function iniciarEntrenamiento(event)
{
    if (event) event.preventDefault();

    if (typeof iniciarAudio === "function")
    {
        iniciarAudio();
    }

    seriesTotales = parseInt(seriesInput.value) || 3;
    repsTotales = parseInt(repsInput.value) || 8;
    descansoTotal = parseInt(restInput.value) || 30;

    serieActual = 1;
    repActual = 1;
    pausado = false;

    pauseBtn.textContent = "Pausar";

    configPanel.classList.add("hidden");
    finalPanel.classList.add("hidden");
    panelBotones.classList.remove("hidden");

    cambiarEstado(ESTADOS.LISTO, 10);
}

function reiniciarEntrenamiento()
{
    volverAlInicio();
}

function pausarEntrenamiento()
{
    pausado = !pausado;
    pauseBtn.textContent = pausado ? "Reanudar" : "Pausar";

    if (pausado && typeof pararTonoActivo === "function")
    {
        pararTonoActivo();
    }

    guardarDatos();
}

function volverAlInicio()
{
    estadoActual = ESTADOS.CONFIG;
    pausado = false;

    serieActual = 1;
    repActual = 1;
    tiempoEstado = 0;
    duracionEstado = 0;

    pauseBtn.textContent = "Pausar";

    configPanel.classList.remove("hidden");
    finalPanel.classList.add("hidden");
    panelBotones.classList.add("hidden");

    localStorage.removeItem("fitTaktData");

    if (typeof pararTonoActivo === "function")
    {
        pararTonoActivo();
    }
}

function cambiarEstado(nuevoEstado, duracion)
{
    estadoActual = nuevoEstado;
    duracionEstado = duracion;
    tiempoEstado = duracion;
    guardarDatos();
}

function avanzarEstado()
{
    if (estadoActual === ESTADOS.LISTO)
    {
        cambiarEstado(ESTADOS.SUBIDA, 3);
        return;
    }

    if (estadoActual === ESTADOS.SUBIDA)
    {
        cambiarEstado(ESTADOS.BAJADA, 6);
        return;
    }

    if (estadoActual === ESTADOS.BAJADA)
    {
        if (repActual < repsTotales)
        {
            repActual++;
            cambiarEstado(ESTADOS.SUBIDA, 3);
        }
        else
        {
            if (serieActual < seriesTotales)
            {
                cambiarEstado(ESTADOS.REST, descansoTotal);
            }
            else
            {
                if (typeof pararTonoActivo === "function")
                {
                    pararTonoActivo();
                }
                
                estadoActual = ESTADOS.FINAL;
                finalPanel.classList.remove("hidden");
                panelBotones.classList.add("hidden");

                if (typeof crearConfeti === "function")
                {
                    crearConfeti();
                }

                guardarDatos();
            }
        }
        return;
    }

    if (estadoActual === ESTADOS.REST)
    {
        serieActual++;
        repActual = 1;
        cambiarEstado(ESTADOS.SUBIDA, 3);
    }
}

function guardarDatos()
{
    localStorage.setItem("fitTaktData", JSON.stringify({
        estadoActual,
        pausado,
        seriesTotales,
        repsTotales,
        descansoTotal,
        serieActual,
        repActual,
        tiempoEstado,
        duracionEstado
    }));
}

function cargarDatos()
{
    const guardado = localStorage.getItem("fitTaktData");

    if (!guardado)
    {
        configPanel.classList.remove("hidden");
        finalPanel.classList.add("hidden");
        panelBotones.classList.add("hidden");
        pauseBtn.textContent = "Pausar";
        return;
    }

    const data = JSON.parse(guardado);

    estadoActual = data.estadoActual ?? ESTADOS.CONFIG;
    pausado = data.pausado ?? false;
    seriesTotales = data.seriesTotales ?? 3;
    repsTotales = data.repsTotales ?? 8;
    descansoTotal = data.descansoTotal ?? 30;
    serieActual = data.serieActual ?? 1;
    repActual = data.repActual ?? 1;
    tiempoEstado = data.tiempoEstado ?? 0;
    duracionEstado = data.duracionEstado ?? 0;

    seriesInput.value = seriesTotales;
    repsInput.value = repsTotales;
    restInput.value = descansoTotal;

    pauseBtn.textContent = pausado ? "Reanudar" : "Pausar";

    if (estadoActual === ESTADOS.CONFIG)
    {
        configPanel.classList.remove("hidden");
        finalPanel.classList.add("hidden");
        panelBotones.classList.add("hidden");
    }
    else if (estadoActual === ESTADOS.FINAL)
    {
        configPanel.classList.add("hidden");
        finalPanel.classList.remove("hidden");
        panelBotones.classList.add("hidden");

        if (typeof crearConfeti === "function")
        {
            crearConfeti();
        }
    }
    else
    {
        configPanel.classList.add("hidden");
        finalPanel.classList.add("hidden");
        panelBotones.classList.remove("hidden");
    }
}

firma.addEventListener("click", () =>
{
    chrome.tabs.create({ url: "https://laermedia.com" });
});

cargarDatos();