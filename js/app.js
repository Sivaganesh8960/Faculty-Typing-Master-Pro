/* =========================
   GLOBAL VARIABLES
========================= */

const levelContainer = $("levelContainer");
const typingInput = $("typingInput");
const startBtn = $("startBtn");
const startTestBtn = $("startTestBtn");
const timerSelect = $("timerSelect");
const targetText = $("targetText");
const levelTitle = $("levelTitle");
const levelDescription = $("levelDescription");
const levelProgress = $("levelProgress");
const levelGoal = $("levelGoal");
const levelBest = $("levelBest");
const historyList = $("historyList");
const nextLevelBtn = $("nextLevelBtn");

let currentLevel = 0;


/* =========================
   RANK SYSTEM
========================= */

function rank(){

    if(xp >= 3000)
        return "👑 Grand Master";

    if(xp >= 2000)
        return "🏆 Master Faculty";

    if(xp >= 1000)
        return "🎓 Academic Specialist";

    if(xp >= 500)
        return "📚 Senior Educator";

    if(xp >= 200)
        return "✏ Junior Educator";

    return "🌱 Beginner Faculty";
}


/* =========================
   UPDATE DASHBOARD
========================= */

function updateDashboard(){
    setText("xp", xp);
    setText("rank", rank());

    const percentage = Math.min((xp / 3000) * 100, 100);
    const progressFill = $("progressFill");
    if (progressFill) {
        progressFill.style.width = percentage + "%";
    }
}


/* =========================
   RENDER LEVELS
========================= */

function renderLevels(){

    levelContainer.innerHTML = "";

    levels.forEach(
        (level,index)=>{

        const btn =
        document.createElement(
            "button"
        );

        btn.innerHTML =

        `
        <strong>
        ${level.title}
        </strong>
        <br>
        ${level.description}
        <br>
        XP Reward: ${level.xp}
        <br>
        Difficulty: ${level.difficulty}
        <br>
        Duration: ${level.duration}s
        `;

        if(
            index >
            unlockedLevel
        ){

            btn.disabled = true;

            btn.innerHTML +=
            "<br>🔒 Locked";

        }

        btn.addEventListener(
            "click",
            ()=>{

                loadLevel(index);

            }
        );

        levelContainer
        .appendChild(btn);

    });

}


/* =========================
   LOAD LEVEL
========================= */

function loadLevel(index){
    resetTimer(); // ✅ stop previous timer first
    currentLevel = index;

    setText("levelTitle", levels[index].title);
    setText("levelDescription", levels[index].description);
    setText(
        "levelProgress",
        `${levels[index].difficulty} • Level ${index + 1} of ${levels.length}`
    );
    setText(
        "levelGoal",
        `Goal: ${levels[index].goalWpm} WPM • ${levels[index].goalAccuracy}% accuracy • ${levels[index].duration}s`
    );

    timerSelect.value = levels[index].duration;
    setText("targetText", levels[index].text);

    typingInput.value = "";
    typingInput.disabled = true;

    if (typeof totalPausedTime !== "undefined") {
        totalPausedTime = 0;
    }

    startTime = null;

    resetStats();
    resetChart();

    const resultCard = $("resultCard");
    if (resultCard) {
        resultCard.style.display = "none";
    }

    if (pauseBtn) {
        pauseBtn.style.display = "none";
    }

    startTestBtn.style.display = "inline-block";

    displayLevelBest(index);
    renderHistory();
    updateNextLevelButton();

    setText(
        "performanceSuggestion",
        "💡 Start typing to see a performance suggestion based on your level goal."
    );
}

function displayLevelBest(level){
    const best = getLevelBest(level);

    if (best.wpm === 0 && best.accuracy === 0) {
        levelBest.innerText = "Level Best — not recorded yet.";
        return;
    }

    levelBest.innerText = `Level Best — WPM: ${best.wpm}, Accuracy: ${best.accuracy.toFixed(1)}%`;
}

function renderHistory(){
    if (!historyList) return;

    historyList.innerHTML = "";

    if (!attemptHistory.length) {
        const emptyItem = document.createElement("li");
        emptyItem.innerText = "No attempts yet. Start a test to see your recent results.";
        historyList.appendChild(emptyItem);
        return;
    }

    attemptHistory.forEach((attempt) => {
        const li = document.createElement("li");
        li.innerHTML =
            `<strong>${attempt.title}</strong><br>` +
            `WPM: ${attempt.wpm} • Acc: ${attempt.accuracy.toFixed(1)}% • Errors: ${attempt.errors}<br>` +
            `${attempt.completed ? "Completed" : "Finished"} — ${attempt.date}`;
        historyList.appendChild(li);
    });
}

