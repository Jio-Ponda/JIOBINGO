// ========================================
// STATE
// ========================================
const defaultTexts = Array(9).fill('texte modifiable');

let state = {
    texts: [...defaultTexts],
    validated: Array(9).fill(false),
    colorValide:    { h: 280, l: 55, s: 80 },
    colorNonValide: { h: 280, l: 35, s: 60 },
    colorFond:      { h: 0,   l: 85, s: 40 },
    textColor: 'white'
};

// Chargement sauvegarde
const saved = localStorage.getItem('bingoState');
if (saved) state = JSON.parse(saved);

function saveState() {
    localStorage.setItem('bingoState', JSON.stringify(state));
}

function hslString(h, s, l) {
    return `hsl(${h}, ${s}%, ${l}%)`;
}

// ========================================
// DOM
// ========================================
const bingoGrid        = document.getElementById('bingoGrid');
const bingoContainer   = document.getElementById('bingoContainer');
const resetBtn         = document.getElementById('btnReset');
const wheelBtn         = document.getElementById('wheelBtn');
const overlay          = document.getElementById('overlay');
const sidePanel        = document.getElementById('sidePanel');

const btnCouleurCases  = document.getElementById('btnCouleurCases');
const btnCouleurFond   = document.getElementById('btnCouleurFond');
const btnChangerCases  = document.getElementById('btnChangerCases');

const popupCasesOverlay = document.getElementById('popupCasesOverlay');
const popupFondOverlay  = document.getElementById('popupFondOverlay');

const hueValide        = document.getElementById('hueValide');
const lightValide      = document.getElementById('lightValide');
const hueNonValide     = document.getElementById('hueNonValide');
const lightNonValide   = document.getElementById('lightNonValide');
const previewValide    = document.getElementById('previewValide');
const previewNonValide = document.getElementById('previewNonValide');
const applyCases       = document.getElementById('applyCases');
const closeCases       = document.getElementById('closeCases');

const hueFond          = document.getElementById('hueFond');
const lightFond        = document.getElementById('lightFond');
const previewFond      = document.getElementById('previewFond');
const applyFond        = document.getElementById('applyFond');
const closeFond        = document.getElementById('closeFond');
const satValide      = document.getElementById('satValide');
const satNonValide   = document.getElementById('satNonValide');
const satFond        = document.getElementById('satFond');

const popupTexteOverlay = document.getElementById('popupTexteOverlay');
const closeTexte        = document.getElementById('closeTexte');
const btnCouleurTexte   = document.getElementById('btnCouleurTexte');
const btnTexteWhite     = document.getElementById('btnTexteWhite');
const btnTexteBlack     = document.getElementById('btnTexteBlack');
const previewTexte      = document.getElementById('previewTexte');
const applyTexte        = document.getElementById('applyTexte');
const btnTerminer       = document.getElementById('btnTerminer');

// ========================================
// GRILLE
// ========================================
function buildGrid() {
    bingoGrid.innerHTML = '';
    state.texts.forEach((text, i) => {
        const cell = document.createElement('div');
        cell.className = 'bingo-cell';
        cell.dataset.index = i;

        const span = document.createElement('span');
        span.textContent = text;
        // FIX 4 — désactive le double-clic natif sur le texte
        span.style.pointerEvents = 'none';
        span.style.userSelect = 'none';

        cell.appendChild(span);
        applyCellColor(cell, state.validated[i]);
        applyTextColor(cell);

        // FIX 3 — un seul clic = valider, impossible de dévalider
        cell.addEventListener('click', () => {
            if (cell.classList.contains('edit-mode')) return;
            if (state.validated[i]) return; // déjà validé, on bloque
            state.validated[i] = true;
            applyCellColor(cell, true);
            saveState();
            checkBingo()
        });

        bingoGrid.appendChild(cell);
    });
}

