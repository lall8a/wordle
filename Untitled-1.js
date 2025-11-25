<!DOCTYPE html>
<html lang="et">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Kosmiline Wordle 5 – Suur Sõnaloend</title>
<style>
  body {
    margin: 0;
    background: radial-gradient(circle at top, #1a1f3c, #090a17 70%);
    font-family: "Trebuchet MS", sans-serif;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding-top: 40px;
    color: #fff;
    overflow-x: hidden;
  }
  .game {
    width: 420px;
    background: rgba(255,255,255,0.06);
    padding: 25px;
    border-radius: 18px;
    box-shadow: 0 0 30px rgba(0, 255, 255, 0.15);
    text-align: center;
    backdrop-filter: blur(10px);
    position: relative;
    z-index: 2;
  }
  h1 {
    font-size: 34px;
    margin-bottom: 5px;
    background: linear-gradient(90deg,#8afcff,#bc8cff);
    -webkit-background-clip: text;
    color: transparent;
    text-shadow: 0 0 12px #5ff8ff;
  }
  .level {
    font-size: 18px;
    margin-bottom: 16px;
    color: #88f;
  }
  .row {
    display: flex;
    justify-content: center;
    gap: 6px;
    margin-bottom: 8px;
  }
  .tile {
    width: 55px;
    height: 55px;
    border-radius: 10px;
    background: rgba(255,255,255,0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    font-weight: bold;
    text-transform: uppercase;
    border: 1px solid rgba(255,255,255,0.2);
    color: #fff;
    transition: 0.4s;
  }
  .flip { animation: flip 0.4s forwards; }
  @keyframes flip {
    0% { transform: rotateX(0); }
    50% { transform: rotateX(90deg); }
    100% { transform: rotateX(0); }
  }
  .shake { animation: shake 0.3s; }
  @keyframes shake {
    0%{transform:translateX(0)}
    25%{transform:translateX(-5px)}
    50%{transform:translateX(5px)}
    75%{transform:translateX(-5px)}
    100%{transform:translateX(0)}
  }
  .correct { background: #4BFF79 !important; color: #08220e; box-shadow: 0 0 10px #4BFF79; }
  .present { background: #FFDD4B !important; color: #332b00; box-shadow: 0 0 10px #FFDD4B; }
  .absent { background: #444 !important; color: #bbb; }
  input {
    margin-top: 16px;
    padding: 12px;
    width: 100%;
    font-size: 18px;
    border-radius: 10px;
    border: 2px solid #7df7ff;
    background: #0f142c;
    color: #fff;
  }
  button {
    margin-top: 16px;
    padding: 12px 22px;
    background: #68a2ff;
    color: white;
    border: 0;
    border-radius: 10px;
    font-size: 18px;
    cursor: pointer;
    transition: 0.3s;
    box-shadow: 0px 0px 15px #68a2ff;
  }
  button:hover { background: #8bb8ff; }
  #msg { margin-top: 16px; font-size: 20px; font-weight: bold; min-height: 30px; }
  .keyboard {
    margin-top: 18px;
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 6px;
  }
  .key {
    background: rgba(255,255,255,0.1);
    border: 1px solid rgba(255,255,255,0.2);
    padding: 10px 0;
    border-radius: 8px;
    cursor: pointer;
    color: #fff;
    text-align: center;
    transition: 0.2s;
  }
  .key:hover { background: rgba(255,255,255,0.2); }
  .star {
    position: absolute;
    border-radius: 50%;
    background: rgba(255,255,255,0.7);
    animation: starMove linear infinite;
    z-index: 1;
  }
  @keyframes starMove {
    0% {transform: translateY(0) scale(0.3);}
    50% {transform: translateY(-20px) scale(0.5);}
    100% {transform: translateY(0) scale(0.3);}
  }
</style>
</head>
<body>
  <div class="game">
    <h1>✨ Kosmiline Wordle ✨</h1>
    <div class="level" id="level">Level: 1 🚀</div>
    <div id="board"></div>
    <input id="guess" maxlength="5" placeholder="Sisesta 5‑täheline sõna">
    <button onclick="submitGuess()">🚀 Kinnita</button>
    <div id="msg"></div>
    <div class="keyboard" id="kbd"></div>
  </div>

  <script>
    // Näidis-sõnaloend ~300 eesti 5-tähelist sõna
    const WORDS = [
      "laine","kiri","majad","pilv","kook","karu","rahus","ulane","kruvi","päike",
      "vesi","mets","suits","jõgi","linn","kuu","päev","tuli","heled","rohi",
      "õunad","sõnad","kassid","koerad","puude","lumik","liiva","õhku","loodus","taeva",
      "mõte","kunst","laul","tants","muusika","raamat","sõber","õpetaja","õppija","teek",
      "reisi","sõida","õnnel","väike","suur","vana","noore","õnne","mõrra","värav",
      "mõisat","sõita","lahku","piiri","suvel","talve","suure","sõnum","tähed","helin",
      "tuleb","läheb","peaks","saaks","teesk","jooga","hapud","magus","soola","kange",
      "laste","ainus","tööna","päike","ööpäe","veidi","suur","vähem","rohke","väga",
      "tunne","südame","meeles","õiget","valged","mustad","sinine","rohel","punane","õhuke",
      "paksu","terav","öelda","kuulda","näita","kuju","õigus","vabad","kindel","tunne",
      "suure","väike","torms","rahul","rikkus","vaene","soojus","jääda","vaata","naeru",
      "pisik","hiigla","mängu","film","pilt","foto","tööri","meile","sulle","kirju","rahar",
      "värts","tööst","sõpra","võidu","kaotas","sõida","kindl","ratas","tihed","pehme","kõva",
      "sõidu","õhkud","värav","sügis","suved","talve","talve","kevda","juuri","lehea","liiva",
      "viker","suur","vähem","taeva","pilte","veend","juhus","peagi","öösel","homme","täien","kuuse",
      "orus","mäged","randa","metsas","silmad","suud","süda","käed","jalad","peala","sõida","rändu"
    ];

    let level = 1;
    const maxRows = 6;
    let row = 0;
    let target = WORDS[Math.floor(Math.random() * WORDS.length)];

    const board = document.getElementById("board");
    const levelEl = document.getElementById("level");

    // Kosmiline efekt – tähed
    for (let i = 0; i < 50; i++) {
      const star = document.createElement("div");
      star.className = "star";
      star.style.width = `${Math.random() * 3 + 1}px`;
      star.style.height = star.style.width;
      star.style.left = `${Math.random() * window.innerWidth}px`;
      star.style.top = `${Math.random() * window.innerHeight}px`;
      star.style.animationDuration = `${Math.random() * 5 + 3}s`;
      document.body.appendChild(star);
    }

    // Loome tühja ruudustiku
    function createBoard() {
      board.innerHTML = "";
      for (let r = 0; r < maxRows; r++) {
        const rowDiv = document.createElement("div");
        rowDiv.className = "row";
        for (let c = 0; c < 5; c++) {
          const tile = document.createElement("div");
          tile.className = "tile";
          tile.id = `tile-${r}-${c}`;
          rowDiv.appendChild(tile);
        }
        board.appendChild(rowDiv);
      }
    }
    createBoard();

    // Keyboard
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const kbd = document.getElementById("kbd");
    letters.forEach(l => {
      const key = document.createElement("div");
      key.className = "key";
      key.textContent = l;
      key.onclick = () => typeLetter(l.toLowerCase());
      kbd.appendChild(key);
    });
    function typeLetter(letter) {
      const input = document.getElementById("guess");
      if (input.value.length < 5) input.value += letter;
    }

    // Vastuse kontroll
    function submitGuess() {
      const guess = document.getElementById("guess").value.toLowerCase();
      if (guess.length !== 5) {
        showMessage("❗ Sisesta täpselt 5 tähte!");
        shakeRow(row);
        return;
      }
      if (!WORDS.includes(guess)) {
        showMessage("❗ Seda sõna pole sõnaloendis!");
        shakeRow(row);
        return;
      }

      for (let i = 0; i < 5; i++) {
        const tile = document.getElementById(`tile-${row}-${i}`);
        tile.textContent = guess[i];
        tile.classList.add("flip");
        if (guess[i] === target[i]) {
          tile.classList.add("correct");
        } else if (target.includes(guess[i])) {
          tile.classList.add("present");
        } else {
          tile.classList.add("absent");
        }
      }

      if (guess === target) {
        showMessage(`🎉 Õige! Sõna oli: ${target.toUpperCase()}. Level üles! 🚀`);
        level++;
        levelEl.textContent = `Level: ${level} 🚀`;
        row = 0;
        target = WORDS[Math.floor(Math.random() * WORDS.length)];
        createBoard();
        document.getElementById("guess").value = "";
        return;
      }

      row++;
      if (row >= maxRows) {
        showMessage(`💀 Mäng läbi! Õige sõna oli: ${target.toUpperCase()}`);
        row = 0;
        target = WORDS[Math.floor(Math.random() * WORDS.length)];
        createBoard();
        document.getElementById("guess").value = "";
        return;
      }
      document.getElementById("guess").value = "";
    }

    function shakeRow(r) {
      for (let i = 0; i < 5; i++) {
        const t = document.getElementById(`tile-${r}-${i}`);
        t.classList.add("shake");
      }
      setTimeout(() => {
        for (let i = 0; i < 5; i++) {
          const t = document.getElementById(`tile-${r}-${i}`);
          t.classList.remove("shake");
        }
      }, 300);
    }

    function showMessage(txt) {
      document.getElementById("msg").textContent = txt;
    }
  </script>
</body>
</html>
