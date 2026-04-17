let audioContext = null;
let audioIniciado = false;

let tonoActivo = null;
let tonoExtra = null;
let gainActivo = null;
let distortion = null;

let ultimoTiempo = 0;
let ultimoSegundo = -1;
let estadoAnterior = null;
let confeti = [];
let confetiActivo = false;

function setup()
{
    createCanvas(300, 250);
    ultimoTiempo = millis();
}

function iniciarAudio()
{
    if (!audioContext)
    {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioContext.state === "suspended")
    {
        audioContext.resume();
    }

    audioIniciado = true;
}

function draw()
{
    const segundoActual = floor(millis() / 1000);
    background(35, 56, 110);

    const ahora = millis();
    const dt = (ahora - ultimoTiempo) / 1000;
    ultimoTiempo = ahora;

    if (estadoActual === ESTADOS.FINAL && !confetiActivo)
    {
        crearConfeti();
        confetiActivo = true;
    }

    if (estadoActual !== ESTADOS.FINAL)
    {
        confetiActivo = false;
    }

    dibujarFondo();

    if (estadoActual !== ESTADOS.CONFIG && estadoActual !== ESTADOS.FINAL && !pausado)
    {
        tiempoEstado -= dt;

        if (tiempoEstado <= 0)
        {
            tiempoEstado = 0;
            avanzarEstado();
        }
    }

    dibujarEstado();

    if (pausado && estadoActual !== ESTADOS.CONFIG && estadoActual !== ESTADOS.FINAL)
    {
        dibujarPausa();
    }

    if (segundoActual !== ultimoSegundo)
    {
        ultimoSegundo = segundoActual;

        if (estadoActual === ESTADOS.LISTO)
        {
            beep();
        }

        if (estadoActual === ESTADOS.REST && tiempoEstado <= 10)
        {
            beep();
        }
    }

    if (estadoActual !== estadoAnterior)
    {
        pararTonoActivo();
        estadoAnterior = estadoActual;

        if (estadoActual === ESTADOS.SUBIDA)
        {
            sonidoSubidaContinuo();
        }

        if (estadoActual === ESTADOS.BAJADA)
        {
            sonidoBajadaContinuo();
        }
    }
}

function dibujarFondo()
{
    const x = width * 0.7;
    const y = height * 0.45;

    let intensidad = 0.35;

    if (estadoActual === ESTADOS.SUBIDA) intensidad = 1;
    if (estadoActual === ESTADOS.BAJADA) intensidad = 0.65;
    if (estadoActual === ESTADOS.REST) intensidad = 0.25;
    if (estadoActual === ESTADOS.LISTO) intensidad = 0.4;
    if (estadoActual === ESTADOS.FINAL) intensidad = 0.2;

    const tiempo = millis() / 1000;
    const basePulso = sin(TWO_PI * tiempo) * 0.5 + 0.5;

    let factorPulso = 1;

    if (estadoActual === ESTADOS.SUBIDA) factorPulso = 1.4;
    if (estadoActual === ESTADOS.BAJADA) factorPulso = 0.8;

    const pulso = pow(basePulso, 3) * factorPulso;

    const vibracionX = sin(frameCount * 0.35) * 2 * intensidad;
    const vibracionY = cos(frameCount * 0.28) * 2 * intensidad;

    noStroke();

    for (let i = 0; i < 6; i++)
    {
        const tamaño = 95 + pulso * 25 + i * 12;
        const alpha = (30 - i * 5) * intensidad * (0.85 + pulso * 0.15);

        fill(255, 200, 80, alpha);
        ellipse(x, y, tamaño, tamaño);
    }
    
    for (let i = 0; i < 4; i++)
    {
        const tamaño = 70 + pulso * 20 + i * 8;
        const alpha = (50 - i * 5) * intensidad * (0.85 + pulso * 0.15);

        fill(255, 180, 60, alpha);
        ellipse(x + vibracionX, y + vibracionY, tamaño, tamaño);
    }

    for (let i = 0; i < 4; i++)
    {
        const tamaño = 48 + pulso * 12 + i * 6;
        const alpha = (45 - i * 10) * intensidad * (0.9 + pulso * 0.1);

        fill(210, 235, 255, alpha);
        ellipse(x - vibracionX, y - vibracionY, tamaño, tamaño);
    }

    for (let i = 0; i < 3; i++)
    {
        const tamaño = 25 + intensidad * 10 + pulso * 10 + i * 3;
        const alpha = 200 - i * 30;

        fill(255, 255, 255, alpha);
        ellipse(x, y, tamaño, tamaño);
    }

    for (let i = 0; i < 3; i++)
    {
        const tamaño = 7 + intensidad * 5 + pulso * 6 + i * 3;
        const alpha = 200 - i * 30;

        fill(180, 220, 255, alpha);
        ellipse(x, y, tamaño, tamaño);
    }

    //Rayos
    stroke(170, 220, 255, 130 + intensidad * 60);
    strokeWeight(3);

    const rayos = 8 + floor(intensidad * 6);

    for (let i = 0; i < rayos; i++)
    {
        const ang = map(i, 0, rayos, 0, TWO_PI) + sin(frameCount * 0.05 + i) * 0.25;

        const r1 = 18;
        const r2 = 28 + random(-3, 3) + intensidad * 10;
        const r3 = 38 + random(-4, 4) + intensidad * 14;

        const x1 = x + cos(ang) * r1;
        const y1 = y + sin(ang) * r1;

        const x2 = x + cos(ang) * r2 + random(-4, 4);
        const y2 = y + sin(ang) * r2 + random(-4, 4);

        const x3 = x + cos(ang) * r3 + random(-6, 6);
        const y3 = y + sin(ang) * r3 + random(-6, 6);

        line(x1, y1, x2, y2);
        line(x2, y2, x3, y3);
    }

    //Partículas
    noStroke();
    fill(200, 235, 255, 150);

    for (let i = 0; i < 10; i++)
    {
        const ang = map(i, 0, 10, 0, TWO_PI) + frameCount * 0.01 * (i % 2 === 0 ? 1 : -1);
        const r = 32 + sin(frameCount * 0.08 + i) * 6;
        const px = x + cos(ang) * r;
        const py = y + sin(ang) * r;

        ellipse(px, py, 3 + intensidad * 2, 3 + intensidad * 2);
    }
}