function applyButtonColors() {
    const color = hslString(state.colorValide.h, state.colorValide.s, state.colorValide.l);
    const shadow = `0 6px 20px ${hslString(state.colorValide.h, state.colorValide.s, Math.max(state.colorValide.l - 15, 0))}`;
    
    resetBtn.style.backgroundColor = color;
    resetBtn.style.boxShadow = shadow;
    btnTerminer.style.backgroundColor = color;
    btnCouleurCases.style.backgroundColor = color;
    btnCouleurFond.style.backgroundColor = color;
    btnCouleurTexte.style.backgroundColor = color;
    btnChangerCases.style.backgroundColor = color;

    const textCol = state.textColor;
    btnCouleurCases.style.color = textCol;
    btnCouleurFond.style.color = textCol;
    btnCouleurTexte.style.color = textCol;
    btnChangerCases.style.color = textCol;

    resetBtn.style.opacity = '1';
}

function applyCellColor(cell, isValidated) {
    if (isValidated) {
        cell.style.backgroundColor = hslString(
            state.colorValide.h, state.colorValide.s, state.colorValide.l);
        cell.classList.add('validated');
    } else {
        cell.style.backgroundColor = hslString(
            state.colorNonValide.h, state.colorNonValide.s, state.colorNonValide.l);
        cell.classList.remove('validated');
    }
}

function applyAllCellColors() {
    const cells = bingoGrid.querySelectorAll('.bingo-cell');
    cells.forEach((cell, i) => {
        applyCellColor(cell, state.validated[i]);
    });
}

function checkBingo() {
    const lines = [
        [0,1,2], [3,4,5], [6,7,8],   // lignes
        [0,3,6], [1,4,7], [2,5,8],   // colonnes
        [0,4,8], [2,4,6]             // diagonales
    ];

    const cells = bingoGrid.querySelectorAll('.bingo-cell');

    cells.forEach(cell => cell.classList.remove('bingo-line'));

    lines.forEach(line => {
        const allValidated = line.every(i => state.validated[i]);
        if (allValidated) {
            line.forEach(i => {
                cells[i].classList.remove('bingo-line');
                void cells[i].offsetWidth; // force le reflow ici !
                cells[i].classList.add('bingo-line');
            });
        }
    });
}

function applyFondColor() {
    bingoContainer.style.backgroundColor =
        hslString(state.colorFond.h, state.colorFond.s, state.colorFond.l);
}

// ========================================
// RESET
// ========================================
resetBtn.addEventListener('click', () => {
    state.validated = Array(9).fill(false);
    saveState();
    applyButtonColors()
    applyAllCellColors();
    checkBingo()
});

// ========================================
// VOLET LATÉRAL
// ========================================
wheelBtn.addEventListener('click', () => {
    const isOpen = sidePanel.classList.contains('open');

    wheelBtn.classList.remove('spinning', 'spinning-reverse');
    void wheelBtn.offsetWidth; // reflow

    if (isOpen) {
        wheelBtn.classList.add('spinning-reverse');
        sidePanel.classList.remove('open');
        overlay.classList.remove('active');
    } else {
        wheelBtn.classList.add('spinning');
        sidePanel.classList.add('open');
        overlay.classList.add('active');
    }

});

overlay.addEventListener('click', () => {
    sidePanel.classList.remove('open');
    overlay.classList.remove('active');
    closeAllPopups();
});

// ========================================
// SLIDER LUMINOSITÉ : fond dégradé dynamique
// ========================================
function updateLightSliderBg(slider, hue, sat) {
    slider.style.background =
        `linear-gradient(to right, hsl(${hue},${sat}%,15%), hsl(${hue},${sat}%,50%), hsl(${hue},${sat}%,88%))`;
}

function updateSatSliderBg(slider, hue, light) {
    slider.style.background =
        `linear-gradient(to right, hsl(${hue},0%,${light}%), hsl(${hue},100%,${light}%))`;
}

