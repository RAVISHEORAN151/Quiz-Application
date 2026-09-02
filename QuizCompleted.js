console.log("hello");

const spendTime = Number(localStorage.getItem("spendTime") || 0);
const userAnswers = JSON.parse(localStorage.getItem("userAnswers") || "[]");
const totalScore = Number(localStorage.getItem("totalScore") || 0);
let highestScore = Number(localStorage.getItem("HighestScore") || 0);



const Restart = document.querySelector(".Restart");
if(Restart){
Restart.addEventListener("click",()=>{
    window.location.href = "quiz.html";
    localStorage.removeItem("spendTime");
    localStorage.removeItem("userAnswers");
    localStorage.removeItem("totalScore");
});
}


let CorrectQuestionAttempedValue = "";
let CorrectQuestionAttemped = [];
CorrectQuestionAttemped = userAnswers.filter(q => q.correct === true);
CorrectQuestionAttempedValue = String(CorrectQuestionAttemped.length).padStart(2,"0");

const CorrectQuestions = document.querySelector(".CorrectQuestions");
CorrectQuestions.textContent = CorrectQuestionAttempedValue;

const percentage = document.querySelector(".percentage");
percentage.textContent = `${Math.floor((CorrectQuestionAttemped.length/15)*100)}%`;


const minutes = Math.floor(spendTime / 60);
const seconds = spendTime % 60;

const evaluationtimeTaken = document.querySelector(".timeTaken h3");
evaluationtimeTaken.textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

const evaluationCorrected = document.querySelector(".Corrected h3");
evaluationCorrected.textContent = CorrectQuestionAttemped.length;

const evaluationCorrectedp = document.querySelector(".Corrected p");
evaluationCorrectedp.textContent = `${Math.floor((CorrectQuestionAttemped.length/15)*100)}%`;

let incorrectQuestionAttemped = [];
incorrectQuestionAttemped = userAnswers.filter(q => q.correct === false);
const evaluationWrong = document.querySelector(".Wrong h3");
evaluationWrong.textContent = `${incorrectQuestionAttemped.length}`;
const evaluationWrongp = document.querySelector(".Wrong p");
evaluationWrongp.textContent = `${Math.floor((incorrectQuestionAttemped.length/15)*100)}%`;

const evaluationSkipped = document.querySelector(".Skipped h3");
let skipped = 15 - (CorrectQuestionAttemped.length+incorrectQuestionAttemped.length);
evaluationSkipped.textContent = `${skipped}`;
const evaluationSkippedp = document.querySelector(".Skipped p");
evaluationSkippedp.textContent = `${Math.floor((skipped/15)*100)}%`;


const currentScore = totalScore;
const previousBest = highestScore;
if (currentScore > highestScore) {
    highestScore = currentScore;
    localStorage.setItem("HighestScore", highestScore);
}


const highScoreValue = document.querySelector(".highScoreValue p");
highScoreValue.textContent = `Previous Best: ${previousBest}/15 (${Math.round(previousBest*100/15)}%)`;



const ViewHighScores = document.querySelector(".ViewHighScores");
const ClearHistory = document.querySelector(".ClearHistory");
const History = document.querySelector(".History");
const HighScoresHistory = document.querySelector(".HighScoresHistory");
const Close = document.querySelector(".Close");

let HistoryRecords = JSON.parse(localStorage.getItem("HistoryRecords") || "[]");



ViewHighScores.addEventListener("mouseenter",()=>{
    console.log("enter");
   HighScoresHistory.classList.add("active");
   ViewHighScoresContext();
})
Close.addEventListener("click",()=>{
    console.log("enter");
   HighScoresHistory.classList.remove("active");
})

ClearHistory.addEventListener("click",()=>{
    History.textContent = "";
    localStorage.removeItem("HistoryRecords");
    
})

function ViewHighScoresContext(){
    History.textContent = "";
    
    const list = document.createElement("ol");
    HistoryRecords.forEach(element => {
        const l1 = document.createElement("li");
        l1.textContent = `${String(element.highScore).padStart(2, "0")}/15 - ${element.day}`;
        list.appendChild(l1);   
    });
    History.appendChild(list);
}

const description = document.querySelector(".description");

if (description) {
    description.addEventListener("click", async () => {
        try {
            if (!navigator.share) {
                console.log("Web Share API is not supported.");
                return;
            }

            await navigator.share({
                title: "Quiz Result",
                text: `I scored ${totalScore}/15 in ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")} minutes!`,
                url: window.location.href
            });

            console.log("Shared successfully");

        } catch (err) {
            if (err.name === "AbortError") {
                console.log("Share cancelled.");
            } else {
                console.error("Error sharing:", err);
            }
        }
    });
}


    

