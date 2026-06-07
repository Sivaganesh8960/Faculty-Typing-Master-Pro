/* =========================
   TIMER MANAGEMENT
========================= */

let timerInterval;
let timeLeft = 0;
let timerPaused = false;
let pauseStart = null;
let totalPausedTime = 0;

const pauseBtn = $("pauseBtn");
const timerStatusEl = $("timerStatus");

function setTimerStatus(message){
    if(timerStatusEl){
        timerStatusEl.innerText = message;
    }
}

function updatePauseButton(){
    if(!pauseBtn) return;
    if(timeLeft <= 0){
        pauseBtn.style.display = "none";
        return;
    }

    pauseBtn.style.display = "inline-block";
    pauseBtn.innerText =
        timerPaused
        ? "▶ Resume"
        : "⏸ Pause";
}


/* =========================
   START TIMER
========================= */

function startTimer(seconds){

    clearInterval(
        timerInterval
    );

    timeLeft = seconds;
    timerPaused = false;
    pauseStart = null;
    totalPausedTime = 0;

    updateTimerDisplay();
    updatePauseButton();
    setTimerStatus("Typing in progress...");

    timerInterval =
    setInterval(()=>{

        timeLeft--;

        updateTimerDisplay();

        if(timeLeft <= 0){

            clearInterval(
                timerInterval
            );

            timeLeft = 0;

            updateTimerDisplay();
            updatePauseButton();
            setTimerStatus("Time's up!");

            finishTest();

        }

    },1000);

}


/* =========================
   PAUSE / RESUME TIMER
========================= */

function pauseTimer(){
    if(timerPaused){
        resumeTimer();
        return;
    }

    if(timerInterval){
        clearInterval(timerInterval);
        timerPaused = true;
        pauseStart = new Date();
        setTimerStatus("Paused. Resume when ready.");
        updatePauseButton();
    }
}

function resumeTimer(){
    if(!timerPaused) return;

    timerPaused = false;
    totalPausedTime += new Date() - pauseStart;
    pauseStart = null;
    setTimerStatus("Typing in progress...");
    updatePauseButton();

    timerInterval =
    setInterval(()=>{

        timeLeft--;

        updateTimerDisplay();

        if(timeLeft <= 0){

            clearInterval(
                timerInterval
            );

            timeLeft = 0;

            updateTimerDisplay();
            updatePauseButton();
            setTimerStatus("Time's up!");

            finishTest();

        }

    },1000);
}


/* =========================
   STOP TIMER
========================= */

function stopTimer(){

    clearInterval(
        timerInterval
    );

}


/* =========================
   RESET TIMER
========================= */

function resetTimer(){

    clearInterval(
        timerInterval
    );

    timeLeft = 0;
    timerPaused = false;
    pauseStart = null;
    totalPausedTime = 0;

    updateTimerDisplay();
    updatePauseButton();
    setTimerStatus("Timer reset. Start test and type to begin.");

}


/* =========================
   UPDATE DISPLAY
========================= */

function updateTimerDisplay(){
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    setText(
        "timer",
        `${minutes}:${String(seconds).padStart(2, "0")}`
    );
}


/* =========================
   GET REMAINING TIME
========================= */

function getRemainingTime(){

    return timeLeft;

}


/* =========================
   CHECK TIMER STATUS
========================= */

function isTimerRunning(){

    return timeLeft > 0 && !timerPaused;

}


/* =========================
   FINISH TEST
========================= */

function finishTest(){

    stopTimer();

    if(pauseBtn){
        pauseBtn.style.display = "none";
    }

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

    recordAttempt(
        currentLevel,
        currentWpm,
        currentAccuracy,
        currentErrors,
        false
    );

    typingInput.disabled = true;

    showResults();

}