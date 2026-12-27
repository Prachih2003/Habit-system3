
// ===================================
// 1. HABIT DATA
// ===================================

const defaultHabits = [
  { id: 1, name: "Drink 8 glasses of water", emoji: "💧", completedDates: [] },
  { id: 2, name: "Read for 20 minutes", emoji: "📚", completedDates: [] },
  { id: 3, name: "Meditate for 10 minutes", emoji: "🧘", completedDates: [] },
  { id: 4, name: "Walk 6,000 steps", emoji: "🚶", completedDates: [] },
  { id: 5, name: "Sleep before 11 PM", emoji: "🌙", completedDates: [] }
];

let habits = loadHabits();
let selectedEmoji = "💧";


// ===================================
// 2. GET TODAY'S DATE
// ===================================

function getToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const today = getToday();

document.getElementById("today").textContent =
  new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });


// ===================================
// 3. LOCAL STORAGE
// ===================================

function loadHabits() {
  try {
    const saved = localStorage.getItem("habitlyData");

    if (saved === null) {
      return defaultHabits;
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return defaultHabits;
    }

    return parsed.filter(habit =>
      habit &&
      typeof habit.id === "number" &&
      typeof habit.name === "string" &&
      typeof habit.emoji === "string" &&
      Array.isArray(habit.completedDates)
    );

  } catch (error) {
    console.error("Error loading habits:", error);
    return defaultHabits;
  }
}

function saveHabits() {
  try {
    localStorage.setItem("habitlyData", JSON.stringify(habits));
  } catch (error) {
    console.error("Error saving habits:", error);
    showMessage("Unable to save data. Check your browser storage.");
  }
}


// ===================================
// 4. RENDER HABITS
// ===================================