function dibujarEstado()
{
    if (estadoActual === ESTADOS.LISTO)
    {
        dibujarOverlay();
        textAlign(CENTER, CENTER);

        const pulsoListo = obtenerPulsoListo();
        const tamListo = 34 + pulsoListo * 12;

        textoConSombra("LISTO!", width / 2, 95, tamListo);
        return;
    }

    if (estadoActual === ESTADOS.SUBIDA)
    {
        textAlign(LEFT, CENTER);
        const x = 24;

        textoConSombra("KraftBeat", x, 20, 16);
        textoConSombra("ARRIBA!", x, 80, 28);
        textoConSombra(`Serie ${serieActual} / ${seriesTotales}`, x, 120, 16);
        textoConSombra(`Rep ${repActual} / ${repsTotales}`, x, 145, 16);
        return;
    }

    if (estadoActual === ESTADOS.BAJADA)
    {
        textAlign(LEFT, CENTER);
        const x = 24;

        textoConSombra("KraftBeat", x, 20, 16);
        textoConSombra("ABAJO!", x, 80, 28);
        textoConSombra(`Serie ${serieActual} / ${seriesTotales}`, x, 120, 16);
        textoConSombra(`Rep ${repActual} / ${repsTotales}`, x, 145, 16);
        return;
    }

    if (estadoActual === ESTADOS.REST)
    {
        dibujarOverlay();
        textAlign(CENTER, CENTER);

        const pulsoRest = obtenerPulsoRest();

        if (tiempoEstado > 10)
        {
            const tamRest = 34 + pulsoRest * 5;
            textoConSombra("REST", width / 2, 95, tamRest);
        }
        else
        {
            const tamRest = 34 + pulsoRest * 12;
            textoConSombra("VAMOS!", width / 2, 95, tamRest);
        }

        return;
    }

    if (estadoActual === ESTADOS.FINAL)
    {
        dibujarOverlay();
        dibujarConfeti();

        textAlign(CENTER, CENTER);
        textoConSombra("Ejercicio terminado", width / 2, 105, 22);
        return;
    }
}

function dibujarOverlay()
{
    noStroke();
    fill(0, 0, 0, 140);
    rect(0, 0, width, height);
}

function dibujarPausa()
{
    noStroke();
    fill(0, 180);
    rect(0, 0, width, height);

    textAlign(CENTER, CENTER);
    textoConSombra("PAUSA", width / 2, height / 2, 30);
}

function textoConSombra(txt, x, y, tam)
{
    textSize(tam);

    fill(0, 120);
    text(txt, x + 2, y + 2);

    fill(255);
    text(txt, x, y);
}

function obtenerPulso(frecuencia = 1, fuerza = 3)
{
    const tiempo = millis() / 1000;
    const base = sin(TWO_PI * tiempo * frecuencia) * 0.5 + 0.5;
    return pow(base, fuerza);
}

function obtenerPulsoListo()
{
    return obtenerPulso(1, 3);
}

function obtenerPulsoRest()
{
    return obtenerPulso(1, tiempoEstado <= 10 ? 3 : 2);
}

