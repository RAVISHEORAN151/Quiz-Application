const question = document.querySelector(".Question p");
const optionList = document.querySelector(".options")
const options = document.querySelectorAll(".optionValue");
const nextBtn = document.querySelector(".nextButton");
const prevBtn = document.querySelector(".prevButton");
const questionNumber = document.querySelector(".questionNumber");
const questionAttempted = document.querySelector(".questionAttempted");
const progressBar = document.querySelector(".progressBar");
const timeSpend = document.querySelector(".timeSpend");
const chooseOption = document.querySelectorAll(".InputCheckbox");
const score = document.querySelector(".scores p");
let totalScoreValue = "";

let lastPlay ;



progressBar.style.width = "0%";
let questions = [];
questionNumber.textContent = "01";
let currentIndex = 0;
let timer;
let totalTime = 300; 
let spendTime = 0;
let totalScore = 0;


let userAnswers = [];
class userAnswer{
    constructor(selected = "", saved = false, correct = false, parent, option, correctAnswer = ""){
        this.selected  = selected;
        this.saved = saved;
        this.correct = correct;
        this.parent = parent;
        this.option = option;
        this.correctAnswer = correctAnswer;
    }

};

questionAttempted.textContent = "1/15";

function startTimer(){
    timer = setInterval(()=>{
        let minutes = Math.floor(totalTime/60);
        let seconds = totalTime%60;

        let formattedTime = String(minutes).padStart(2,"0") + ":" + String(seconds).padStart(2,"0");
        timeSpend.textContent = formattedTime;

        totalTime--;
        if(totalTime === 0){
            clearInterval(timer);
            timeSpend.textContent = "Time UP!";
        }
        spendTime++;
    },1000);
}
 


const apiUrl = `https://api.apify.com/v2/datasets/4dnwK99lK3Dh8jy9a/items?token=${process.env.APIFY_API_TOKEN}`;
fetch(apiUrl)
.then(response => response.json())
.then(data => {
    const questionsdata = data.filter(q => q.type === 'multiple_choice');
     pickedUp15question(questionsdata);
    useData(questions, currentIndex);
    startTimer();
    updateButtons();
  
})
.catch(error => console.log(error));

prevBtn.addEventListener("click", () => {
         if(currentIndex > 0){
            if(nextBtn.classList.contains("submit")){
                nextBtn.classList.remove("submit");
                nextBtn.innerHTML = `
                   <p>Next</p>
                   <i class="fa-solid fa-arrow-right"></i>
                    `;
                nextBtn.classList.add("nextButton");
            }
            currentIndex--;
            progressBar.style.width = `${(currentIndex)/15*100}%`;
            questionAttempted.textContent = `${currentIndex+1}/15`;
            questionNumber.textContent = String(currentIndex+1).padStart(2,"0");
            useData(questions, currentIndex);
            updateButtons();}

        
      });

nextBtn.addEventListener("click", (event) => {
         if(currentIndex < questions.length-1){
              currentIndex++;
              progressBar.style.width = `${(currentIndex+1)/15*100}%`;
              questionNumber.textContent = String(currentIndex+1).padStart(2,"0");
              questionAttempted.textContent = `${currentIndex+1}/15`;
              useData(questions, currentIndex);
              updateButtons();
          if(currentIndex === questions.length - 1) {
                console.log("reach");
                nextBtn.disabled = false;
                nextBtn.className = "Movement submit";   
                nextBtn.innerHTML = `
                 <a href="QuizCompleted.html" class="submit">
                 <p>Submit</p>
                 <i class="fa-solid fa-check-to-slot"></i>
                 </a>`;

         }
        }else{
            let result = confirm("Are you sure about submission?");
            if(!result){
                 event.preventDefault();
                return;
            }else{
                clearInterval(timer);
                lastPlay = new Date();
                updateHistory(totalScore);
                sendData();
                window.location.href = "QuizCompleted.html";}
        }
      });




function pickedUp15question(data) {
    while(questions.length < 15){
        let index = Math.floor(Math.random()*data.length);
        if(!questions.includes(data[index])){
        questions.push(data[index]);}
    }
    
}


