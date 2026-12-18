const form = document.getElementById("cardForm");
const subjectInput = document.getElementById("subject");
const questionInput = document.getElementById("question");
const answerInput = document.getElementById("answer");

const flashcard = document.getElementById("flashcard");
const cardSubject = document.getElementById("cardSubject");
const cardContent = document.getElementById("cardContent");
const cardCounter = document.getElementById("cardCounter");
const stats = document.getElementById("stats");
const subjectFilter = document.getElementById("subjectFilter");

let cards = JSON.parse(localStorage.getItem("studyCards")) || [];
let currentIndex = 0;
let showingAnswer = false;

function saveCards() {
  localStorage.setItem("studyCards", JSON.stringify(cards));
}

function getVisibleCards() {
  const filter = subjectFilter.value;

  return cards
    .map((card, index) => ({ ...card, originalIndex: index }))
    .filter(card => filter === "Todas" || card.subject === filter);
}

function updateSubjects() {
  const selected = subjectFilter.value;
  const subjects = [...new Set(cards.map(card => card.subject))];

  subjectFilter.innerHTML = '<option value="Todas">Todas las materias</option>';

  subjects.forEach(subject => {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    subjectFilter.appendChild(option);
  });

  subjectFilter.value = subjects.includes(selected) ? selected : "Todas";
}

function renderCard() {
  const visibleCards = getVisibleCards();

  if (currentIndex >= visibleCards.length) {
    currentIndex = 0;
  }

  if (visibleCards.length === 0) {
    flashcard.innerHTML = `
      <div class="empty">
        <h3>No hay tarjetas todavía</h3>
        <p>¡Crea tu primera tarjeta de estudio!</p>
      </div>
    `;
    cardCounter.textContent = "0 / 0";
    return;
  }

  const card = visibleCards[currentIndex];

  cardSubject.textContent = card.subject;
  cardContent.textContent = showingAnswer ? card.answer : card.question;
  cardCounter.textContent = `${currentIndex + 1} / ${visibleCards.length}`;

  flashcard.innerHTML = "";
  const heading = document.createElement("h3");
  heading.id = "cardSubject";
  heading.textContent = card.subject;

  const paragraph = document.createElement("p");
  paragraph.id = "cardContent";
  paragraph.textContent = showingAnswer ? card.answer : card.question;

  flashcard.append(heading, paragraph);

  updateStats();
}

function updateStats() {
  const learned = cards.filter(card => card.learned).length;

  stats.textContent =
    `Total de tarjetas: ${cards.length} | Aprendidas: ${learned}`;
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const subject = subjectInput.value.trim();
  const question = questionInput.value.trim();
  const answer = answerInput.value.trim();

  if (!subject || !question || !answer) {
    alert("Completa todos los campos.");
    return;
  }

  cards.push({
    subject,
    question,
    answer,
    learned: false
  });

  saveCards();
  form.reset();
  currentIndex = cards.length - 1;
  showingAnswer = false;

  updateSubjects();
  renderCard();

  alert("¡Tarjeta creada correctamente!");
});

function flipCard() {
  if (getVisibleCards().length === 0) return;

  showingAnswer = !showingAnswer;
  renderCard();
}

function nextCard() {
  const visibleCards = getVisibleCards();
  if (visibleCards.length === 0) return;

  currentIndex = (currentIndex + 1) % visibleCards.length;
  showingAnswer = false;
  renderCard();
}

function previousCard() {
  const visibleCards = getVisibleCards();
  if (visibleCards.length === 0) return;

  currentIndex =
    (currentIndex - 1 + visibleCards.length) % visibleCards.length;

  showingAnswer = false;
  renderCard();
}

function markLearned() {
  const visibleCards = getVisibleCards();
  if (visibleCards.length === 0) return;

  const card = cards[visibleCards[currentIndex].originalIndex];
  card.learned = !card.learned;

  saveCards();
  renderCard();
}

function deleteCard() {
  const visibleCards = getVisibleCards();
  if (visibleCards.length === 0) return;

  const card = visibleCards[currentIndex];

  if (!confirm("¿Seguro que quieres eliminar esta tarjeta?")) return;

  cards.splice(card.originalIndex, 1);
  currentIndex = 0;

  saveCards();
  updateSubjects();
  renderCard();
}

subjectFilter.addEventListener("change", function() {
  currentIndex = 0;
  showingAnswer = false;
  renderCard();
});

updateSubjects();
renderCard();