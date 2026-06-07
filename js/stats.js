/* =========================
   STATS & PERFORMANCE
========================= */

let startTime = null;


/* =========================
   UPDATE STATS
========================= */

function updateStats(){
    if (!startTime) return; // ✅ guard clause

    const target = $("targetText").innerText;
    let typed = $("typingInput").value;
    typed = sanitizeTypingInput(typed);

    if (typed !== $("typingInput").value) {
        $("typingInput").value = typed;
    }

    let errors = 0;
    const minLength = Math.min(typed.length, target.length);

    for (let i = 0; i < minLength; i++) {
        if (typed[i] !== target[i]) {
            errors++;
        }
    }

    if (typed.length > target.length) {
        errors += typed.length - target.length;
    }

    const accuracy = typed.length === 0
        ? 100
        : Math.max(
            0,
            ((typed.length - errors) / Math.max(typed.length, 1)) * 100
        );

    const elapsedMinutes = Math.max(
        (new Date() - startTime - (typeof totalPausedTime !== "undefined" ? totalPausedTime : 0)) / 60000,
        0
    );

    const wordsTyped = typed.trim()
        ? typed.trim().split(/\s+/).length
        : 0;

    const wpm = elapsedMinutes < 0.1 ? 0 : Math.round(wordsTyped / elapsedMinutes);

    setText("wpm", wpm);
    setText("accuracy", accuracy.toFixed(1) + "%");
    setText("errors", errors);

    updateBestScores(wpm, accuracy);
    updateChart(wpm, accuracy);
    updateSuggestion(wpm, accuracy);
}

function updateSuggestion(wpm, accuracy){
    const suggestionEl = $("performanceSuggestion");
    if(!suggestionEl || !levels[currentLevel]) return;

    const goalWpm = levels[currentLevel].goalWpm || 0;
    const goalAccuracy = levels[currentLevel].goalAccuracy || 0;
    let icon = "💡";
    let message = "Keep typing steadily to reach the goal.";

    const speedMatch = wpm >= goalWpm;
    const accuracyMatch = accuracy >= goalAccuracy;

    if(speedMatch && accuracyMatch){
        icon = "🔥";
        message = "Great pace — you are on track to hit the level goal!";
    } else if(speedMatch){
        icon = "✅";
        message = "Speed is good — focus on accuracy now.";
    } else if(accuracyMatch){
        icon = "⚡";
        message = "Accuracy is strong — a little more speed will do it.";
    } else if(wpm >= goalWpm * 0.8 && accuracy >= goalAccuracy * 0.9){
        icon = "🙂";
        message = "Close! Keep the rhythm and finish strong.";
    } else {
        icon = "⚠️";
        message = "Slow down just a bit and type accurately to improve.";
    }

    suggestionEl.innerText = `${icon} ${message}`;
}


/* =========================
   GRADE SYSTEM
========================= */

function getGrade(wpm){

    if(wpm >= 80)
        return "A+";

    if(wpm >= 70)
        return "A";

    if(wpm >= 60)
        return "B+";

    if(wpm >= 50)
        return "B";

    if(wpm >= 40)
        return "C";

    if(wpm >= 30)
        return "D";

    return "Needs Practice";

}


/* =========================
   RESET STATS
========================= */

function resetStats(){

    document
    .getElementById("wpm")
    .innerText = "0";

    document
    .getElementById("accuracy")
    .innerText = "100%";

    document
    .getElementById("errors")
    .innerText = "0";

}


/* =========================
   SHOW RESULTS
========================= */

function showResults(){

    const currentWpm =
    Number(
        document
        .getElementById("wpm")
        .innerText
    );

    const currentAccuracy =
    document
    .getElementById("accuracy")
    .innerText;

    const currentErrors =
    document
    .getElementById("errors")
    .innerText;

    const resultCard = $("resultCard");
    if (resultCard) {
        resultCard.style.display = "block";
    }

    setText("finalWpm", currentWpm);
    setText("finalAccuracy", currentAccuracy);
    setText("finalErrors", currentErrors);
    setText("finalXp", xp);
    setText("finalGrade", getGrade(currentWpm));
    setText("finalRank", rank());

}