function crearConfeti()
{
    confeti = [];

    for (let i = 0; i < 80; i++)
    {
        confeti.push({
            x: random(width),
            y: random(-height, 0),
            tam: random(4, 10),
            velY: random(1.5, 4),
            velX: random(-0.8, 0.8),
            rot: random(TWO_PI),
            velRot: random(-0.08, 0.08),
            color: random([
                [255, 200, 80],
                [255, 180, 60],
                [255, 230, 140],
                [210, 235, 255]
            ])
        });
    }
}

function dibujarConfeti()
{
    for (let pieza of confeti)
    {
        pieza.y += pieza.velY;
        pieza.x += pieza.velX;
        pieza.rot += pieza.velRot;

        if (pieza.y > height + 10)
        {
            pieza.y = random(-40, -10);
            pieza.x = random(width);
        }

        push();
        translate(pieza.x, pieza.y);
        rotate(pieza.rot);
        noStroke();
        fill(pieza.color[0], pieza.color[1], pieza.color[2], 220);
        rectMode(CENTER);
        rect(0, 0, pieza.tam, pieza.tam * 0.6, 1);
        pop();
    }
}

function beep()
{
    if (!audioContext) return;

    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.type = "square";
    osc.frequency.setValueAtTime(1000, audioContext.currentTime);

    gain.gain.setValueAtTime(0.1, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(audioContext.destination);

    osc.start();
    osc.stop(audioContext.currentTime + 0.1);
}

function crearDistorsion(amount = 20)
{
    const k = typeof amount === "number" ? amount : 20;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);

    for (let i = 0; i < n_samples; ++i)
    {
        const x = i * 2 / n_samples - 1;
        curve[i] = (3 + k) * x * 20 * Math.PI / (Math.PI + k * Math.abs(x));
    }

    const ws = audioContext.createWaveShaper();
    ws.curve = curve;
    ws.oversample = "4x";

    return ws;
}

function pararTonoActivo()
{
    try { tonoActivo?.stop(); } catch(e) {}
    try { tonoExtra?.stop(); } catch(e) {}

    tonoActivo = null;
    tonoExtra = null;

    gainActivo?.disconnect();
    distortion?.disconnect();

    gainActivo = null;
    distortion = null;
}

function sonidoSubidaContinuo()
{
    if (!audioContext) return;

    pararTonoActivo();

    gainActivo = audioContext.createGain();
    distortion = crearDistorsion(15);

    tonoActivo = audioContext.createOscillator();
    tonoActivo.type = "sawtooth";
    tonoActivo.frequency.setValueAtTime(120, audioContext.currentTime);
    tonoActivo.frequency.linearRampToValueAtTime(280, audioContext.currentTime + 3);

    tonoExtra = audioContext.createOscillator();
    tonoExtra.type = "square";
    tonoExtra.frequency.setValueAtTime(240, audioContext.currentTime);
    tonoExtra.frequency.linearRampToValueAtTime(420, audioContext.currentTime + 3);

    gainActivo.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gainActivo.gain.exponentialRampToValueAtTime(0.05, audioContext.currentTime + 0.1);
    gainActivo.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 3);

    tonoActivo.connect(distortion);
    tonoExtra.connect(distortion);
    distortion.connect(gainActivo);
    gainActivo.connect(audioContext.destination);

    tonoActivo.start();
    tonoExtra.start();

    tonoActivo.stop(audioContext.currentTime + 3);
    tonoExtra.stop(audioContext.currentTime + 3);
}

function sonidoBajadaContinuo()
{
    if (!audioContext) return;

    pararTonoActivo();

    gainActivo = audioContext.createGain();
    distortion = crearDistorsion(10);

    tonoActivo = audioContext.createOscillator();
    tonoActivo.type = "sawtooth";
    tonoActivo.frequency.setValueAtTime(220, audioContext.currentTime);
    tonoActivo.frequency.linearRampToValueAtTime(90, audioContext.currentTime + 6);

    tonoExtra = audioContext.createOscillator();
    tonoExtra.type = "sine";
    tonoExtra.frequency.setValueAtTime(110, audioContext.currentTime);
    tonoExtra.frequency.linearRampToValueAtTime(60, audioContext.currentTime + 6);

    gainActivo.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gainActivo.gain.exponentialRampToValueAtTime(0.035, audioContext.currentTime + 0.1);
    gainActivo.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 6);

    tonoActivo.connect(distortion);
    tonoExtra.connect(distortion);
    distortion.connect(gainActivo);
    gainActivo.connect(audioContext.destination);

    tonoActivo.start();
    tonoExtra.start();

    tonoActivo.stop(audioContext.currentTime + 6);
    tonoExtra.stop(audioContext.currentTime + 6);
}