function useData(data, index){
     if(userAnswers[index]){
        if(userAnswers[index].saved){
            question.textContent = data[index].question;
            let i = 0;
            options.forEach((option)=>{
            option.textContent = data[index].options[i];
           i++;
           }); 
            removeComment();
            removeChooseOption();
            if(userAnswers[index].correct){
                correct(userAnswers[index].selected,);
                ChangeOption(userAnswers[index].parent,userAnswers[index].option,true);
                
            }else{
                Incorrect(userAnswers[index].correctAnswer);
                ChangeOption(userAnswers[index].parent,userAnswers[index].option,false);
            }
            chooseOption.forEach((option)=>{
               option.textContent = data[index].options[i];
                 option.disabled = true;
});

            return;
        }
     }

    removeComment();

    removeChooseOption();


    question.textContent = data[index].question;
    let i = 0;
    options.forEach((option)=>{
    option.textContent = data[index].options[i];
    i++;
    }); 

    chooseOption.forEach((option)=>{
        option.disabled = false;
    });


    chooseOption.forEach((option)=>{
          const parent = option.parentElement;

           option.onchange = ()=>{
            disableOption();

           const Value = parent.querySelector(".optionValue");
            
            let  obj;
           let GreenFlag = false;
           if(Value.textContent === data[index].correctAnswer){
            obj = new userAnswer(Value.textContent, true,true,parent,option,data[index].correctAnswer);
            GreenFlag = true;
            totalScore++;
            totalScoreValue = String(totalScore).padStart(2,"0");
            score.textContent = `Score: ${totalScoreValue}`;
            correct(Value.textContent);
            ChangeOption(parent,option,GreenFlag);
           }else {
            obj = new userAnswer(Value.textContent, true,false,parent,option,data[index].correctAnswer);
            Incorrect(data[index].correctAnswer);
           ChangeOption(parent,option,GreenFlag);
        }
           userAnswers[index] = obj;

      
       
};

});

}
function disableOption(){
    chooseOption.forEach((option)=>{
        option.disabled = true;
    });
}


  
function updateButtons(){
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = false;
}





function correct(Value){

    const result = document.createElement("div");
    const comment = document.createElement("div");
    const commenth3 = document.createElement("h3");
    const commentp = document.createElement("p");
    const icon = document.createElement("i");

    icon.className = "fa-regular fa-face-grin-stars";
    icon.classList.add("fa-face-grin-stars");
    icon.style.fontSize = "2rem";
    result.appendChild(icon);

    commenth3.textContent = `Correct! ${Value} is the right answer.`;
    commenth3.style.color = "white";
    commenth3.style.textShadow = "0 0 5px #bbf7d0,  0 0 12px #4ade80,   0 0 25px #22c55e,  0 0 40px #22c55e80";
    commenth3.style.animation = "trophyGlow 2s ease-in-out infinite";
    commenth3.classList.add("CorrectComment");
    commentp.textContent = `🌟 Great job! You earned 1 point.`;
    commentp.style.color = "#fff7ae";

    comment.appendChild(commenth3);
    comment.appendChild(commentp);
    comment.classList.add("ResponseComment");

    result.appendChild(comment);
    result.style.background = "linear-gradient(135deg,#22c55e,#16a34a,#14532d)";
    result.style.borderColor = "#97ffc8";
    result.style.boxShadow = "0 0 15px #22c55e80,0 0 30px #22c55e40,  inset 0 0 10px #ffffff20";
    result.style.animation = "glowPulse 2s infinite alternate";
    result.classList.add("Correct");
    optionList.appendChild(result);

}
function Incorrect(Value){
    const result = document.createElement("div");
    const comment = document.createElement("div");
    const commenth3 = document.createElement("h3");
    const commentp = document.createElement("p");
    const icon = document.createElement("i");

    icon.className = "fa-solid fa-triangle-exclamation";
    icon.classList.add("fa-triangle-exclamation");
    icon.style.fontSize = "2rem";
    result.appendChild(icon);

    commenth3.textContent = `InCorrect! The correct answer is ${Value}.`;
    commenth3.style.color = "white";
    commenth3.style.textShadow = "0 0 5px #fecaca,  0 0 12px #f87171,   0 0 25px #ef4444,  0 0 40px #ef444480";
    commenth3.style.animation = "trophyGlowRed 2s ease-in-out infinite";
    commenth3.classList.add("CorrectComment");
    commentp.textContent = `😔 Better luck next time. No points earned.`;
    commentp.style.color = "#fca5a5";

    comment.appendChild(commenth3);
    comment.appendChild(commentp);
    comment.classList.add("ResponseComment");

    result.appendChild(comment);
    result.style.background = "linear-gradient(135deg,#ef4444, #b91c1c, #450a0a)";
    result.style.borderColor = "#ff9c9c";
    result.style.boxShadow = "0 0 15px #ef444480,0 0 30px #ef444440,  inset 0 0 10px #ffffff20";
    result.style.animation = "glowPulseRed 2s infinite alternate";
    result.classList.add("Correct");
    optionList.appendChild(result);

}

