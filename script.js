// Database Level TTS - Tema: Komputer & Internet Dasar (Mudah)
const levelData = [
    {
        level: 1,
        title: "Level 1",
        theme: "Internet Sehari-hari",
        gridSize: 8,
        timeLimit: 180,
        words: [
            { id: "W1", number: 1, direction: "across", word: "GOOGLE", clue: "Mesin pencari website paling populer di dunia", x: 1, y: 2 },
            { id: "W2", number: 2, direction: "down", word: "EMAIL", clue: "Surat elektronik untuk kirim pesan/file", x: 5, y: 1 },
            { id: "W3", number: 3, direction: "across", word: "LINK", clue: "Alamat web yang kalau diklik langsung pindah halaman", x: 4, y: 5 }
        ]
    },
    {
        level: 2,
        title: "Level 2",
        theme: "Perangkat Komputer",
        gridSize: 8,
        timeLimit: 240,
        words: [
            { id: "W1", number: 1, direction: "across", word: "MOUSE", clue: "Alat penunjuk berbentuk seperti tikus untuk geser kursor", x: 1, y: 2 },
            { id: "W2", number: 2, direction: "down", word: "MONITOR", clue: "Layar tempat menampilkan gambar dan video di komputer", x: 1, y: 2 },
            { id: "W3", number: 3, direction: "across", word: "KEYBOARD", clue: "Papan ketik penuh huruf dan angka", x: 0, y: 5 }
        ]
    },
    {
        level: 3,
        title: "Level 3",
        theme: "Keamanan Akun",
        gridSize: 9,
        timeLimit: 300,
        words: [
            { id: "W1", number: 1, direction: "across", word: "PASSWORD", clue: "Kata sandi rahasia untuk masuk ke akun sosial media", x: 1, y: 3 },
            { id: "W2", number: 2, direction: "down", word: "HACKER", clue: "Orang yang suka membobol atau mencuri akun orang", x: 2, y: 1 },
            { id: "W3", number: 3, direction: "across", word: "VIRUS", clue: "Program jahat yang bikin komputer jadi lemot atau rusak", x: 2, y: 6 }
        ]
    }
];

let currentLevelIndex = 0;
let score = 0;
let timerInterval;
let timeLeft = 0;
let selectedWordObj = null; 

const gridContainer = document.getElementById("crossword-grid");
const acrossCluesEl = document.getElementById("across-clues");
const downCluesEl = document.getElementById("down-clues");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");
const levelTitleEl = document.getElementById("level-title");
const levelThemeEl = document.getElementById("level-theme");
const answerInput = document.getElementById("user-answer-input");
const resultModal = document.getElementById("result-modal");

window.addEventListener("DOMContentLoaded", () => {
    loadLevel(currentLevelIndex);
    document.getElementById("btn-submit-answer").addEventListener("click", submitAnswer);
    answerInput.addEventListener("keypress", (e) => { if (e.key === "Enter") submitAnswer(); });
    document.getElementById("btn-restart").addEventListener("click", () => { toggleModal(false); loadLevel(currentLevelIndex); });
    document.getElementById("btn-next").addEventListener("click", nextLevel);
});

