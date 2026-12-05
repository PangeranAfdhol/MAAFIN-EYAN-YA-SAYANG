// --- CONFIG (easy to change) ---
const config = {
    girlfriendName: "Sayang",
    senderName: "Aku"
};

// --- STATE ---
const state = {
    currentScene: 'scene-intro',
    moodSelected: false,
    giftOpened: false,
    forgiven: false
};

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
    // Apply config
    document.querySelectorAll('#senderNameDisplay').forEach(el => el.textContent = config.senderName);

    // Scene setup
    showScene('scene-intro');

    // Init games
    setupMoodBooster();

    // Music setup
    const music = document.getElementById('bgMusic');
    const toggle = document.getElementById('musicToggle');

    const startMusic = () => {
        music.play().then(() => {
            toggle.textContent = '⏸️';
        }).catch(() => {});
        document.removeEventListener('click', startMusic);
    };

    document.addEventListener('click', startMusic);

    toggle.onclick = (e) => {
        e.stopPropagation();
        if (music.paused) {
            music.play();
            toggle.textContent = '⏸️';
        } else {
            music.pause();
            toggle.textContent = '🎵';
        }
    };
});

// --- Scene Navigation ---
function showScene(sceneId) {
    const scenes = document.querySelectorAll('.scene');
    scenes.forEach(scene => {
        scene.classList.remove('active');
        scene.style.display = 'none';
    });

    const target = document.getElementById(sceneId);
    if (target) {
        target.style.display = 'flex';
        setTimeout(() => target.classList.add('active'), 10);
        state.currentScene = sceneId;
    }
}

function nextScene() {
    const order = [
        'scene-intro',
        'scene-message1',
        'scene-game1',
        'scene-message2',
        'scene-message3',
        'scene-game3',
        'scene-surprise',
        'scene-final-game',
        'scene-final'
    ];

    const idx = order.indexOf(state.currentScene);
    if (idx >= 0 && idx < order.length - 1) {
        showScene(order[idx + 1]);
    }
}

// --- Message 1: Apology Reveal ---
function revealApology() {
    const btn = document.getElementById('btnMessage1');
    btn.classList.add('hidden');

    const apology = document.getElementById('hiddenApology');
    apology.classList.add('show');

    setTimeout(() => {
        document.getElementById('btnNext1').classList.remove('hidden');
    }, 800);
}

// --- Game 1: Kuis Senyum ---
function setupMoodBooster() {
    const quizData = [
        { q: "Siapa sih cewek yang paling cantik di dunia?", a: ["Ainiii", "Pasti Ainiii", "Ya jelas Aini Dongg 💖"] },
        { q: "Seberapa sayang Ayang ke Eyan?", a: ["Sayang banget", "Sayang pol", "Sayang bingits 😘"] },
        { q: "Kalau Eyan ngajak baikan, jawabannya ayang apa?", a: ["Mau banget", "Mau aja", "Mau bangett dongss🤗"] }
    ];
    let step = 0;
    const qEl = document.getElementById('quizQuestion');
    const container = document.getElementById('quizContainer');
    const bar = document.getElementById('energyBar');
    const successDiv = document.getElementById('game1Success');

    function loadStep() {
        if (step >= quizData.length) {
            nextScene();
            return;
        }

        bar.style.width = `${(step / quizData.length) * 100}%`;
        qEl.textContent = quizData[step].q;
        container.innerHTML = '';
        quizData[step].a.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'btn-secondary';
            btn.textContent = opt;
            btn.style.width = '100%';
            btn.onclick = () => { step++; loadStep(); };
            container.appendChild(btn);
        });
    }
    loadStep();
}

