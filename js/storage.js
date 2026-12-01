
// KLJUČ ZA SPREMANJE U LOCAL STORAGE
const STORAGE_KEY = "MKM_PROJECT";

// DIMENZIJE MATRICE
const ROWS = 49;
const COLUMNS = 16;
const TOTAL_BARS = 4;


// --------------------------------------------------
// PROVJERA ISPRAVNOSTI MATRICA
// --------------------------------------------------

function validateMatrices(matrices) {

    if (!Array.isArray(matrices) || matrices.length !== TOTAL_BARS) {
        return false;
    }

    for (const matrix of matrices) {

        if (!Array.isArray(matrix) || matrix.length !== ROWS) {
            return false;
        }

        for (const row of matrix) {

            if (!Array.isArray(row) || row.length !== COLUMNS) {
                return false;
            }

            for (const cell of row) {

                if (cell !== 0 && cell !== 1) {
                    return false;
                }

            }

        }

    }

    return true;

}


// --------------------------------------------------
// PROVJERA CIJELOG PROJEKTA
// --------------------------------------------------

function validateProject(project) {

    if (!project || typeof project !== "object") {
        return false;
    }

    if (project.version !== 1) {
        return false;
    }

    if (!validateMatrices(project.matrices)) {
        return false;
    }

    if (
        !Number.isInteger(project.bpm) ||
        project.bpm < 40 ||
        project.bpm > 240
    ) {
        return false;
    }

    if (
        project.playbackMode !== "single" &&
        project.playbackMode !== "all"
    ) {
        return false;
    }

    if (
        !Number.isInteger(project.activeBar) ||
        project.activeBar < 0 ||
        project.activeBar >= TOTAL_BARS
    ) {
        return false;
    }

    return true;

}


// --------------------------------------------------
// SPREMANJE PROJEKTA U LOCAL STORAGE
// --------------------------------------------------

export function saveProject(projectData) {

    if (!projectData || !validateMatrices(projectData.matrices)) {

        console.error("Podaci projekta nisu ispravni.");

        return false;

    }

    const project = {

        version: 1,

        savedAt: new Date().toISOString(),

        matrices: projectData.matrices,

        bpm: projectData.bpm,

        playbackMode: projectData.playbackMode,

        activeBar: projectData.activeBar

    };

    if (!validateProject(project)) {

        console.error("Postavke projekta nisu ispravne.");

        return false;

    }

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(project)
        );

        console.log("Projekt je uspješno spremljen.");

        return true;

    } catch (error) {

        console.error("Greška pri spremanju projekta:", error);

        return false;

    }

}


// --------------------------------------------------
// UČITAVANJE PROJEKTA IZ LOCAL STORAGEA
// --------------------------------------------------

export function loadProject() {

    try {

        const savedProject = localStorage.getItem(STORAGE_KEY);

        if (!savedProject) {

            console.log("Nema spremljenog projekta.");

            return null;

        }

        const project = JSON.parse(savedProject);

        if (!validateProject(project)) {

            console.error("Spremljeni projekt nije ispravan.");

            return null;

        }

        console.log("Projekt je uspješno učitan.");

        return project;

    } catch (error) {

        console.error("Greška pri učitavanju projekta:", error);

        return null;

    }

}


// --------------------------------------------------
// PROVJERA POSTOJANJA SPREMLJENOG PROJEKTA
// --------------------------------------------------

export function hasSavedProject() {

    return localStorage.getItem(STORAGE_KEY) !== null;

}


// --------------------------------------------------
// BRISANJE SPREMLJENOG PROJEKTA
// --------------------------------------------------

export function deleteSavedProject() {

    localStorage.removeItem(STORAGE_KEY);

    console.log("Spremljeni projekt je obrisan.");

}


// --------------------------------------------------
// IZVOZ PROJEKTA U JSON DATOTEKU
// --------------------------------------------------

export function exportProjectFile(projectData) {

    const project = {

        version: 1,

        savedAt: new Date().toISOString(),

        matrices: projectData.matrices,

        bpm: projectData.bpm,

        playbackMode: projectData.playbackMode,

        activeBar: projectData.activeBar

    };

    // PROVJERA PODATAKA PRIJE IZVOZA
    if (!validateProject(project)) {

        console.error("Projekt nije ispravan za izvoz.");

        return false;

    }

    try {

        // PRETVARANJE PROJEKTA U JSON TEKST
        const jsonData = JSON.stringify(project, null, 4);

        // STVARANJE JSON DATOTEKE
        const blob = new Blob(
            [jsonData],
            { type: "application/json" }
        );

        // STVARANJE PRIVREMENE URL ADRESE
        const url = URL.createObjectURL(blob);

        // STVARANJE LINKA ZA PREUZIMANJE
        const downloadLink = document.createElement("a");

        downloadLink.href = url;

        // NAZIV PREUZETE DATOTEKE
        const date = new Date()
            .toISOString()
            .replace(/:/g, "-")
            .slice(0, 16);

        downloadLink.download = `MKM_projekt_${date}.json`;

        // POKRETANJE PREUZIMANJA
        document.body.appendChild(downloadLink);

        downloadLink.click();

        // UKLANJANJE PRIVREMENOG LINKA
        downloadLink.remove();

        URL.revokeObjectURL(url);

        console.log("JSON projekt je uspješno izvezen.");

        return true;

    } catch (error) {

        console.error("Greška pri izvozu projekta:", error);

        return false;

    }

}


// --------------------------------------------------
// UVOZ PROJEKTA IZ JSON DATOTEKE
// --------------------------------------------------

export async function importProjectFile(file) {

    if (!file) {

        console.error("Nije odabrana datoteka.");

        return null;

    }

    // PROVJERA EKSTENZIJE DATOTEKE
    if (!file.name.toLowerCase().endsWith(".json")) {

        console.error("Odabrana datoteka nije JSON datoteka.");

        return null;

    }

    try {

        // ČITANJE SADRŽAJA DATOTEKE
        const fileContent = await file.text();

        // PRETVARANJE JSON TEKSTA U JAVASCRIPT OBJEKT
        const project = JSON.parse(fileContent);

        // PROVJERA ISPRAVNOSTI PROJEKTA
        if (!validateProject(project)) {

            console.error("JSON datoteka ne sadrži ispravan MKM projekt.");

            return null;

        }

        console.log("JSON projekt je uspješno provjeren.");

        return project;

    } catch (error) {

        console.error("Greška pri uvozu JSON datoteke:", error);

        return null;

    }

}
