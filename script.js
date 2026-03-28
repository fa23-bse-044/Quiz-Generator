let studentData = {};
let idx = 0, score = 0, timer, timeLeft = 15, quizHistory = [];

const questions = [
    { q: "Which JS keyword declares a block-scoped variable?", a: ["const", "let", "var", "all of these"], c: 1 },
    { q: "Which method selects element by ID in JavaScript?", a: ["querySelector", "getElementById", "getElementByClass", "id()"], c: 1 },
    { q: "Which HTML attribute is used to link CSS?", a: ["href", "rel", "src", "link"], c: 1 },
    { q: "Which method removes the last element of an array?", a: ["push()", "pop()", "shift()", "splice()"], c: 1 },
    { q: "Which CSS property changes text color?", a: ["text-style", "font-weight", "color", "background"], c: 2 }
];

// Start Quiz Button Logic
document.getElementById('start-btn').onclick = () => {
    studentData = {
        name: document.getElementById('input-name').value,
        reg: document.getElementById('input-reg').value,
        dept: document.getElementById('input-dept').value,
        sem: document.getElementById('input-sem').value
    };

    if (!studentData.name || !studentData.reg) {
        alert("Please fill in Name and Registration Number!");
        return;
    }

    document.getElementById('entry-screen').classList.add('d-none');
    document.getElementById('quiz-card').classList.remove('d-none');
    initQuiz();
};

function initQuiz() {
    questions.sort(() => Math.random() - 0.5);
    const bar = document.getElementById('segmentedBar');
    for(let i=0; i<5; i++) bar.innerHTML += `<div class="seg"></div>`;
    loadQuestion();
}

function loadQuestion() {
    clearInterval(timer);
    timeLeft = 15;
    const q = questions[idx];
    document.getElementById('timer').innerText = `Time Left: ${timeLeft}s`;
    document.getElementById('q-count').innerText = `Question ${idx + 1} / 5`;
    document.getElementById('q-text').innerText = q.q;
    
    const container = document.getElementById('options-container');
    container.innerHTML = '';
    q.a.forEach((opt, i) => {
        container.innerHTML += `<button class="btn opt-btn" onclick="check(${i}, this)">${opt}</button>`;
    });

    document.getElementById('next-btn').classList.add('d-none');
    timer = setInterval(() => {
        timeLeft--;
        document.getElementById('timer').innerText = `Time Left: ${timeLeft}s`;
        if(timeLeft <= 0) check(-1, null);
    }, 1000);
}

function check(selected, btn) {
    clearInterval(timer);
    const correctIdx = questions[idx].c;
    const btns = document.querySelectorAll('.opt-btn');
    
    if(selected === correctIdx) score++;
    if(btn) btn.classList.add(selected === correctIdx ? 'correct' : 'wrong');
    btns[correctIdx].classList.add('correct');
    btns.forEach(b => b.disabled = true);
    
    document.querySelectorAll('.seg')[idx].classList.add('active');
    document.getElementById('next-btn').classList.remove('d-none');
    
    quizHistory.push({
        q: questions[idx].q,
        u: selected === -1 ? "Timed Out" : questions[idx].a[selected],
        c: questions[idx].a[correctIdx],
        s: selected === correctIdx ? 'Correct' : 'Incorrect'
    });
}

document.getElementById('next-btn').onclick = () => {
    idx++;
    if(idx < 5) loadQuestion();
    else showResults();
};

function showResults() {
    document.getElementById('quiz-card').classList.add('d-none');
    document.getElementById('result-screen').classList.remove('d-none');
    document.getElementById('final-score').innerText = score;
    
    document.getElementById('display-student-info').innerHTML = `
        <strong>Name:</strong> ${studentData.name}<br>
        <strong>Reg No:</strong> ${studentData.reg}<br>
        <strong>Dept:</strong> ${studentData.dept} | <strong>Semester:</strong> ${studentData.sem}
    `;
}

// PDF Generation with Student Info
document.getElementById('pdf-btn').onclick = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Header Info 
    doc.setFontSize(16);
    doc.text("COMSATS University Islamabad - Quiz Result", 14, 20);
    doc.setFontSize(11);
    doc.text(`Student Name: ${studentData.name}`, 14, 30);
    doc.text(`Registration No: ${studentData.reg}`, 14, 36);
    doc.text(`Department: ${studentData.dept} (${studentData.sem} Semester)`, 14, 42);
    doc.text(`Final Score: ${score} / 5`, 14, 48);

    doc.autoTable({
        startY: 55,
        head: [['#', 'Question', 'Your Answer', 'Correct', 'Status']],
        body: quizHistory.map((h, i) => [i+1, h.q, h.u, h.c, h.s]),
        theme: 'striped'
    });

    doc.save(`${studentData.name}_Quiz_Result.pdf`);
};

// Theme Toggle
document.getElementById('themeToggle').onclick = () => {
    const body = document.documentElement;
    const isDark = body.getAttribute('data-bs-theme') === 'dark';
    body.setAttribute('data-bs-theme', isDark ? 'light' : 'dark');
    document.getElementById('themeToggle').innerText = isDark ? "🌙 Dark Mode" : "☀️ Light Mode";
};