
const quizQuestions = [
  {
    id: 1,
    category: "HTML",
    question: "Which HTML5 element is specifically designed to contain navigation links?",
    options: [
      "<navigation>",
      "<nav>",
      "<links>",
      "<menu-bar>"
    ],
    correctAnswer: 1,
    explanation: "The <nav> element is the semantic HTML5 tag intended for major blocks of navigation links."
  },
  {
    id: 2,
    category: "CSS",
    question: "Which CSS property is used to align flex items along the main axis in Flexbox?",
    options: [
      "align-items",
      "align-content",
      "justify-content",
      "place-items"
    ],
    correctAnswer: 2,
    explanation: "'justify-content' aligns items along the main axis, while 'align-items' aligns them along the cross axis."
  },
  {
    id: 3,
    category: "JavaScript",
    question: "What is the result of evaluating 'typeof null' in modern JavaScript?",
    options: [
      "\"null\"",
      "\"undefined\"",
      "\"object\"",
      "\"boolean\""
    ],
    correctAnswer: 2,
    explanation: "In JavaScript, 'typeof null' returns 'object'. This is a historical bug in the language that has been preserved for backward compatibility."
  },
  {
    id: 4,
    category: "HTML",
    question: "How do you open a hyperlink in a new browser tab or window?",
    options: [
      "<a href=\"url\" target=\"_blank\">",
      "<a href=\"url\" target=\"new\">",
      "<a href=\"url\" window=\"_blank\">",
      "<a href=\"url\" open=\"tab\">"
    ],
    correctAnswer: 0,
    explanation: "Setting the 'target' attribute to '_blank' tells the browser to open the linked document in a new tab or window."
  },
  {
    id: 5,
    category: "CSS",
    question: "Which 'box-sizing' value ensures that padding and borders are included in an element's total width and height?",
    options: [
      "content-box",
      "border-box",
      "padding-box",
      "inherit-box"
    ],
    correctAnswer: 1,
    explanation: "'box-sizing: border-box' forces the browser to calculate width and height including padding and border."
  },
  {
    id: 6,
    category: "JavaScript",
    question: "Which method creates a new array populated with the results of calling a provided function on every element?",
    options: [
      "Array.prototype.filter()",
      "Array.prototype.forEach()",
      "Array.prototype.map()",
      "Array.prototype.reduce()"
    ],
    correctAnswer: 2,
    explanation: "'map()' creates a brand new array with transformed elements, whereas 'forEach()' simply iterates without returning a new array."
  }
];


// 2. STATE MANAGEMENT
const TIME_PER_QUESTION = 15; // in seconds

let currentQuestionIndex = 0;
let score = 0;
let timeLeft = TIME_PER_QUESTION;
let timerId = null;
let isAnswered = false;
let userResponses = [];


// 3. DOM ELEMENTS

const screens = {
  start: document.getElementById("start-screen"),
  quiz: document.getElementById("quiz-screen"),
  result: document.getElementById("result-screen")
};

// Quiz controls
const startBtn = document.getElementById("start-btn");
const nextBtn = document.getElementById("next-btn");
const restartBtn = document.getElementById("restart-btn");
const toggleReviewBtn = document.getElementById("toggle-review-btn");

// Quiz display components
const currentQNumEl = document.getElementById("current-q-num");
const totalQNumEl = document.getElementById("total-q-num");
const timeLeftEl = document.getElementById("time-left");
const timerBadgeEl = document.getElementById("timer-badge");
const progressBarFill = document.getElementById("progress-bar-fill");
const categoryTagEl = document.getElementById("question-category");
const questionTextEl = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const explanationBox = document.getElementById("explanation-box");
const explanationTitle = document.getElementById("explanation-title");
const explanationText = document.getElementById("explanation-text");
const liveScoreEl = document.getElementById("live-score");

// Result display components
const resultBadgeIcon = document.getElementById("result-badge-icon");
const resultTitle = document.getElementById("result-title");
const resultMessage = document.getElementById("result-message");
const finalPercentageEl = document.getElementById("final-percentage");
const summaryTotalEl = document.getElementById("summary-total");
const summaryCorrectEl = document.getElementById("summary-correct");
const summaryWrongEl = document.getElementById("summary-wrong");
const reviewContainer = document.getElementById("review-container");



// 4. SCREEN SWITCHING HELPER

function switchScreen(targetScreen) {
  Object.values(screens).forEach(screen => screen.classList.remove("active"));
  targetScreen.classList.add("active");
}


// 5. TIMER CONTROLLERS

