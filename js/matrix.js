
// POVEZIVANJE SA SUSTAVOM ZVUKA
import { playNote } from "./piano.js";

// POSTAVKE MATRICE
const ROWS = 49;
const COLUMNS = 16;
const TOTAL_BARS = 4;
const FIRST_NOTE = 84;

// NAZIVI NOTA
const NOTE_NAMES = [
    "C", "C#", "D", "D#", "E", "F",
    "F#", "G", "G#", "A", "A#", "B"
];

// CRNE TIPKE KLAVIRA
const BLACK_KEYS = [1, 3, 6, 8, 10];

// STVARANJE PRAZNE MATRICE
function createEmptyMatrix() {
    return Array.from(
        { length: ROWS },
        () => Array(COLUMNS).fill(0)
    );
}

// MATRICE ZA SVA ČETIRI TAKTA
let matrixData = Array.from(
    { length: TOTAL_BARS },
    () => createEmptyMatrix()
);

// TRENUTAČNO ODABRANI TAKT
let activeBar = 0;

// SLANJE PODATAKA MATRIČNOM LABORATORIJU
function notifyMatrixChange() {
    document.dispatchEvent(
        new CustomEvent("matrixchange", {
            detail: {
                matrix: matrixData[activeBar].map(row => [...row]),
                barIndex: activeBar
            }
        })
    );
}

// FUNKCIJA ZA DOBIVANJE NAZIVA NOTE
function getNoteName(midiNumber) {
    const noteIndex = midiNumber % 12;
    const octave = Math.floor(midiNumber / 12) - 1;

    return NOTE_NAMES[noteIndex] + octave;
}

// PROVJERA CRNE TIPKE
function isBlackKey(midiNumber) {
    return BLACK_KEYS.includes(midiNumber % 12);
}

// UKLJUČIVANJE I ISKLJUČIVANJE NOTE
function toggleCell(cell, row, column) {
    const currentMatrix = matrixData[activeBar];

    const isActive = currentMatrix[row][column] === 1;

    currentMatrix[row][column] = isActive ? 0 : 1;

    cell.classList.toggle("active", !isActive);

    cell.setAttribute("aria-pressed", String(!isActive));

    if (!isActive) {
        const midiNumber = FIRST_NOTE - row;
        playNote(midiNumber);
    }

    notifyMatrixChange();
}

// PRIKAZIVANJE MATRICE
function renderMatrix() {
    const noteLabels = document.getElementById("noteLabels");
    const pianoGrid = document.getElementById("pianoGrid");

    if (!noteLabels || !pianoGrid) {
        console.error("Nije pronađeno područje klavirske matrice.");
        return;
    }

    noteLabels.innerHTML = "";
    pianoGrid.innerHTML = "";

    const currentMatrix = matrixData[activeBar];

    for (let row = 0; row < ROWS; row++) {
        const midiNumber = FIRST_NOTE - row;
        const noteName = getNoteName(midiNumber);

        const label = document.createElement("div");

        label.classList.add("note-label");

        label.classList.add(
            isBlackKey(midiNumber) ? "black-key" : "white-key"
        );

        label.textContent = noteName;
        label.dataset.note = noteName;

        noteLabels.appendChild(label);

        for (let column = 0; column < COLUMNS; column++) {
            const cell = document.createElement("div");

            cell.classList.add("note-cell");

            cell.dataset.row = row;
            cell.dataset.column = column;
            cell.dataset.note = noteName;
            cell.dataset.midi = midiNumber;

            const isActive = currentMatrix[row][column] === 1;

            cell.classList.toggle("active", isActive);

            cell.setAttribute("role", "button");
            cell.setAttribute("tabindex", "0");
            cell.setAttribute("aria-pressed", String(isActive));

            cell.setAttribute(
                "aria-label",
                `${noteName}, vremenski korak ${column + 1}`
            );

            cell.addEventListener("click", () => {
                toggleCell(cell, row, column);
            });

            cell.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleCell(cell, row, column);
                }
            });

            pianoGrid.appendChild(cell);
        }
    }
}

// STVARANJE KLAVIRSKE MATRICE
export function createMatrix() {
    matrixData = Array.from(
        { length: TOTAL_BARS },
        () => createEmptyMatrix()
    );

    activeBar = 0;

    renderMatrix();
    notifyMatrixChange();

    console.log("Matrice za četiri takta su stvorene.");
}

// PROMJENA PRIKAZANOG TAKTA
export function setMatrixBar(barIndex) {
    if (
        !Number.isInteger(barIndex) ||
        barIndex < 0 ||
        barIndex >= TOTAL_BARS
    ) {
        return;
    }

    activeBar = barIndex;

    renderMatrix();
    notifyMatrixChange();
}

// DOHVAT PODATAKA TRENUTAČNOG TAKTA
export function getMatrixData() {
    return matrixData[activeBar].map(row => [...row]);
}

// DOHVAT SVIH MATRICA
export function getAllMatrixData() {
    return matrixData.map(matrix =>
        matrix.map(row => [...row])
    );
}

// POSTAVLJANJE SVIH ČETIRIJU MATRICA
export function setAllMatrixData(newMatrices) {
    if (!Array.isArray(newMatrices) || newMatrices.length !== TOTAL_BARS) {
        console.error("Podaci moraju sadržavati četiri matrice.");
        return false;
    }

    for (const matrix of newMatrices) {
        if (!Array.isArray(matrix) || matrix.length !== ROWS) {
            console.error("Matrica mora imati 49 redaka.");
            return false;
        }

        for (const row of matrix) {
            if (!Array.isArray(row) || row.length !== COLUMNS) {
                console.error("Svaki redak mora imati 16 elemenata.");
                return false;
            }

            for (const cell of row) {
                if (cell !== 0 && cell !== 1) {
                    console.error("Elementi matrice moraju biti 0 ili 1.");
                    return false;
                }
            }
        }
    }

    // KOPIRANJE SPREMLJENIH PODATAKA
    matrixData = newMatrices.map(matrix =>
        matrix.map(row => [...row])
    );

    // OSVJEŽAVANJE PRIKAZA
    renderMatrix();
    notifyMatrixChange();

    console.log("Sve četiri matrice uspješno su učitane.");

    return true;
}
