
import {
    createMatrix,
    setMatrixBar,
    getAllMatrixData,
    setAllMatrixData
} from "./matrix.js";

import {
    startPlayback,
    stopPlayback,
    setPlaybackBPM,
    setPlaybackMode
} from "./playback.js";

import {
    createTimeline,
    getActiveBar,
    setActiveBar
} from "./timeline.js";

import { updateMatrixLab } from "./matrix-lab.js";

import {
    saveProject,
    loadProject,
    exportProjectFile,
    importProjectFile
} from "./storage.js";


// --------------------------------------------------
// HTML ELEMENTI
// --------------------------------------------------

const playButton = document.querySelector(".play-btn");
const stopButton = document.querySelector(".stop-btn");

const bpmInput = document.getElementById("bpmInput");
const bpmDecrease = document.getElementById("bpmDecrease");
const bpmIncrease = document.getElementById("bpmIncrease");

const playbackModeSelect = document.getElementById("playbackMode");

const saveButton = document.getElementById("saveProjectButton");
const loadButton = document.getElementById("loadProjectButton");

const exportButton = document.getElementById("exportProjectButton");
const importButton = document.getElementById("importProjectButton");
const importFileInput = document.getElementById("importProjectFile");

const projectStatus = document.getElementById("projectStatus");


// --------------------------------------------------
// POSTAVKE
// --------------------------------------------------

const MIN_BPM = 40;
const MAX_BPM = 240;
const BPM_STEP = 1;

let isLoadingProject = false;


// --------------------------------------------------
// NAVIGACIJA - PRIKAZIVANJE I SKRIVANJE PANELA
// --------------------------------------------------

function connectPanelNavigation() {

    const navigationButtons = document.querySelectorAll(".nav-item[data-panel]");

    navigationButtons.forEach(button => {

        const panelId = button.dataset.panel;
        const panel = document.getElementById(panelId);

        if (!panel) {
            console.error("Panel nije pronađen:", panelId);
            return;
        }

        button.addEventListener("click", () => {

            const isVisible = !panel.classList.contains("panel-hidden");

            panel.classList.toggle("panel-hidden", isVisible);

            button.classList.toggle("active", !isVisible);

            button.setAttribute("aria-pressed", String(!isVisible));

            console.log(
                panelId,
                isVisible ? "sakriven" : "prikazan"
            );

        });

    });

}

connectPanelNavigation();


// --------------------------------------------------
// STATUS PROJEKTA
// --------------------------------------------------

function updateProjectStatus(saved) {

    if (saved) {

        projectStatus.textContent = "Projekt spremljen";

        projectStatus.classList.add("saved");

    } else {

        projectStatus.textContent = "Nespremljeni projekt";

        projectStatus.classList.remove("saved");

    }

}


// --------------------------------------------------
// POVEZIVANJE MATRICE I MATRIČNOG LABORATORIJA
// --------------------------------------------------

document.addEventListener("matrixchange", event => {

    const { matrix, barIndex } = event.detail;

    updateMatrixLab(matrix, barIndex);

    if (!isLoadingProject) {
        updateProjectStatus(false);
    }

});


// --------------------------------------------------
// POKRETANJE MATRICE I VREMENSKE CRTE
// --------------------------------------------------

createMatrix();

createTimeline();


// --------------------------------------------------
// POVEZIVANJE VREMENSKE CRTE I MATRICA
// --------------------------------------------------

function connectTimelineToMatrix() {

    const bars = document.querySelectorAll(".timeline-bar");

    bars.forEach(bar => {

        function updateMatrix() {

            const selectedBar = getActiveBar();

            if (selectedBar !== -1) {

                setMatrixBar(selectedBar);

                console.log("Prikazan takt:", selectedBar + 1);

            }

        }

        bar.addEventListener("click", updateMatrix);

        bar.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                setTimeout(updateMatrix, 0);

            }

        });

    });

}

connectTimelineToMatrix();


// --------------------------------------------------
// NAČIN REPRODUKCIJE
// --------------------------------------------------

setPlaybackMode(playbackModeSelect.value);

playbackModeSelect.addEventListener("change", () => {

    setPlaybackMode(playbackModeSelect.value);

    updateProjectStatus(false);

    console.log("Način reprodukcije:", playbackModeSelect.value);

});


// --------------------------------------------------
// BPM KONTROLA
// --------------------------------------------------

function validateBPM(value) {

    let bpm = Number(value);

    if (!Number.isFinite(bpm)) {
        bpm = 120;
    }

    bpm = Math.round(bpm);

    return Math.min(
        MAX_BPM,
        Math.max(MIN_BPM, bpm)
    );

}


function updateBPM(value) {

    const bpm = validateBPM(value);

    bpmInput.value = bpm;

    setPlaybackBPM(bpm);

    return bpm;

}


// SMANJIVANJE BPM-a

bpmDecrease.addEventListener("click", () => {

    updateBPM(Number(bpmInput.value) - BPM_STEP);

    updateProjectStatus(false);

});


// POVEĆAVANJE BPM-a

bpmIncrease.addEventListener("click", () => {

    updateBPM(Number(bpmInput.value) + BPM_STEP);

    updateProjectStatus(false);

});


// RUČNI UNOS BPM-a