function loadLevel(index) {
    clearInterval(timerInterval);
    const lvl = levelData[index];
    
    levelTitleEl.innerText = lvl.title;
    levelThemeEl.innerText = `Tema: ${lvl.theme}`;
    scoreEl.innerText = score;
    timeLeft = lvl.timeLimit;
    selectedWordObj = null;
    answerInput.value = "";
    answerInput.placeholder = "Klik salah satu pertanyaan di bawah...";
    startTimer();

    document.documentElement.style.setProperty('--grid-size', lvl.gridSize);
    gridContainer.innerHTML = "";
    acrossCluesEl.innerHTML = "";
    downCluesEl.innerHTML = "";

    const gridMatrix = Array(lvl.gridSize).fill(null).map(() => Array(lvl.gridSize).fill(null));

    lvl.words.forEach(w => {
        let currentX = w.x;
        let currentY = w.y;
        
        for (let i = 0; i < w.word.length; i++) {
            if (!gridMatrix[currentY][currentX]) {
                gridMatrix[currentY][currentX] = { char: w.word[i], number: i === 0 ? w.number : null };
            } else if (i === 0) {
                gridMatrix[currentY][currentX].number = w.number;
            }
            if (w.direction === "across") currentX++;
            if (w.direction === "down") currentY++;
        }

        // BIKIN LIST PERTANYAAN
        const li = document.createElement("li");
        li.innerText = `${w.number}. ${w.clue} (${w.word.length} Huruf)`;
        
        // Event Listener Klik Pertanyaan
        li.addEventListener("click", () => {
            document.querySelectorAll(".clues-section li").forEach(el => el.classList.remove("selected-clue"));
            li.classList.add("selected-clue");
            selectedWordObj = w;
            answerInput.placeholder = `Jawab No.${w.number} (${w.direction === 'across' ? 'Mendatar' : 'Menurun'})...`;
            answerInput.focus();
        });
        
        // Memisahkan list ke kolom Mendatar / Menurun yang benar
        if (w.direction === "across") {
            acrossCluesEl.appendChild(li);
        } else {
            downCluesEl.appendChild(li);
        }
    });

    // GAMBAR KOTAK GRID TTS
    for (let r = 0; r < lvl.gridSize; r++) {
        for (let c = 0; c < lvl.gridSize; c++) {
            const cell = gridMatrix[r][c];
            const cellDiv = document.createElement("div");
            cellDiv.className = "tile-container";

            if (cell) {
                const box = document.createElement("div");
                box.className = "tile-cell";
                box.id = `cell-${c}-${r}`;
                box.innerText = ""; 
                box.dataset.realChar = cell.char;

                if (cell.number) {
                    const numSpan = document.createElement("span");
                    numSpan.className = "tile-number";
                    numSpan.innerText = cell.number;
                    cellDiv.appendChild(numSpan);
                }
                cellDiv.appendChild(box);
            } else {
                cellDiv.classList.add("tile-black");
            }
            gridContainer.appendChild(cellDiv);
        }
    }
}

function submitAnswer() {
    if (!selectedWordObj) {
        alert("Pilih dulu pertanyaannya dengan cara klik tulisan soal di bawah!");
        return;
    }

    const inputVal = answerInput.value.trim().toUpperCase();
    
    if (inputVal === selectedWordObj.word) {
        let currentX = selectedWordObj.x;
        let currentY = selectedWordObj.y;

        for (let i = 0; i < selectedWordObj.word.length; i++) {
            const targetCell = document.getElementById(`cell-${currentX}-${currentY}`);
            if (targetCell) {
                targetCell.innerText = selectedWordObj.word[i];
                targetCell.classList.add("tile-correct");
            }
            if (selectedWordObj.direction === "across") currentX++;
            if (selectedWordObj.direction === "down") currentY++;
        }

        score += 20;
        scoreEl.innerText = score;
        answerInput.value = "";
        
        const activeClueLi = document.querySelector(`.clues-section li.selected-clue`);
        if(activeClueLi) {
            activeClueLi.style.textDecoration = "line-through";
            activeClueLi.style.opacity = "0.4";
            activeClueLi.classList.remove("selected-clue");
        }
        
        selectedWordObj = null;
        answerInput.placeholder = "Betul! Pilih soal lain di bawah...";
        
        checkWinCondition();
    } else {
        alert("Jawaban salah, cek lagi ejaannya ya!");
    }
}

function checkWinCondition() {
    const allCells = Array.from(document.querySelectorAll(".tile-cell"));
    const isAllFilledAndCorrect = allCells.every(cell => cell.innerText === cell.dataset.realChar);

    if (isAllFilledAndCorrect) {
        clearInterval(timerInterval);
        score += 50; 
        showResult(true);
    }
}

function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        let minutes = Math.floor(timeLeft / 60);
        let seconds = timeLeft % 60;
        timerEl.innerText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            showResult(false);
        }
    }, 1000);
}

function showResult(isWin) {
    toggleModal(true);
    const status = document.getElementById("modal-status");
    const msg = document.getElementById("modal-message");
    const nextBtn = document.getElementById("btn-next");

    if (isWin) {
        status.innerText = "Mantap Selesai! 🎉";
        msg.innerText = "Semua kotak teka-teki silang berhasil kamu amankan!";
        nextBtn.style.display = currentLevelIndex < levelData.length - 1 ? "block" : "none";
    } else {
        status.innerText = "Waktu Habis! ⏰";
        msg.innerText = "Waktu pengerjaan sudah habis. Yuk coba lagi!";
        nextBtn.style.display = "none";
    }

    document.getElementById("final-score").innerText = score;
    document.getElementById("final-time").innerText = timerEl.innerText;
}

function nextLevel() {
    if (currentLevelIndex < levelData.length - 1) {
        currentLevelIndex++;
        toggleModal(false);
        loadLevel(currentLevelIndex);
    }
}

function toggleModal(show) {
    if(show) resultModal.classList.remove("hidden");
    else resultModal.classList.add("hidden");
}