// --- Game 3: Mood Slider ---
function updateMood(value) {
    const display = document.getElementById('moodDisplay');
    const response = document.getElementById('moodResponse');

    const moods = ['😐', '😑', '😒', '😤', '😡'];
    const messages = [
        'B aja',
        'Dikit',
        'Kesel aja',
        'Kesel bingittt',
        'Muarah poll'
    ];

    display.textContent = moods[value];
    response.textContent = messages[value];

    state.moodSelected = true;

    // Character reaction
    const charBody = document.getElementById('characterBody');
    const speech = document.getElementById('characterSpeech');

    if (value == 3) {
        speech.textContent = 'Maaf banget...';
    } else if (value == 4) {
        speech.textContent = 'Aku ngerti...';
    } else {
        speech.textContent = 'Hai';
    }
}

// --- Surprise Gift ---
let giftOpened = false;

function openGift() {
    if (giftOpened) return;
    giftOpened = true;

    const box = document.getElementById('giftBox');
    const content = document.getElementById('surpriseContent');

    box.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    box.style.transform = 'scale(1.2) rotate(-10deg)';

    // Confetti pop!
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
    });

    setTimeout(() => {
        box.innerHTML = '';
        content.classList.remove('hidden');
    }, 500);
}

// --- Final Forgiveness ---
function handleForgive(forgiven) {
    const refuseBtn = document.getElementById('btnRefuse');
    const response = document.getElementById('refuseResponse');

    state.forgiven = forgiven;

    if (forgiven) {
        // Confetti!
        launchConfetti();

        // Show success message
        let count = 0;
        const interval = setInterval(() => {
            if (count >= 5) {
                clearInterval(interval);
                nextScene();
            }
            count++;
            launchConfetti();
        }, 300);
    } else {
        const messages = [
            'aaa plis tekan tombol "udahh" sayanggg.',
            'wleee',
            'Eyan tunggu ya',
            'Pokoknya eyan bakalan tunggu sampe ayang tekan "udahh😜" '
        ];

        const randomMsg = messages[Math.floor(Math.random() * messages.length)];
        response.textContent = randomMsg;

        // Slightly nudge the button
        refuseBtn.style.transform = 'scale(1.1)';
        setTimeout(() => {
            refuseBtn.style.transform = 'scale(1)';
        }, 200);

        // Move next button up
        const successDiv = document.querySelector('#scene-final-game .card');
        setTimeout(() => {
            response.style.marginTop = '5px';
            const nextBtn = document.createElement('button');
            nextBtn.className = 'btn-primary';
            nextBtn.textContent = 'lanjut →';
            nextBtn.onclick = () => {
                // Check if they clicked "boleh" before proceeding
                if (!state.forgiven) {
                    response.textContent = 'Ayang bisa pilih "boleh" kapan saja...';
                    setTimeout(() => {
                        nextScene();
                    }, 800);
                } else {
                    nextScene();
                }
            };
            successDiv.appendChild(nextBtn);
        }, 600);
    }
}

function launchConfetti() {
    if (typeof confetti === 'undefined') return;

    const scalar = 2.5;
    confetti({
        particleCount: 6,
        spread: 90,
        origin: { y: 0.65 },
        startVelocity: 30 + Math.random() * 20,
        ticks: 60,
        zIndex: 0,
        // Use the site's color palette
        colors: ['#2d2d2d', '#f4eee6', '#fce4ec', '#e8f5e9', '#ede7f6'],
        shapes: ['square'],
        scalar: scalar
    });
}

// --- Close Letter ---
function closeLetter() {
    const finalCard = document.getElementById('finalCard');
    const envelope = document.getElementById('closedEnvelope');

    finalCard.style.transition = 'all 0.4s ease';
    finalCard.style.transform = 'scale(0.95)';
    finalCard.style.opacity = '0';

    setTimeout(() => {
        finalCard.classList.add('hidden');
        envelope.classList.remove('hidden');
        envelope.style.opacity = '0';
        setTimeout(() => {
            envelope.style.transition = 'opacity 0.4s ease';
            envelope.style.opacity = '1';
        }, 50);
    }, 400);
}
