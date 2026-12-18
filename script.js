const STORAGE_KEY = "mi-estudio-tarjetas";

let cards = [];
let currentIndex = 0;
let flipped = false;

const subjectInput = document.getElementById("subject");
const questionInput = document.getElementById("question");
const answerInput = document.getElementById("answer");
const addButton = document.getElementById("addButton");
const messageEl = document.getElementById("message");
const filterSelect = document.getElementById("filter");
const flashcard = document.getElementById("flashcard");
const cardLabel = document.getElementById("cardLabel");
const cardContent = document.getElementById("cardContent");
const positionEl = document.getElementById("position");
const previousButton = document.getElementById("previous");
const nextButton = document.getElementById("next");
const learnedButton = document.getElementById("learned");
const deleteButton = document.getElementById("delete");
const totalCardsEl = document.getElementById("totalCards");
const totalSubjectsEl = document.getElementById("totalSubjects");

function loadCards() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        cards = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(cards)) cards = [];
    } catch {
        cards = [];
    }
}

function saveCards() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
}

function visibleCards() {
    const filter = filterSelect.value;
    if (filter === "all") return cards;
    return cards.filter((card) => card.subject === filter);
}

function showMessage(text) {
    messageEl.textContent = text;
    setTimeout(() => {
        messageEl.textContent = "";
    }, 3000);
}

function updateStats() {
    totalCardsEl.textContent = cards.length;
    totalSubjectsEl.textContent = new Set(cards.map((c) => c.subject)).size;
}

function updateFilter() {
    const current = filterSelect.value;
    const subjects = [...new Set(cards.map((c) => c.subject))].sort();
    filterSelect.innerHTML = '<option value="all">Todas las materias</option>';
    for (const subject of subjects) {
        const option = document.createElement("option");
        option.value = subject;
        option.textContent = subject;
        filterSelect.appendChild(option);
    }
    if (subjects.includes(current)) {
        filterSelect.value = current;
    } else {
        filterSelect.value = "all";
    }
}

function render() {
    const list = visibleCards();

    if (currentIndex >= list.length) currentIndex = list.length - 1;
    if (currentIndex < 0) currentIndex = 0;

    flipped = false;
    flashcard.classList.remove("flipped");

    if (list.length === 0) {
        cardLabel.textContent = "PREGUNTA";
        cardContent.textContent = "Todavía no tienes tarjetas";
        positionEl.textContent = "0 / 0";
    } else {
        const card = list[currentIndex];
        cardLabel.textContent = "PREGUNTA";
        cardContent.textContent = card.question;
        positionEl.textContent = `${currentIndex + 1} / ${list.length}`;
    }

    previousButton.disabled = currentIndex <= 0;
    nextButton.disabled = currentIndex >= list.length - 1;
    const hasCard = list.length > 0;
    learnedButton.disabled = !hasCard;
    deleteButton.disabled = !hasCard;

    updateStats();
}

function getSubject() {
    const value = subjectInput.value.trim();
    return value || "General";
}

addButton.addEventListener("click", () => {
    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();

    if (!question || !answer) {
        showMessage("Escribe la pregunta y la respuesta.");
        return;
    }

    cards.push({
        subject: getSubject(),
        question: question,
        answer: answer,
        learned: false,
    });
    saveCards();
    subjectInput.value = "";
    questionInput.value = "";
    answerInput.value = "";
    updateFilter();
    currentIndex = visibleCards().length - 1;
    render();
    showMessage("¡Tarjeta creada!");
});

filterSelect.addEventListener("change", () => {
    currentIndex = 0;
    render();
});

flashcard.addEventListener("click", () => {
    const list = visibleCards();
    if (list.length === 0) return;
    flipped = !flipped;
    const card = list[currentIndex];
    if (flipped) {
        flashcard.classList.add("flipped");
        cardLabel.textContent = "RESPUESTA";
        cardContent.textContent = card.answer;
    } else {
        flashcard.classList.remove("flipped");
        cardLabel.textContent = "PREGUNTA";
        cardContent.textContent = card.question;
    }
});

previousButton.addEventListener("click", () => {
    if (currentIndex > 0) {
        currentIndex--;
        render();
    }
});

nextButton.addEventListener("click", () => {
    if (currentIndex < visibleCards().length - 1) {
        currentIndex++;
        render();
    }
});

learnedButton.addEventListener("click", () => {
    const list = visibleCards();
    if (list.length === 0) return;
    const card = list[currentIndex];
    card.learned = true;
    saveCards();
    showMessage("¡Bien! Marcaste la tarjeta como aprendida.");
});

deleteButton.addEventListener("click", () => {
    const list = visibleCards();
    if (list.length === 0) return;
    const card = list[currentIndex];
    const globalIndex = cards.indexOf(card);
    if (globalIndex !== -1) cards.splice(globalIndex, 1);
    saveCards();
    updateFilter();
    render();
    showMessage("Tarjeta eliminada.");
});

loadCards();
updateFilter();
render();
