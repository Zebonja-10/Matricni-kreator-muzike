
// POSTAVKE MATRIČNOG LABORATORIJA
const ROWS = 49;
const COLUMNS = 16;
const TOTAL_ELEMENTS = ROWS * COLUMNS;

// DOHVAT ELEMENATA HTML-A
function getElements() {
    return {
        matrixName: document.querySelector(".matrix-info strong"),
        matrixDimensions: document.querySelector(".matrix-dimensions span"),
        matrixPreview: document.querySelector(".matrix-preview"),
        matrixDescription: document.querySelector(".matrix-description")
    };
}

// BROJANJE AKTIVNIH ELEMENATA
function countActiveElements(matrix) {
    let count = 0;

    for (let row = 0; row < matrix.length; row++) {
        for (let column = 0; column < matrix[row].length; column++) {
            if (matrix[row][column] === 1) {
                count++;
            }
        }
    }

    return count;
}

// STVARANJE VIZUALNOG PREGLEDA MATRICE
function renderMatrixPreview(matrix, container) {
    container.innerHTML = "";

    const heading = document.createElement("p");
    heading.textContent = "PREGLED MATRICE";

    container.appendChild(heading);

    const previewGrid = document.createElement("div");
    previewGrid.classList.add("matrix-mini-grid");

    for (let row = 0; row < ROWS; row++) {
        for (let column = 0; column < COLUMNS; column++) {
            const cell = document.createElement("div");

            cell.classList.add("matrix-mini-cell");

            if (matrix[row][column] === 1) {
                cell.classList.add("active");
            }

            previewGrid.appendChild(cell);
        }
    }

    container.appendChild(previewGrid);
}

// STVARANJE TRAKE POPUNJENOSTI
function renderFillBar(fillPercentage, container) {
    const wrapper = document.createElement("div");
    wrapper.classList.add("matrix-fill-wrapper");

    const heading = document.createElement("div");
    heading.classList.add("matrix-fill-heading");

    const label = document.createElement("span");
    label.textContent = "POPUNJENOST MATRICE";

    const percentage = document.createElement("strong");
    percentage.textContent = `${fillPercentage}%`;

    heading.appendChild(label);
    heading.appendChild(percentage);

    const track = document.createElement("div");
    track.classList.add("matrix-fill-track");

    const fill = document.createElement("div");
    fill.classList.add("matrix-fill-progress");

    fill.style.width = `${fillPercentage}%`;

    track.appendChild(fill);

    wrapper.appendChild(heading);
    wrapper.appendChild(track);

    container.appendChild(wrapper);
}

// AŽURIRANJE STATISTIKE MATRICE
function updateDescription(matrix, elements) {
    const activeCount = countActiveElements(matrix);
    const emptyCount = TOTAL_ELEMENTS - activeCount;

    const fillPercentage = (
        activeCount / TOTAL_ELEMENTS * 100
    ).toFixed(2);

    elements.matrixDescription.innerHTML = "";

    const descriptions = [
        `REDCI: ${ROWS}`,
        `STUPCI: ${COLUMNS}`,
        `UKUPNO ELEMENATA: ${TOTAL_ELEMENTS}`,
        `UKLJUČENE NOTE: ${activeCount}`,
        `PRAZNI ELEMENTI: ${emptyCount}`,
        `INSTRUMENT: KLAVIR`
    ];

    descriptions.forEach(description => {
        const paragraph = document.createElement("p");
        paragraph.textContent = description;

        elements.matrixDescription.appendChild(paragraph);
    });

    renderFillBar(fillPercentage, elements.matrixDescription);
}

// GLAVNA FUNKCIJA ZA AŽURIRANJE LABORATORIJA
export function updateMatrixLab(matrix, barIndex) {
    const elements = getElements();

    if (
        !elements.matrixName ||
        !elements.matrixDimensions ||
        !elements.matrixPreview ||
        !elements.matrixDescription
    ) {
        console.error("Nisu pronađeni elementi matričnog laboratorija.");
        return;
    }

    elements.matrixName.textContent = `M${barIndex + 1}`;

    elements.matrixDimensions.textContent = `${ROWS} × ${COLUMNS}`;

    renderMatrixPreview(matrix, elements.matrixPreview);

    updateDescription(matrix, elements);
}
