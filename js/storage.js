/* =========================
   LOCAL STORAGE MANAGEMENT
========================= */

// Total XP
let xp =
Number(
    localStorage.getItem("xp")
) || 0;

// Highest unlocked level
let unlockedLevel =
Number(
    localStorage.getItem("unlockedLevel")
) || 0;

// Best WPM achieved
let bestWpm =
Number(
    localStorage.getItem("bestWpm")
) || 0;

// Highest Accuracy
let bestAccuracy =
Number(
    localStorage.getItem("bestAccuracy")
) || 0;

// Per-level best scores
let levelBestScores =
JSON.parse(
    localStorage.getItem(
        "levelBestScores"
    ) || "{}"
);

// Recent attempt history
let attemptHistory =
JSON.parse(
    localStorage.getItem(
        "attemptHistory"
    ) || "[]"
);


/* =========================
   SAVE PROGRESS
========================= */

function saveProgress(){

    saveLocal("xp", xp);
    saveLocal("unlockedLevel", unlockedLevel);
    saveLocal("bestWpm", bestWpm);
    saveLocal("bestAccuracy", bestAccuracy);
    saveLocal("levelBestScores", levelBestScores);
    saveLocal("attemptHistory", attemptHistory);

}


/* =========================
   LOAD PROGRESS
========================= */

function loadProgress(){

    xp = loadLocalNumber("xp", 0);
    unlockedLevel = loadLocalNumber("unlockedLevel", 0);
    bestWpm = loadLocalNumber("bestWpm", 0);
    bestAccuracy = loadLocalNumber("bestAccuracy", 0);
    levelBestScores = loadLocalJSON("levelBestScores", {});
    attemptHistory = loadLocalJSON("attemptHistory", []);

    setText("bestWpmDisplay", bestWpm);
    setText("bestAccDisplay", bestAccuracy + "%");

}

function updateBestDisplay(){
    document
    .getElementById("bestWpmDisplay")
    .innerText = bestWpm;

    document
    .getElementById("bestAccDisplay")
    .innerText = bestAccuracy + "%";
}

function getLevelBest(level){
    return levelBestScores[level] || {
        wpm:0,
        accuracy:0
    };
}

function updateLevelBest(
    level,
    currentWpm,
    currentAccuracy
){
    const best =
    getLevelBest(level);

    if(currentWpm > best.wpm){
        best.wpm = currentWpm;
    }

    if(currentAccuracy > best.accuracy){
        best.accuracy = currentAccuracy;
    }

    levelBestScores[level] = best;
    saveProgress();
}

function recordAttempt(
    level,
    wpm,
    accuracy,
    errors,
    completed
){
    const attempt = {
        level,
        title: levels[level]
            ? levels[level].title
            : `Level ${level + 1}`,
        wpm,
        accuracy,
        errors,
        completed,
        date: new Date().toLocaleString()
    };

    attemptHistory.unshift(attempt);
    if(attemptHistory.length > 8){
        attemptHistory.length = 8;
    }

    saveProgress();
}


/* =========================
   RESET PROGRESS
========================= */

function resetProgress(){

    if(
        !confirm(
            "Reset all typing progress?"
        )
    ){
        return;
    }

    localStorage.removeItem("xp");

    localStorage.removeItem(
        "unlockedLevel"
    );

    localStorage.removeItem(
        "bestWpm"
    );

    localStorage.removeItem(
        "bestAccuracy"
    );

    localStorage.removeItem(
        "levelBestScores"
    );

    localStorage.removeItem(
        "attemptHistory"
    );

    xp = 0;

    unlockedLevel = 0;

    bestWpm = 0;

    bestAccuracy = 0;

    levelBestScores = {};

    attemptHistory = [];

    location.reload();

}


/* =========================
   UPDATE BEST SCORES
========================= */

function updateBestScores(
    currentWpm,
    currentAccuracy
){

    if(currentWpm > bestWpm){

        bestWpm =
        currentWpm;

    }

    if(
        currentAccuracy >
        bestAccuracy
    ){

        bestAccuracy =
        currentAccuracy;

    }

    saveProgress();
    updateBestDisplay();

}