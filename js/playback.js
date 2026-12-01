
// POVEZIVANJE S OSTALIM DATOTEKAMA

import { getAllMatrixData, setMatrixBar } from "./matrix.js";

import { playNote } from "./piano.js";

import { getActiveBar, setActiveBar } from "./timeline.js";


// POSTAVKE REPRODUKCIJE

const COLUMNS = 16;

const TOTAL_BARS = 4;

let currentStep = 0;

let currentBar = 0;

let currentBPM = 120;

let playbackMode = "all";

let playbackTimer = null;

let playing = false;


// VIZUALNI POKAZIVAČ REPRODUKCIJE

function updatePlaybackIndicator() {

    document.querySelectorAll(".playback-current").forEach(cell => {

        cell.classList.remove("playback-current");

    });


    document.querySelectorAll(
        `.note-cell[data-column="${currentStep}"]`
    ).forEach(cell => {

        cell.classList.add("playback-current");

    });


    document.body.classList.add("is-playing");

}


// IZRAČUN TRAJANJA JEDNOG KORAKA

function getStepDuration() {

    return 60000 / currentBPM / 4;

}


// PLANIRANJE SLJEDEĆEG KORAKA

function scheduleNextStep() {

    playbackTimer = setTimeout(() => {

        if (playing) {

            playStep();

        }

    }, getStepDuration());

}


// PROMJENA TAKTA

function changePlaybackBar() {

    // AKO SVIRAMO SAMO JEDAN TAKT

    if (playbackMode === "single") {

        currentStep = 0;

        return;

    }


    // AKO SVIRAMO SVA ČETIRI TAKTA

    currentBar++;

    if (currentBar >= TOTAL_BARS) {

        currentBar = 0;

    }


    // PROMJENA MATRICE

    setMatrixBar(currentBar);


    // OZNAČAVANJE TAKTA

    setActiveBar(currentBar);

}


// REPRODUKCIJA JEDNOG KORAKA

function playStep() {

    // DOHVAT SVIH MATRICA

    const allMatrices = getAllMatrixData();

    const currentMatrix = allMatrices[currentBar];


    // AŽURIRANJE POKAZIVAČA

    updatePlaybackIndicator();


    // TRAJANJE NOTE

    const stepDuration = getStepDuration();


    // PROLAZAK KROZ SVE RETKE

    for (let row = 0; row < currentMatrix.length; row++) {

        if (currentMatrix[row][currentStep] === 1) {

            const midiNumber = 84 - row;

            playNote(midiNumber, stepDuration / 1000 * 0.9);

        }

    }


    // PRELAZAK NA SLJEDEĆI STUPAC

    currentStep++;


    // PROVJERA JE LI TAKT ZAVRŠIO

    if (currentStep >= COLUMNS) {

        currentStep = 0;

        changePlaybackBar();

    }


    // PLANIRANJE SLJEDEĆEG KORAKA

    scheduleNextStep();

}


// POSTAVLJANJE BPM-A

export function setPlaybackBPM(bpm) {

    if (!Number.isFinite(bpm) || bpm <= 0) {

        return;

    }

    currentBPM = bpm;


    if (playing) {

        clearTimeout(playbackTimer);

        scheduleNextStep();

    }

}


// POSTAVLJANJE NAČINA REPRODUKCIJE

export function setPlaybackMode(mode) {

    if (mode !== "single" && mode !== "all") {

        return;

    }

    playbackMode = mode;

}


// POKRETANJE REPRODUKCIJE

export function startPlayback(bpm = 120) {

    if (playing) {

        return;

    }


    if (!Number.isFinite(bpm) || bpm <= 0) {

        console.error("BPM mora biti pozitivan broj.");

        return;

    }


    currentBPM = bpm;

    currentStep = 0;


    // POČETAK OD ODABRANOG TAKTA

    const selectedBar = getActiveBar();

    currentBar = selectedBar === -1 ? 0 : selectedBar;


    // USKLAĐIVANJE MATRICE I VREMENSKE CRTE

    setMatrixBar(currentBar);

    setActiveBar(currentBar);


    playing = true;


    // POKRETANJE REPRODUKCIJE

    playStep();

}


// ZAUSTAVLJANJE REPRODUKCIJE

export function stopPlayback() {

    playing = false;

    currentStep = 0;


    if (playbackTimer !== null) {

        clearTimeout(playbackTimer);

        playbackTimer = null;

    }


    // UKLANJANJE VIZUALNOG POKAZIVAČA

    document.querySelectorAll(".playback-current").forEach(cell => {

        cell.classList.remove("playback-current");

    });


    document.body.classList.remove("is-playing");

}
