let currentCoins = 0;
let targetPercent = 0;
let currentIdx = 0;
let gameQuestions = [];
let winChance = 0.55;
let comboCount = 0;
let itemAvailable = true;
let isItemActive = false;

const masterQuestions = [
    { q: "เปิดร้านน้ำลำไยหน้าโรงเรียน?", win: 15, lose: 10 },
    { q: "ซื้อสลากกินแบ่งรัฐบาล 1 ใบ?", win: 55, lose: 15 },
    { q: "ลงทุนกองทุนรวมดัชนี?", win: 12, lose: 5 },
    { q: "ขายของเล่นสะสมแรร์ไอเทม?", win: 25, lose: 15 },
    { q: "เปิดคอร์สสอนพิเศษออนไลน์?", win: 20, lose: 5 },
    { q: "เทรดหุ้นปั่นตามโซเชียล?", win: 40, lose: 45 },
    { q: "รับจ้างพาสุนัขไปเดินเล่น?", win: 8, lose: 2 },
    { q: "ลงทุนคริปโตเหรียญมีม?", win: 45, lose: 50 },
    { q: "ขายแซนวิชหน้าหมู่บ้าน?", win: 12, lose: 6 },
    { q: "ประมูลโมเดลมาเก็งกำไร?", win: 22, lose: 18 },
    { q: "รับกดบัตรคอนเสิร์ต?", win: 30, lose: 12 },
    { q: "ทำสติกเกอร์ไลน์ขาย?", win: 10, lose: 2 },
    { q: "ขายต้นไม้ฟอกอากาศ?", win: 15, lose: 10 },
    { q: "เปิดร้านล้างรองเท้า?", win: 15, lose: 5 },
    { q: "กู้เงินทำธุรกิจเสี่ยงสูง?", win: 40, lose: 60 },
    { q: "รับตัดต่อคลิปสั้น?", win: 18, lose: 5 },
    { q: "ซื้อทองคำแท่งเก็งกำไร?", win: 12, lose: 8 },
    { q: "เปิดตู้หยอดเหรียญอัตโนมัติ?", win: 15, lose: 10 },
    { q: "ขายภาพถ่ายสต็อก?", win: 10, lose: 3 },
    { q: "รับจ้างรีวิวสินค้า?", win: 15, lose: 5 }
];

// ระบบเสียง Web Audio
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSfx(type) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    if (type === 'win') {
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        osc.start(); osc.stop(audioCtx.currentTime + 0.2);
    } else if (type === 'lose') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        osc.start(); osc.stop(audioCtx.currentTime + 0.3);
    }
}

function navTo(screenId) {
    document.querySelectorAll('.screen').forEach(s => {
        if (s.id === screenId) {
            s.classList.remove('hidden-left', 'hidden-right');
            s.classList.add('active');
        } else if (s.classList.contains('active')) {
            s.classList.replace('active', 'hidden-left');
        }
    });
}

function startGame(difficulty) {
    currentCoins = 0; currentIdx = 0; comboCount = 0;
    itemAvailable = true; isItemActive = false;
    targetPercent = difficulty * 100;
    gameQuestions = [...masterQuestions].sort(() => Math.random() - 0.5);

    if(difficulty <= 0.4) winChance = 0.75;
    else if(difficulty <= 0.6) winChance = 0.60;
    else if(difficulty <= 0.8) winChance = 0.45;
    else winChance = 0.35;

    const btn = document.getElementById('item-btn');
    btn.classList.remove('item-used');
    btn.innerText = "✨ ไอเทม: ขอให้แม่ช่วย (เหลือ 1)";

    document.getElementById('target-line').style.bottom = targetPercent + '%';
    document.getElementById('jar-fill').style.height = '0%';
    document.getElementById('current-percent').innerText = '0';
    navTo('jar-screen');
    setTimeout(nextQuestion, 1800);
}

function usePowerItem() {
    if (itemAvailable) {
        isItemActive = true; itemAvailable = false;
        const btn = document.getElementById('item-btn');
        btn.classList.add('item-used');
        btn.innerText = "✨ เปิดใช้งานแล้ว!";
        document.getElementById('question-text').classList.add('item-active-text');
    }
}

function nextQuestion() {
    if (currentCoins >= targetPercent) { finishGame(true); return; }
    if (currentIdx >= gameQuestions.length) { finishGame(currentCoins >= targetPercent); return; }

    navTo('question-screen');
    const qText = document.getElementById('question-text');
    qText.classList.remove('item-active-text');
    document.getElementById('q-number').innerText = currentIdx + 1;

    let duration = 0;
    let slotInterval = setInterval(() => {
        qText.innerText = masterQuestions[Math.floor(Math.random() * masterQuestions.length)].q;
        duration += 80;
        if(duration >= 800) {
            clearInterval(slotInterval);
            qText.innerText = gameQuestions[currentIdx].q;
        }
    }, 80);
}

function handleAnswer(isInvest) {
    let statusMsg = document.getElementById('status-msg');
    const jar = document.getElementById('main-jar');
    
    if (isInvest) {
        let success = isItemActive ? true : (Math.random() < winChance);
        isItemActive = false;
        if (success) {
            playSfx('win');
            comboCount++;
            let mult = comboCount >= 3 ? 2 : (comboCount >= 2 ? 1.5 : 1);
            let gain = Math.floor(gameQuestions[currentIdx].win * mult);
            currentCoins += gain;
            statusMsg.innerHTML = `<span style="color:#10b981">สำเร็จ! +${gain}% ${mult > 1 ? '(COMBO!)' : ''}</span>`;
        } else {
            playSfx('lose');
            comboCount = 0;
            currentCoins -= gameQuestions[currentIdx].lose;
            statusMsg.innerText = `ล้มเหลว! -${gameQuestions[currentIdx].lose}%`;
            statusMsg.style.color = "#ef4444";
            jar.classList.add('shake');
            setTimeout(() => jar.classList.remove('shake'), 500);
        }
    } else {
        comboCount = 0;
        statusMsg.innerText = "ข้ามไปข้อถัดไป";
        statusMsg.style.color = "#64748b";
    }

    currentCoins = Math.max(0, Math.min(100, currentCoins));
    document.getElementById('jar-fill').style.height = currentCoins + '%';
    document.getElementById('current-percent').innerText = Math.floor(currentCoins);
    
    navTo('jar-screen');
    currentIdx++;
    setTimeout(() => {
        if (currentCoins >= targetPercent) finishGame(true);
        else nextQuestion();
    }, 1800);
}

function finishGame(isWin) {
    const title = document.getElementById('result-title');
    const detail = document.getElementById('result-detail');
    document.getElementById('result-jar-fill').style.height = currentCoins + '%';
    
    if (isWin) {
        title.innerText = "WINNER!";
        title.style.color = "#10b981";
        detail.innerHTML = `<p class="font-bold">ยินดีด้วย!</p><p>คุณทำได้ ${Math.floor(currentCoins)}% (เป้าหมาย ${targetPercent}%)</p>`;
    } else {
        title.innerText = "FAIL";
        title.style.color = "#ef4444";
        detail.innerHTML = `<p class="font-bold text-gray-600">ขาดอีกเพียง ${Math.floor(targetPercent - currentCoins)}%</p>`;
    }
    navTo('result-screen');
}

function resetGame() { navTo('difficulty-screen'); }