function updateNextLevelButton(){
    if (!nextLevelBtn) return;

    const nextIndex = currentLevel + 1;
    const enabled = nextIndex < levels.length && nextIndex <= unlockedLevel;

    nextLevelBtn.disabled = !enabled;
    nextLevelBtn.innerText = enabled ? "▶ Next Level" : "Next Level Locked";
}


/* =========================
   TEST CONTROL
========================= */

function beginTest(){
    if(!levels[currentLevel]){
        loadLevel(unlockedLevel);
    }

    typingInput.disabled = false;
    typingInput.focus();

    startTime = new Date();

    startTimer(parseNumber(timerSelect.value, 60));

    startTestBtn.style.display = "none";

    if (pauseBtn) {
        pauseBtn.style.display = "inline-block";
        pauseBtn.innerText = "⏸ Pause";
    }

    setText("timerStatus", "Typing in progress...");
}

startTestBtn.addEventListener(
    "click",
    beginTest
);

if(pauseBtn){
    pauseBtn.addEventListener(
        "click",
        ()=>{
            pauseTimer();
        }
    );
}

if(nextLevelBtn){
    nextLevelBtn.addEventListener(
        "click",
        ()=>{
            const nextIndex = currentLevel + 1;
            if(
                nextIndex < levels.length &&
                nextIndex <= unlockedLevel
            ){
                loadLevel(nextIndex);
            } else {
                alert(
                    "Complete current level to unlock the next one."
                );
            }
        }
    );
}

if (typingInput) {
    typingInput.addEventListener("paste", (event) => {
        event.preventDefault();
        setText(
            "timerStatus",
            "Paste disabled. Type manually to track progress."
        );
    });

    typingInput.addEventListener("keydown", (event) => {
        if (event.key === "Tab") {
            event.preventDefault();
        }
    });
}

/* =========================
   LIVE TYPING ANALYSIS
========================= */

function highlightText(){
    let typed = typingInput.value;
    typed = sanitizeTypingInput(typed);

    const target = levels[currentLevel].text;
    let highlighted = "";

    for (let i = 0; i < target.length; i++) {
        if (i < typed.length) {
            highlighted += typed[i] === target[i]
                ? `<span class="correct">${target[i]}</span>`
                : `<span class="wrong">${target[i]}</span>`;
        } else {
            highlighted += `<span>${target[i]}</span>`;
        }
    }

    if (typed.length > target.length) {
        highlighted += `<span class="wrong">${typed.slice(target.length)}</span>`;
    }

    targetText.innerHTML = highlighted;
}

typingInput.addEventListener(
    "input",
    ()=>{

        if(!startTime){
            startTime = new Date();
            startTimer(parseNumber(timerSelect.value, 60));
            setText("timerStatus", "Typing in progress...");
        }

        highlightText();
        updateStats();

        const typed = sanitizeTypingInput(typingInput.value).trim();
        const target = levels[currentLevel].text.trim();

        if (typed === target) {
            stopTimer();
            completeLevel();
        }
    }
);


/* =========================
   LEVEL COMPLETION
========================= */

function completeLevel(){

    const reward =
    levels[
        currentLevel
    ].xp;

    const currentWpm =
    Number(
        document
        .getElementById("wpm")
        .innerText
    );

    const currentAccuracy =
    Number(
        document
        .getElementById("accuracy")
        .innerText
        .replace("%","")
    );

    const currentErrors =
    Number(
        document
        .getElementById("errors")
        .innerText
    );

    updateLevelBest(
        currentLevel,
        currentWpm,
        currentAccuracy
    );

    recordAttempt(
        currentLevel,
        currentWpm,
        currentAccuracy,
        currentErrors,
        true
    );

    xp += reward;

    if(
        currentLevel ===
        unlockedLevel
    ){

        unlockedLevel++;

    }

    saveProgress();

    updateDashboard();

    renderLevels();

    if(pauseBtn){
        pauseBtn.style.display = "none";
    }

    displayLevelBest(currentLevel);
    renderHistory();
    updateNextLevelButton();

    showResults();

    setTimeout(()=>{

        alert(
            "🎉 Level Completed!\n\n" +
            "XP Earned: " +
            reward
        );

    },300);

}


/* =========================
   START JOURNEY
========================= */

startBtn.addEventListener(
    "click",
    ()=>{

        loadLevel(
            unlockedLevel
        );

        beginTest();

    }
);


/* =========================
   INITIALIZE APP
========================= */

loadProgress();

updateDashboard();

renderLevels();