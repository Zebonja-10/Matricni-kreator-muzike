
// POSTAVKE VREMENSKE CRTE

const TOTAL_BARS = 4;

let activeBar = 0;


// DOHVAT ELEMENATA VREMENSKE CRTE

function getTimelineBars() {

    return document.querySelectorAll(".timeline-bar");

}


// OZNAČAVANJE AKTIVNOG TAKTA

function updateActiveBar() {

    const bars = getTimelineBars();

    bars.forEach((bar, index) => {

        const isActive = index === activeBar;

        bar.classList.toggle("active", isActive);

        bar.setAttribute("aria-pressed", String(isActive));

    });

}


// ODABIR I PONIŠTAVANJE ODABIRA TAKTA

function selectBar(index) {

    if (index < 0 || index >= TOTAL_BARS) {

        return;

    }

    // AKO JE TAKT VEĆ ODABRAN, PONIŠTI ODABIR

    if (activeBar === index) {

        activeBar = -1;

    } else {

        activeBar = index;

    }

    updateActiveBar();

}


// POKRETANJE VREMENSKE CRTE

export function createTimeline() {

    const bars = getTimelineBars();

    if (bars.length === 0) {

        console.error("Nisu pronađeni taktovi vremenske crte.");

        return;

    }

    bars.forEach((bar, index) => {

        bar.textContent = `TAKT ${index + 1}`;

        bar.setAttribute("role", "button");

        bar.setAttribute("tabindex", "0");

        bar.addEventListener("click", () => {

            selectBar(index);

        });

        bar.addEventListener("keydown", (event) => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                selectBar(index);

            }

        });

    });

    updateActiveBar();

    console.log("Vremenska crta je uspješno stvorena.");

}


// DOHVAT TRENUTAČNO ODABRANOG TAKTA

export function getActiveBar() {

    return activeBar;

}


// PROGRAMSKI ODABIR TAKTA

export function setActiveBar(index) {

    if (index >= 0 && index < TOTAL_BARS) {

        activeBar = index;

        updateActiveBar();

    }

}