function startTimer() {
  clearInterval(timerId);
  timeLeft = TIME_PER_QUESTION;
  timeLeftEl.textContent = timeLeft;
  timerBadgeEl.classList.remove("warning");

  timerId = setInterval(() => {
    timeLeft--;
    timeLeftEl.textContent = timeLeft;

    // Warning animation when 5 seconds remain
    if (timeLeft <= 5) {
      timerBadgeEl.classList.add("warning");
    }

    // Time ran out
    if (timeLeft <= 0) {
      clearInterval(timerId);
      handleTimeout();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerId);
}


// 6. QUESTION ENGINE
function loadQuestion() {
  isAnswered = false;
  const currentQ = quizQuestions[currentQuestionIndex];

  // Update header indicators
  currentQNumEl.textContent = currentQuestionIndex + 1;
  totalQNumEl.textContent = quizQuestions.length;


  // Update question content
  categoryTagEl.textContent = currentQ.category;
  questionTextEl.textContent = currentQ.question;

  // Clear previous options & explanation
  optionsContainer.innerHTML = "";
  explanationBox.classList.add("hidden");

  // Reset Next Button
  nextBtn.disabled = true;
  if (currentQuestionIndex === quizQuestions.length - 1) {
    nextBtn.textContent = "View Final Results \u2192";
  } else {
    nextBtn.textContent = "Next Question \u2192";
  }

  // Option letters: A, B, C, D
  const optionLetters = ["A", "B", "C", "D"];

  // Render 4 option buttons
  currentQ.options.forEach((optionText, index) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.setAttribute("type", "button");
    btn.innerHTML = `
      <span class="option-prefix">${optionLetters[index]}</span>
      <span class="option-label">${escapeHtml(optionText)}</span>
    `;

    btn.addEventListener("click", () => handleOptionSelection(index));
    optionsContainer.appendChild(btn);
  });

  // Start fresh countdown
  startTimer();
}

function handleOptionSelection(selectedIndex) {
  if (isAnswered) return;
  isAnswered = true;
  stopTimer();

  const currentQ = quizQuestions[currentQuestionIndex];
  const optionButtons = optionsContainer.querySelectorAll(".option-btn");
  const isCorrect = selectedIndex === currentQ.correctAnswer;

  if (isCorrect) {
    score++;
    liveScoreEl.textContent = score;
    optionButtons[selectedIndex].classList.add("correct");
    showExplanation(true, currentQ.explanation);
  } else {
    optionButtons[selectedIndex].classList.add("wrong");
    // Highlight the correct answer
    optionButtons[currentQ.correctAnswer].classList.add("correct");
    showExplanation(false, currentQ.explanation);
  }

  // Record user response for detailed review
  userResponses.push({
    questionIndex: currentQuestionIndex,
    questionText: currentQ.question,
    options: currentQ.options,
    selectedIndex: selectedIndex,
    correctIndex: currentQ.correctAnswer,
    isCorrect: isCorrect,
    explanation: currentQ.explanation
  });

  // Disable all option buttons to lock choice
  optionButtons.forEach(btn => btn.disabled = true);

  // Enable Next button
  nextBtn.disabled = false;
}

function handleTimeout() {
  if (isAnswered) return;
  isAnswered = true;

  const currentQ = quizQuestions[currentQuestionIndex];
  const optionButtons = optionsContainer.querySelectorAll(".option-btn");

  // Highlight correct answer
  optionButtons[currentQ.correctAnswer].classList.add("correct");
  optionButtons.forEach(btn => btn.disabled = true);

  showExplanation(false, `Time ran out! ${currentQ.explanation}`);

  // Record skipped/timeout response
  userResponses.push({
    questionIndex: currentQuestionIndex,
    questionText: currentQ.question,
    options: currentQ.options,
    selectedIndex: -1, // Indicates timeout/skipped
    correctIndex: currentQ.correctAnswer,
    isCorrect: false,
    explanation: currentQ.explanation
  });

  nextBtn.disabled = false;
}

function showExplanation(isCorrect, text) {
  explanationBox.classList.remove("hidden");
  if (isCorrect) {
    explanationTitle.textContent = "Correct! \u2714";
    explanationTitle.style.color = "var(--success)";
  } else {
    explanationTitle.textContent = "Answer Explanation:";
    explanationTitle.style.color = "var(--primary)";
  }
  explanationText.textContent = text;
}


// 7. RESULTS & REVIEW 

function showResults() {
  stopTimer();
  switchScreen(screens.result);

  const total = quizQuestions.length;
  const percentage = Math.round((score / total) * 100);
  const wrongCount = total - score;

  finalPercentageEl.textContent = `${percentage}%`;
  summaryTotalEl.textContent = total;
  summaryCorrectEl.textContent = score;
  summaryWrongEl.textContent = wrongCount;

  // Dynamic feedback and badge based on score
  if (percentage === 100) {
    resultBadgeIcon.innerHTML = "&#127942;"; // Trophy
    resultTitle.textContent = "Flawless Victory!";
    resultMessage.textContent = "Perfect score! You truly master HTML, CSS, and JavaScript fundamentals.";
  } else if (percentage >= 80) {
    resultBadgeIcon.innerHTML = "&#127881;"; // Party Popper
    resultTitle.textContent = "Impressive Performance!";
    resultMessage.textContent = "Awesome job! You have a solid grasp of core web concepts.";
  } else if (percentage >= 50) {
    resultBadgeIcon.innerHTML = "&#128077;"; // Thumbs up
    resultTitle.textContent = "Good Effort!";
    resultMessage.textContent = "You passed! Review the questions below to polish up on missed concepts.";
  } else {
    resultBadgeIcon.innerHTML = "&#128218;"; // Books
    resultTitle.textContent = "Keep Practicing!";
    resultMessage.textContent = "Don't worry, every developer starts here. Review your answers and try again!";
  }

  // Populate Detailed Review List
  renderReviewList();
}



//Utility to prevent XSS injection
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}


// 8. EVENT LISTENERS & LIFECYCLE

startBtn.addEventListener("click", () => {
  currentQuestionIndex = 0;
  score = 0;
  userResponses = [];
  liveScoreEl.textContent = "0";
  switchScreen(screens.quiz);
  loadQuestion();
});

nextBtn.addEventListener("click", () => {
  currentQuestionIndex++;
  if (currentQuestionIndex < quizQuestions.length) {
    loadQuestion();
  } else {
    progressBarFill.style.width = "100%";
    showResults();
  }
});

restartBtn.addEventListener("click", () => {
  currentQuestionIndex = 0;
  score = 0;
  userResponses = [];
  liveScoreEl.textContent = "0";
  switchScreen(screens.quiz);
  loadQuestion();
});