// ========================================
// POP-UP : COULEUR DES CASES
// ========================================
function openPopupCases() {
    sidePanel.classList.remove('open');
    overlay.classList.remove('active');

    hueValide.value   = state.colorValide.h;
    lightValide.value = state.colorValide.l;
    satValide.value   = state.colorValide.s;
    hueNonValide.value   = state.colorNonValide.h;
    lightNonValide.value = state.colorNonValide.l;
    satNonValide.value   = state.colorNonValide.s;

    updateLightSliderBg(lightValide, hueValide.value, satValide.value);
    updateLightSliderBg(lightNonValide, hueNonValide.value, satNonValide.value);
    updateSatSliderBg(satValide, hueValide.value, lightValide.value);
    updateSatSliderBg(satNonValide, hueNonValide.value, lightNonValide.value);
    updatePreviewCases();

    popupCasesOverlay.classList.add('active');
}

function updatePreviewCases() {
    previewValide.style.backgroundColor =
        hslString(parseInt(hueValide.value), parseInt(satValide.value), parseInt(lightValide.value));
    previewNonValide.style.backgroundColor =
        hslString(parseInt(hueNonValide.value), parseInt(satNonValide.value), parseInt(lightNonValide.value));
}

hueValide.addEventListener('input', () => {
    updateLightSliderBg(lightValide, hueValide.value, satValide.value);
    updateSatSliderBg(satValide, hueValide.value, lightValide.value);
    updatePreviewCases();
});
lightValide.addEventListener('input', () => {
    updateSatSliderBg(satValide, hueValide.value, lightValide.value);
    updatePreviewCases();
});
satValide.addEventListener('input', () => {
    updateLightSliderBg(lightValide, hueValide.value, satValide.value);
    updatePreviewCases();
});

hueNonValide.addEventListener('input', () => {
    updateLightSliderBg(lightNonValide, hueNonValide.value, satNonValide.value);
    updateSatSliderBg(satNonValide, hueNonValide.value, lightNonValide.value);
    updatePreviewCases();
});
lightNonValide.addEventListener('input', () => {
    updateSatSliderBg(satNonValide, hueNonValide.value, lightNonValide.value);
    updatePreviewCases();
});
satNonValide.addEventListener('input', () => {
    updateLightSliderBg(lightNonValide, hueNonValide.value, satNonValide.value);
    updatePreviewCases();
});

applyCases.addEventListener('click', () => {
    state.colorValide    = { h: parseInt(hueValide.value),
                             l: parseInt(lightValide.value),
                             s: parseInt(satValide.value) };
    state.colorNonValide = { h: parseInt(hueNonValide.value),
                             l: parseInt(lightNonValide.value),
                             s: parseInt(satNonValide.value) };
    saveState();
    applyButtonColors()
    applyAllCellColors();
    closeAllPopups();
});

closeCases.addEventListener('click', closeAllPopups);
btnCouleurCases.addEventListener('click', openPopupCases);

// ========================================
// POP-UP : COULEUR DU FOND
// ========================================
function openPopupFond() {
    sidePanel.classList.remove('open');
    overlay.classList.remove('active');

    hueFond.value   = state.colorFond.h;
    lightFond.value = state.colorFond.l;
    satFond.value   = state.colorFond.s;

    updateLightSliderBg(lightFond, hueFond.value, satFond.value);
    updateSatSliderBg(satFond, hueFond.value, lightFond.value);
    updatePreviewFond();

    popupFondOverlay.classList.add('active');
}

function updatePreviewFond() {
    previewFond.style.backgroundColor =
        hslString(parseInt(hueFond.value), parseInt(satFond.value), parseInt(lightFond.value));
}

hueFond.addEventListener('input', () => {
    updateLightSliderBg(lightFond, hueFond.value, satFond.value);
    updateSatSliderBg(satFond, hueFond.value, lightFond.value);
    updatePreviewFond();
});
lightFond.addEventListener('input', () => {
    updateSatSliderBg(satFond, hueFond.value, lightFond.value);
    updatePreviewFond();
});
satFond.addEventListener('input', () => {
    updateLightSliderBg(lightFond, hueFond.value, satFond.value);
    updatePreviewFond();
});

