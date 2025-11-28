const questionsDiv = document.getElementById("questionsDiv");
const blanksDiv = document.getElementById("blanksDiv");
const blanksIndex = document.getElementById("blanksIndex");
const answersDiv = document.getElementById("answersDiv");

const checkAnswer = document.getElementById("checkAnswer");
const test = document.querySelector(".checkAnswerIcons")
const generateType = document.getElementById("generateType");
const numOfQuestions = document.getElementById("numOfQuestions");

const submit = document.getElementById("submit")
const quizPart = document.getElementById("quizPart")
const questionMark = document.querySelectorAll(".questionMark")
const body = document.body

let currentDragElement

let currentMode = document.querySelector('input[type=radio]:checked');
let variant = "A"
let bothVariants = false
let bothVariantsOrder = [];

async function main(num) {

    let questions = await readFile("json_files/draft.json")
    questions = questions["questions"]
    numOfQuestions.max = questions.length

    let randomID;
    let randomQuestion

    let generatedQuestionsList = generateQuestions(num);
    generateBlanks(generatedQuestionsList)

    submit.onclick = function() {generateAnswers(generatedQuestionsList)

        submit.style.display = "none"
        checkAnswer.style.display = "block"
        let allInput = blanksDiv.querySelectorAll("input")

        allInput.forEach(element => {
            element.disabled = true
            element.style.color = "black"
        })

        dragAndDrop()
    }

    function generateQuestions(amount) {

        let questionsOrder = [];
        let questionText;

        for (let i = 0; i < amount; i++){

            if (bothVariants) {
                variant = String.fromCharCode(Math.round(Math.random()) + 65)
                bothVariantsOrder.push(variant)
            }

            randomID = Math.floor(Math.random() * questions.length);
            randomQuestion = document.createElement("p");

            if (questions[randomID]["alt"]) {
                questionText = questions[randomID][variant]["question"]
            } else {
                questionText = questions[randomID]["question"]
            }

            randomQuestion.textContent = `(${i + 1}). ${questionText}`;

            questionsOrder.push(questions[randomID]);
            questions.splice(randomID, 1)

            questionsDiv.appendChild(randomQuestion);
        }

        return questionsOrder
    };

    function generateBlanks(list) {

        let blanksAmount
        let blanksClone
        let index

        let newline

        list.forEach(element => {

            if (bothVariants) {
                variant = bothVariantsOrder[list.indexOf(element)]
            }

            if (element["alt"]) {
                blanksAmount = element[variant]["answer"].length
            } else {
                blanksAmount = element["answer"].length
            }

            for (let i = 0; i < blanksAmount; i++) {
                blanksClone = document.createElement("input");
                blanksClone.style.marginBottom = "14px"
                blanksClone.style.marginRight = "14px"

                blanksDiv.appendChild(blanksClone)
            }

            newline = document.createElement("br");
            blanksDiv.appendChild(newline);

        });

        for (let i = 0; i < list.length; i++) {
            index = document.createElement("p");
            index.textContent = `(${i + 1}). `;

            blanksIndex.appendChild(index);
        }
    }

    function generateAnswers(list) {

        let answersAmount
        let answersClone
        let newDiv

        list.forEach(element => {

            if (bothVariants) {
                variant = bothVariantsOrder[list.indexOf(element)]
            }

            if (element["alt"]) {
                answersAmount = element[variant]["question"].match(/____/g).length
            } else {
                answersAmount = element["question"].match(/____/g).length
            }
            
            newDiv = document.createElement("div");
            newDiv.className = "test"

            answersDiv.appendChild(newDiv);

            for (let i = 0; i < answersAmount; i++) {

                answersClone = document.createElement("span");

                if (answersAmount > 1) {

                    if (element["alt"]) {
                        answersClone.textContent = `(${String.fromCharCode(i + 97)}). ${element[variant]["answer"][i]}`
                    } else {
                        answersClone.textContent = `(${String.fromCharCode(i + 97)}). ${element["answer"][i]}`
                    }
                
                } else {

                    if (element["alt"]) {
                        answersClone.textContent = element[variant]["answer"][i]
                    } else {
                        answersClone.textContent = element["answer"][i]
                    }
                    
                }

                answersClone.style.marginRight = "10px"

                newDiv.appendChild(answersClone);

            }

        });

    }

    async function readFile(path) {

        const response = await fetch(path);
        const jsonData = await response.json(); // Parse the JSON response
        return jsonData;

    }
}

main(10)

function switchMode() {

    currentMode = document.querySelector('#switchMode > input[type=radio]:checked');

    if (currentMode.id == "darkMode") {

        body.style.backgroundColor = "rgb(26, 26, 30)"
        body.style.color = "rgb(255, 255, 255)"
        questionMark.forEach(element => {
            element.src = "Icons/questionMarkWhite.svg"
        })

    } else {

        body.style.backgroundColor = "rgb(255, 255, 255)"
        body.style.color = "rgb(0, 0, 0)"
        questionMark.forEach(element => {
            element.src = "Icons/questionMarkBlack.svg"
        })

    }
    
}

function switchVariant() {

    currentVariant = document.querySelector('#form > input[type=radio]:checked');
    if (currentVariant.id == "variantA") {
        variant = "A"
        bothVariants = false
    } else if (currentVariant.id == "variantB") {
        variant = "B"
        bothVariants = false
    } else {
        bothVariants = true
    }

}

function dragAndDrop() {

    let allInput = blanksDiv.querySelectorAll("input")
    allInput.forEach(element => {

        element.addEventListener("dragover", (event) => {
            event.preventDefault();
        })

        element.addEventListener("drop", (event) => {
            event.preventDefault();
            if (currentDragElement == "check") {
                element.style.backgroundColor = "rgb(100, 255, 100)"
            } else if (currentDragElement == "cross") {
                element.style.backgroundColor = "rgb(255, 100, 100)"
            }
        })
    })

    checkAnswer.childNodes.forEach(element => {
        element.addEventListener("mousedown", function() {
            currentDragElement = element.id
        })
    })
}

generateType.onclick = function() {

    let value = Number(numOfQuestions.value)
    let max = Number(numOfQuestions.max)

    if (value >= 1 && value <= max) {
        switchVariant()
        main(value)
        revertEverything()
    }

}

function revertEverything() {

    quizPart.childNodes.forEach(element => {

        if (element.nodeName == "DIV") {

            while (element.firstChild) {
                element.removeChild(element.firstChild);
            }

        }
    })

    submit.style.display = "block"
    checkAnswer.style.display = "none"
    bothVariantsOrder = []

}
