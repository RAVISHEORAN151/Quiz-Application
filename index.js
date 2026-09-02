const quizStart = document.querySelector(".quizStart");
if(quizStart){
quizStart.addEventListener("click",()=>{
    window.location.href = "quiz.html";
    if (localStorage.getItem("spendTime") !== null || localStorage.getItem("userAnswers") !== null || localStorage.getItem("totalScore") !== null){
    localStorage.removeItem("spendTime");
    localStorage.removeItem("userAnswers");
    localStorage.removeItem("totalScore");
    }
});
}
const LastPlayed = document.querySelector(".LastPlayed");
let lastPlay = new Date(localStorage.getItem("lastPlay"));
let newPlay = new Date;
let timeGap = newPlay - lastPlay;
let timeGapday = timeGap/ (1000 * 60 * 60 * 24);
let timeGapmonth = timeGap/ (1000 * 60 * 60 * 24 * 30);
let timeGapyear = timeGap/ (1000 * 60 * 60 * 24 * 365);
let timeGaphour = timeGap/ (1000 * 60 * 60);
let timeGapMinutes = timeGap/ (1000 * 60);
let timeGapSecond = timeGap/1000;

if(timeGapyear < 1){
    if(timeGapmonth < 1){
        if(timeGapday < 1){
            if(timeGaphour < 1){
                if(timeGapMinutes < 1){
                    LastPlayed.textContent = `Last played: ${Math.floor(timeGapSecond)} Seconds ago`;
                }else LastPlayed.textContent = `Last played: ${Math.floor(timeGapMinutes)} Minutes ago`;
            }else LastPlayed.textContent = `Last played: ${Math.floor(timeGaphour)} Hours ago`;
        }else LastPlayed.textContent = `Last played: ${Math.floor(timeGapday)} Days ago`;
    }else LastPlayed.textContent = `Last played: ${Math.floor(timeGapmonth)} Months ago`;
}else LastPlayed.textContent = `Last played: ${Math.floor(timeGapyear)} Years ago`;



const spendTime = localStorage.getItem("spendTime");
const userAnswers = JSON.parse(localStorage.getItem("userAnswers") || "[]");
const totalScore = localStorage.getItem("totalScore");
let highestScore = localStorage.getItem("HighestScore");

const ScoreValue = document.querySelector(".ScoreValue");
ScoreValue.textContent = `High Score: ${highestScore}/15(${Math.floor(highestScore*100/15)}%)`;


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
        l1.textContent = `${element.highScore}/15 - ${element.day}`;
        list.appendChild(l1);   
    });
    History.appendChild(list);
}

const description = document.querySelector(".description");
description.addEventListener("mouseenter",()=>{
    console.log("enter");
     window.location.href = "Howtoplay.html";
});