bpmInput.addEventListener("change", () => {

    updateBPM(bpmInput.value);

    updateProjectStatus(false);

});


// --------------------------------------------------
// POKRETANJE I ZAUSTAVLJANJE REPRODUKCIJE
// --------------------------------------------------

playButton.addEventListener("click", () => {

    const bpm = updateBPM(bpmInput.value);

    startPlayback(bpm);

    console.log("Reprodukcija pokrenuta. BPM:", bpm);

});


stopButton.addEventListener("click", () => {

    stopPlayback();

    console.log("Reprodukcija zaustavljena.");

});


// --------------------------------------------------
// PRIPREMA PODATAKA PROJEKTA
// --------------------------------------------------

function getCurrentProjectData() {

    const selectedBar = getActiveBar();

    return {

        matrices: getAllMatrixData(),

        bpm: validateBPM(bpmInput.value),

        playbackMode: playbackModeSelect.value,

        activeBar: selectedBar === -1 ? 0 : selectedBar

    };

}


// --------------------------------------------------
// SPREMANJE PROJEKTA U LOCAL STORAGE
// --------------------------------------------------

saveButton.addEventListener("click", () => {

    const projectData = getCurrentProjectData();

    const successful = saveProject(projectData);

    if (successful) {

        updateProjectStatus(true);

        alert("Projekt je uspješno spremljen!");

    } else {

        alert("Projekt nije bilo moguće spremiti.");

    }

});


// --------------------------------------------------
// UČITAVANJE PROJEKTA IZ LOCAL STORAGEA
// --------------------------------------------------

loadButton.addEventListener("click", () => {

    const project = loadProject();

    if (!project) {

        alert("Nema spremljenog projekta za učitavanje.");

        return;

    }

    stopPlayback();

    isLoadingProject = true;

    const successful = setAllMatrixData(project.matrices);

    if (!successful) {

        isLoadingProject = false;

        alert("Projekt nije moguće učitati.");

        return;

    }

    const bpm = updateBPM(project.bpm);

    bpmInput.value = bpm;

    const mode = project.playbackMode === "single"
        ? "single"
        : "all";

    playbackModeSelect.value = mode;

    setPlaybackMode(mode);

    let barIndex = Number.isInteger(project.activeBar)
        ? project.activeBar
        : 0;

    barIndex = Math.max(0, Math.min(3, barIndex));

    setActiveBar(barIndex);

    setMatrixBar(barIndex);

    isLoadingProject = false;

    updateProjectStatus(true);

    alert("Projekt je uspješno učitan!");

    console.log("Projekt je uspješno vraćen u aplikaciju.");

});


// --------------------------------------------------
// IZVOZ PROJEKTA U JSON DATOTEKU
// --------------------------------------------------

exportButton.addEventListener("click", () => {

    const projectData = getCurrentProjectData();

    const successful = exportProjectFile(projectData);

    if (successful) {

        alert("Projekt je uspješno izvezen u JSON datoteku!");

    } else {

        alert("Projekt nije bilo moguće izvesti.");

    }

});


// --------------------------------------------------
// OTVARANJE PROZORA ZA ODABIR JSON DATOTEKE
// --------------------------------------------------

importButton.addEventListener("click", () => {

    importFileInput.click();

});


// --------------------------------------------------
// UVOZ PROJEKTA IZ JSON DATOTEKE
// --------------------------------------------------

importFileInput.addEventListener("change", async () => {

    const file = importFileInput.files[0];

    if (!file) {
        return;
    }

    // ZAUSTAVLJANJE REPRODUKCIJE
    stopPlayback();

    // UČITAVANJE I PROVJERA JSON DATOTEKE
    const project = await importProjectFile(file);

    // AKO PROJEKT NIJE ISPRAVAN
    if (!project) {

        alert(
            "Uvoz nije uspio!\n\n" +
            "Datoteka nije ispravan MKM projekt."
        );

        importFileInput.value = "";

        return;

    }

    isLoadingProject = true;

    // VRAĆANJE SVIH ČETIRIJU MATRICA
    const successful = setAllMatrixData(project.matrices);

    if (!successful) {

        isLoadingProject = false;

        alert("Matrice iz datoteke nije moguće učitati.");

        importFileInput.value = "";

        return;

    }

    // VRAĆANJE BPM-a
    const bpm = updateBPM(project.bpm);

    bpmInput.value = bpm;

    // VRAĆANJE NAČINA REPRODUKCIJE
    playbackModeSelect.value = project.playbackMode;

    setPlaybackMode(project.playbackMode);

    // VRAĆANJE ODABRANOG TAKTA
    const barIndex = project.activeBar;

    setActiveBar(barIndex);

    setMatrixBar(barIndex);

    isLoadingProject = false;

    // AUTOMATSKO SPREMANJE U LOCAL STORAGE
    const saved = saveProject(project);

    updateProjectStatus(saved);

    // OBAVIJEST O USPJEŠNOM UVOZU
    alert(
        saved
            ? "Projekt je uspješno uvezen i spremljen!"
            : "Projekt je uvezen, ali ga nije bilo moguće spremiti u Local Storage."
    );

    console.log("JSON projekt je uspješno uvezen.");

    // OMOGUĆAVANJE PONOVNOG ODABIRA ISTE DATOTEKE
    importFileInput.value = "";

});