function renderHabits() {

  const habitGrid = document.getElementById("habitGrid");

  habitGrid.replaceChildren();

  if (habits.length === 0) {

    const empty = document.createElement("div");
    empty.className = "empty-state";

    const heading = document.createElement("h3");
    heading.textContent = "🌱 No habits yet!";

    const paragraph = document.createElement("p");
    paragraph.textContent = "Add your first habit and start building a better routine.";

    empty.append(heading, paragraph);
    habitGrid.appendChild(empty);

  }

  habits.forEach(habit => {

    const isDone = habit.completedDates.includes(today);

    const card = document.createElement("article");
    card.className = "habit-card";

    const top = document.createElement("div");
    top.className = "habit-top";

    const emoji = document.createElement("span");
    emoji.className = "habit-emoji";
    emoji.textContent = habit.emoji;

    const status = document.createElement("span");
    status.className = "streak";
    status.textContent = isDone ? "✓ Completed today" : "Keep going!";

    top.append(emoji, status);

    const heading = document.createElement("h3");
    heading.textContent = habit.name;

    const description = document.createElement("p");
    description.className = "habit-desc";
    description.textContent = "Small steps every day lead to big changes.";

    const bottom = document.createElement("div");
    bottom.className = "habit-bottom";

    const category = document.createElement("span");
    category.className = "category";
    category.textContent = "DAILY HABIT";

    const completeBtn = document.createElement("button");
    completeBtn.type = "button";
    completeBtn.className = isDone ? "complete done" : "complete";
    completeBtn.textContent = isDone ? "✓ Completed" : "✓ Complete";

    completeBtn.addEventListener("click", () => {
      toggleComplete(habit.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "🗑 Delete";

    deleteBtn.addEventListener("click", () => {
      deleteHabit(habit.id);
    });

    bottom.append(category, completeBtn, deleteBtn);

    card.append(top, heading, description, bottom);

    habitGrid.appendChild(card);

  });

  updateSummary();
}


// ===================================
// 5. UPDATE LIVE SUMMARY
// ===================================

function updateSummary() {

  const total = habits.length;

  const completed = habits.filter(habit =>
    habit.completedDates.includes(today)
  ).length;

  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  document.getElementById("doneCount").innerHTML =
    `${completed} <span>/ ${total}</span>`;

  document.getElementById("totalHabits").textContent = total;

  document.getElementById("progressPercent").innerHTML =
    `${percentage}<span>%</span>`;

  document.getElementById("habitCount").textContent =
    `${total} HABITS`;

  document.getElementById("progressBar").style.width =
    `${percentage}%`;

  document.getElementById("percentBar").style.width =
    `${percentage}%`;
}


// ===================================
// 6. ADD NEW HABIT
// ===================================

const habitForm = document.getElementById("habitForm");

habitForm.addEventListener("submit", function(event) {

  event.preventDefault();

  const input = document.getElementById("habitInput");

  const name = input.value.trim();

  if (name === "") {
    showMessage("Please enter a habit name!");
    input.focus();
    return;
  }

  const duplicate = habits.some(habit =>
    habit.name.toLowerCase() === name.toLowerCase()
  );

  if (duplicate) {
    showMessage("This habit already exists!");
    input.focus();
    return;
  }

  const newHabit = {
    id: Date.now(),
    name: name,
    emoji: selectedEmoji,
    completedDates: []
  };

  habits.push(newHabit);

  saveHabits();

  renderHabits();

  input.value = "";

  showMessage("🎉 Habit added successfully!", true);

});


// ===================================
// 7. EMOJI SELECTION
// ===================================

const emojiButtons = document.querySelectorAll(".emoji");

emojiButtons.forEach(button => {

  button.addEventListener("click", function() {

    emojiButtons.forEach(btn =>
      btn.classList.remove("active")
    );

    this.classList.add("active");

    selectedEmoji = this.dataset.emoji;

  });

});


// ===================================
// 8. SHOW MESSAGE
// ===================================

function showMessage(message, success = false) {

  const messageBox = document.getElementById("message");

  messageBox.textContent = message;

  messageBox.style.color = success ? "green" : "orange";

}


// ===================================
// 9. COMPLETE / UNDO HABIT
// ===================================

function toggleComplete(id) {

  const habit = habits.find(h => h.id === id);

  if (!habit) return;

  if (habit.completedDates.includes(today)) {

    habit.completedDates = habit.completedDates.filter(
      date => date !== today
    );

  } else {

    habit.completedDates.push(today);

  }

  saveHabits();

  renderHabits();

}


// ===================================
// 10. DELETE HABIT
// ===================================

function deleteHabit(id) {

  const confirmDelete = confirm(
    "Are you sure you want to delete this habit?"
  );

  if (!confirmDelete) return;

  habits = habits.filter(habit => habit.id !== id);

  saveHabits();

  renderHabits();

  showMessage("Habit deleted successfully!", true);

}


// ===================================
// 11. DAILY RANDOM QUOTE API
// ===================================

async function loadQuote() {

  const quoteText = document.getElementById("quoteText");
  const quoteAuthor = document.getElementById("quoteAuthor");

  quoteText.textContent = "Loading...";
  quoteAuthor.textContent = "";

  const fallbackQuotes = [
    {
      quote: "Great things are done by a series of small things brought together.",
      author: "Vincent van Gogh"
    },
    {
      quote: "It always seems impossible until it's done.",
      author: "Nelson Mandela"
    },
    {
      quote: "Success is the sum of small efforts repeated day in and day out.",
      author: "Robert Collier"
    }
  ];

  try {

    const response = await fetch(
      "https://dummyjson.com/quotes/random"
    );

    if (!response.ok) {
      throw new Error("Quote API request failed");
    }

    const data = await response.json();

    if (!data.quote || !data.author) {
      throw new Error("Invalid quote response");
    }

    quoteText.textContent = `"${data.quote}"`;
    quoteAuthor.textContent = `— ${data.author}`;

  } catch (error) {

    console.error("Quote error:", error);

    const randomIndex = Math.floor(
      Math.random() * fallbackQuotes.length
    );

    const quote = fallbackQuotes[randomIndex];

    quoteText.textContent = `"${quote.quote}"`;
    quoteAuthor.textContent = `— ${quote.author}`;

  }

}


// ===================================
// 12. INITIALIZE PROJECT
// ===================================

renderHabits();
loadQuote();
