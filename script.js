// Constants
const MAX_ANGER = 100;
const DAILY_INCREASE = 3;
const SPECIAL_INCREASE = 5;

// Data
const dailyReasons = [
    "Trafik çok sıkışıktı",
    "İş yerinde gerginlik",
    "Hava çok bunaltıcı",
    "Uykumu alamadım",
    "Gürültüden rahatsız oldum",
    "Bir yere geç kaldım",
    "İnternet çok yavaş",
    "Sıra beklemek zorunda kaldım",
    "Kahve döküldü"
];

const specialReasons = [
    "Aile ile tartışma",
    "Sevgiliyle kavga",
    "Maddi beklenmedik ödeme",
    "Haksızlığa uğradım",
    "Büyük bir hayal kırıklığı",
    "Önemli bir eşyam kırıldı",
    "Verilen söz tutulmadı"
];

// State
let angerLevel = 0;
let history = [];
let heartInterval;

// DOM Elements
const circle = document.querySelector('.progress-ring__circle');
const radius = circle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;
const percentageEl = document.getElementById('anger-percentage');
const statusTextEl = document.getElementById('status-text');
const historyListEl = document.getElementById('history-list');
const modalEl = document.getElementById('warning-modal');
const reasonModalEl = document.getElementById('reason-modal');
const reasonListEl = document.getElementById('reason-list');
const reasonTitleEl = document.getElementById('reason-title');
const heartsContainerEl = document.getElementById('hearts-container');
const root = document.documentElement;

// Initialization
circle.style.strokeDasharray = `${circumference} ${circumference}`;
circle.style.strokeDashoffset = circumference;

function init() {
    loadData();
    updateUI();
}

// Logic
function openReasonModal(type) {
    reasonModalEl.classList.remove('hidden');
    reasonListEl.innerHTML = '';

    let list = [];
    let increase = 0;

    if (type === 'daily') {
        reasonTitleEl.textContent = "Günlük Sebep Seç (+%3)";
        list = dailyReasons;
        increase = DAILY_INCREASE;
    } else {
        reasonTitleEl.textContent = "Özel Sebep Seç (+%5)";
        list = specialReasons;
        increase = SPECIAL_INCREASE;
    }

    list.forEach(reason => {
        const btn = document.createElement('button');
        btn.className = 'btn-reason-option';
        btn.textContent = reason;
        btn.onclick = () => {
            confirmReason(type, reason, increase);
        };
        reasonListEl.appendChild(btn);
    });
}

function closeReasonModal() {
    reasonModalEl.classList.add('hidden');
}

function confirmReason(type, reasonText, increase) {
    closeReasonModal();

    // Increase Anger
    angerLevel = Math.min(angerLevel + increase, MAX_ANGER);

    // Add to History
    const log = {
        id: Date.now(),
        type: type,
        reason: reasonText,
        amount: increase,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    };
    history.unshift(log); // Add to top

    // Save and Update
    saveData();
    updateUI();
    checkLimit();
}

// Wrapper for HTML onclick
function addReason(type) {
    openReasonModal(type);
}

function relax() {
    angerLevel = 0;

    // Add a "Relaxed" log
    history.unshift({
        id: Date.now(),
        type: 'relax',
        reason: 'Rahatlandı',
        amount: 0,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    });

    saveData();
    updateUI();
    closeModal();
}

function clearHistory() {
    if (confirm("Geçmişi temizlemek istediğine emin misin?")) {
        history = [];
        saveData();
        updateUI();
    }
}

function checkLimit() {
    if (angerLevel >= MAX_ANGER) {
        showModal();
    }
}

// UI Updates
function updateUI() {
    // 1. Update Circle
    const offset = circumference - (angerLevel / 100) * circumference;
    circle.style.strokeDashoffset = offset;

    // 2. Update Text
    percentageEl.textContent = angerLevel;

    // 3. Update Colors & Status
    let color = '#22c55e'; // Green
    let status = 'Sakin';

    if (angerLevel > 30) { color = '#84cc16'; status = 'Gergin'; } // Lime
    if (angerLevel > 50) { color = '#eab308'; status = 'Sinirli'; } // Yellow
    if (angerLevel > 75) { color = '#f97316'; status = 'Çok Sinirli'; } // Orange
    if (angerLevel >= 90) { color = '#ef4444'; status = 'Patlamak Üzere'; } // Red

    root.style.setProperty('--primary-color', color);
    root.style.setProperty('--accent-glow', `${color}33`); // 20% opacity hex
    statusTextEl.textContent = status;
    statusTextEl.style.color = color;

    // 4. Update History
    renderHistory();
}

function renderHistory() {
    historyListEl.innerHTML = '';
    history.forEach(item => {
        const li = document.createElement('li');
        li.className = 'history-item';

        if (item.type === 'relax') {
            li.innerHTML = `
                <span class="history-time">${item.timestamp}</span>
                <span class="history-reason" style="color: var(--primary-color)">🧘 ${item.reason}</span>
            `;
        } else {
            li.innerHTML = `
                <span class="history-time">${item.timestamp}</span>
                <span class="history-reason">${item.reason}</span>
                <span class="history-amount ${item.type}">+${item.amount}%</span>
            `;
        }
        historyListEl.appendChild(li);
    });
}

function showModal() {
    modalEl.classList.remove('hidden');
    startHearts();
}

function closeModal() {
    modalEl.classList.add('hidden');
    stopHearts();
}

// Heart Animation Logic
function startHearts() {
    if (heartInterval) clearInterval(heartInterval);
    heartsContainerEl.innerHTML = ''; // Clear old hearts

    heartInterval = setInterval(() => {
        createHeart();
    }, 300);
}

function stopHearts() {
    if (heartInterval) clearInterval(heartInterval);
    heartsContainerEl.innerHTML = '';
}

function createHeart() {
    const heart = document.createElement('div');
    heart.classList.add('heart');
    heart.textContent = '❤️';

    // Random Position and Size
    const left = Math.random() * 100;
    const size = Math.random() * 1.5 + 0.5; // 0.5rem to 2rem
    const duration = Math.random() * 2 + 3; // 3s to 5s

    heart.style.left = `${left}%`;
    heart.style.fontSize = `${size}rem`;
    heart.style.animationDuration = `${duration}s`;

    heartsContainerEl.appendChild(heart);

    // Cleanup
    setTimeout(() => {
        heart.remove();
    }, duration * 1000);
}

// Storage
function saveData() {
    localStorage.setItem('sinirMetreData', JSON.stringify({
        level: angerLevel,
        history: history
    }));
}

function loadData() {
    const data = localStorage.getItem('sinirMetreData');
    if (data) {
        const parsed = JSON.parse(data);
        angerLevel = parsed.level || 0;
        history = parsed.history || [];
    }
}

// Run
init();