function ChangeOption(parent, option, GreenFlag){
    if(GreenFlag === true){
        parent.style.color = "white";
        parent.style.borderColor = "#97ffc8";
        parent.style.background = "linear-gradient(110deg,#22c55e,#16a34a,#14532d)";
        parent.style.boxShadow = "0 0 15px #22c55e80, 0 0 30px #22c55e40";
        option.classList.add("correct");
        option.disabled = true;
        option.checked = true;
        let icon = parent.querySelector(".iconOption i");
        icon.style.background = "#bbf7d0";
        icon.style.color = "#22c55e";
        icon.style.border = "0.1rem solid #22c55e";
        icon.style.boxShadow = "0 0 10px #22c55e80,  0 0 20px #22c55e40";

    }else{
       parent.style.color = "white";
       parent.style.borderColor = "#ff9c9c";
       parent.style.background = "linear-gradient(110deg,#ef4444,#b91c1c,#450a0a)";
       parent.style.boxShadow = "0 0 15px #ef444480, 0 0 30px #ef444440";

       option.classList.add("incorrect");
       option.checked = true;
       option.disabled = true;

      let icon = parent.querySelector(".iconOption i");
      icon.style.background = "#fecaca";   // light red background
      icon.style.color = "white";
      icon.style.border = "0.1rem solid #ef4444";
      icon.style.boxShadow = "0 0 10px #ef444480, 0 0 20px #ef444440"; 
 
    }

}

function removeComment(){
    const result = optionList.querySelector(".Correct");
    if(result){
          optionList.removeChild(result);
    }
}

function removeChooseOption(){
        chooseOption.forEach((option)=>{
            if(option.classList.contains("correct") || option.classList.contains("incorrect")){
                const parent = option.parentElement;
                parent.style.color = "";
                parent.style.borderColor = "";
                parent.style.background = "";
                parent.style.boxShadow = "";
                parent.classList.add("option");
                option.classList.remove("correct");
                option.classList.remove("incorrect");
                option.disabled = false;
                option.checked = false;
                const iconOption = parent.querySelector(".iconOption");
                const icon = parent.querySelector(".iconOption i");
                icon.style.background = "";
                icon.style.color = "";
                icon.style.border = "";
                icon.style.boxShadow = "";
                iconOption.classList.add("iconOption");


            }
        });
    
}

let HighestScore = Number(localStorage.getItem("HighestScore")) || 0;
let HistoryRecords = JSON.parse(localStorage.getItem("HistoryRecords")) || [];

class history{
    constructor(highScore, day){
        this.highScore = highScore;
        this.day = day;
    }

}
function sendData(){

    
    localStorage.setItem("spendTime",spendTime);
    localStorage.setItem("userAnswers", JSON.stringify(userAnswers));
    localStorage.setItem("totalScore",totalScore);
    localStorage.setItem("HighestScore", HighestScore);
    localStorage.setItem("lastPlay",lastPlay);
    localStorage.setItem("HistoryRecords", JSON.stringify(HistoryRecords));

}





function updateHistory(score){
    const today = new Date().toISOString().split("T")[0];
    const record = HistoryRecords.find(h=> h.day === today);
    if(record){
        if(score > record.highScore){
            record.highScore = score;
        }
    }else{
        HistoryRecords.push(new history(score,today));
    }
    if(score > HighestScore){
        HighestScore = score;
    }
}  