applyFond.addEventListener('click', () => {
    state.colorFond = { h: parseInt(hueFond.value),
                        l: parseInt(lightFond.value),
                        s: parseInt(satFond.value) };
    saveState();
    applyFondColor();
    closeAllPopups();
});

closeFond.addEventListener('click', closeAllPopups);
btnCouleurFond.addEventListener('click', openPopupFond);

// ========================================
// POPUP : COULEUR DU TEXTE
// ========================================
function applyTextColor(cell) {
    cell.style.color = state.textColor === 'white' ? '#ffffff' : '#111111';
}

function applyAllTextColors() {
    bingoGrid.querySelectorAll('.bingo-cell').forEach(cell => applyTextColor(cell));
}

let tempTextColor = 'white';

function openPopupTexte() {
    sidePanel.classList.remove('open');
    overlay.classList.remove('active');

    tempTextColor = state.textColor;
    updateTextePreview();
    popupTexteOverlay.classList.add('active');
}

function updateTextePreview() {
    if (tempTextColor === 'white') {
        previewTexte.style.backgroundColor = '#333';
        previewTexte.style.color = '#ffffff';
        btnTexteWhite.style.borderColor = '#8b00ff';
        btnTexteBlack.style.borderColor = '#ddd';
    } else {
        previewTexte.style.backgroundColor = '#eee';
        previewTexte.style.color = '#111111';
        btnTexteWhite.style.borderColor = '#ddd';
        btnTexteBlack.style.borderColor = '#8b00ff';
    }
}

btnTexteWhite.addEventListener('click', () => {
    tempTextColor = 'white';
    updateTextePreview();
});

btnTexteBlack.addEventListener('click', () => {
    tempTextColor = 'black';
    updateTextePreview();
});

applyTexte.addEventListener('click', () => {
    state.textColor = tempTextColor;
    saveState();
    applyButtonColors()
    applyAllTextColors();
    closeAllPopups();
});

closeTexte.addEventListener('click', closeAllPopups);
btnCouleurTexte.addEventListener('click', openPopupTexte);

popupTexteOverlay.addEventListener('click', (e) => {
    if (e.target === popupTexteOverlay) closeAllPopups();
});
// ========================================
// FERMER POPUPS
// ========================================
function closeAllPopups() {
    popupCasesOverlay.classList.remove('active');
    popupFondOverlay.classList.remove('active');
    popupTexteOverlay.classList.remove('active');
}

// ========================================
// MODE EDITION GLOBAL
// ========================================
let editModeActive = false;

btnChangerCases.addEventListener('click', () => {
    sidePanel.classList.remove('open');
    overlay.classList.remove('active');
    enterGlobalEditMode();
});

function enterGlobalEditMode() {
    editModeActive = true;
    const cells = bingoGrid.querySelectorAll('.bingo-cell');
    cells.forEach((cell, i) => {
        cell.classList.add('edit-mode');
        const currentText = state.texts[i];
        cell.innerHTML = '';

        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'cell-input';
        input.dataset.index = i;

        input.addEventListener('click', (e) => e.stopPropagation());
        input.addEventListener('input', () => {
            state.texts[i] = input.value;
        });

        cell.appendChild(input);
        applyTextColor(cell);
    });

    btnReset.style.display = 'none';
    btnTerminer.style.display = 'flex';
}

function exitGlobalEditMode() {
    editModeActive = false;
    const inputs = bingoGrid.querySelectorAll('.cell-input');
    inputs.forEach((input, i) => {
        state.texts[i] = input.value.trim() || 'texte modifiable';
    });
    saveState();
    buildGrid();

    btnTerminer.style.display = 'none';
    btnReset.style.display = 'flex';
}

btnTerminer.addEventListener('click', () => {
    exitGlobalEditMode();
});
// ========================================
// INIT
// ========================================
applyFondColor()
applyButtonColors()
buildGrid();
