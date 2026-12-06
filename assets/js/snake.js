(function () {
  var root = document.getElementById("snake-game");
  if (!root) return;

  var canvas = root.querySelector("canvas");
  var ctx = canvas.getContext("2d");
  var scoreEl = root.querySelector("[data-score]");
  var bestEl = root.querySelector("[data-best]");
  var statusEl = root.querySelector("[data-status]");
  var COLS = 20;
  var BEST_KEY = "ysx-snake-best";
  var snake, dir, queued, food, score, best, alive, running, paused, tickMs, acc, last, raf;
  var view = 420;

  function readBest() {
    try {
      var n = parseInt(localStorage.getItem(BEST_KEY) || "0", 10);
      return isNaN(n) ? 0 : n;
    } catch (err) {
      return 0;
    }
  }

  function writeBest(n) {
    try {
      localStorage.setItem(BEST_KEY, String(n));
    } catch (err) {}
  }

  function colors() {
    var night = document.documentElement.classList.contains("theme-night");
    if (night) {
      return { bg: "#111111", snake: "#e8e8e8", head: "#8eb4ff", food: "#ff7b7b", veil: "rgba(0,0,0,0.55)", ink: "#f3f3f3" };
    }
    return { bg: "#f7f7f7", snake: "#242424", head: "#224b8d", food: "#c23b3b", veil: "rgba(255,255,255,0.62)", ink: "#242424" };
  }

  function occupied(x, y, body) {
    for (var i = 0; i < body.length; i++) {
      if (body[i].x === x && body[i].y === y) return true;
    }
    return false;
  }

  function placeFood() {
    var open = [];
    for (var y = 0; y < COLS; y++) {
      for (var x = 0; x < COLS; x++) {
        if (!occupied(x, y, snake)) open.push({ x: x, y: y });
      }
    }
    food = open.length ? open[Math.floor(Math.random() * open.length)] : null;
  }

  function paintScore() {
    scoreEl.textContent = String(score);
    bestEl.textContent = String(best);
  }

  function reset() {
    stop();
    snake = [
      { x: 8, y: 10 },
      { x: 7, y: 10 },
      { x: 6, y: 10 }
    ];
    dir = { x: 1, y: 0 };
    queued = null;
    score = 0;
    alive = true;
    running = false;
    paused = false;
    tickMs = 320;
    placeFood();
    paintScore();
    statusEl.textContent = "Press an arrow key to start.";
    draw();
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    acc = 0;
    last = 0;
  }

  function die() {
    alive = false;
    stop();
    statusEl.textContent = "Game over.";
    draw();
  }

  function hits(next, growing) {
    for (var i = 0; i < snake.length; i++) {
      if (snake[i].x !== next.x || snake[i].y !== next.y) continue;
      if (!growing && i === snake.length - 1) return false;
      return true;
    }
    return false;
  }

  function step() {
    if (queued) {
      dir = queued;
      queued = null;
    }
    var head = snake[0];
    var next = { x: head.x + dir.x, y: head.y + dir.y };
    if (next.x < 0 || next.y < 0 || next.x >= COLS || next.y >= COLS) {
      die();
      return;
    }
    var growing = food && next.x === food.x && next.y === food.y;
    if (hits(next, growing)) {
      die();
      return;
    }
    snake.unshift(next);
    if (growing) {
      score += 1;
      if (score > best) {
        best = score;
        writeBest(best);
      }
      paintScore();
      placeFood();
      tickMs = Math.max(170, 320 - score * 8);
      if (!food) {
        alive = false;
        stop();
        statusEl.textContent = "You filled the board.";
        draw();
        return;
      }
    } else {
      snake.pop();
    }
    draw();
  }

  function frame(t) {
    if (!running) return;
    if (!last) last = t;
    var dt = t - last;
    last = t;
    if (!paused) {
      acc += dt;
      while (running && !paused && acc >= tickMs) {
        acc -= tickMs;
        step();
      }
    }
    if (running) raf = requestAnimationFrame(frame);
  }

  function togglePause() {
    if (!alive || !running) return;
    paused = !paused;
    statusEl.textContent = paused ? "Paused." : "Eat the food.";
    draw();
  }

  function start() {
    if (!alive || running) return;
    running = true;
    acc = 0;
    last = 0;
    statusEl.textContent = "Eat the food.";
    raf = requestAnimationFrame(frame);
  }

  function setDir(x, y) {
    if (!alive) reset();
    var cur = queued || dir;
    if (cur.x === -x && cur.y === -y) return;
    paused = false;
    if (cur.x === x && cur.y === y && running) {
      statusEl.textContent = "Eat the food.";
      draw();
      return;
    }
    queued = { x: x, y: y };
    start();
  }

  function draw() {
    var c = colors();
    var cell = view / COLS;
    ctx.clearRect(0, 0, view, view);
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, view, view);

    if (food) {
      ctx.fillStyle = c.food;
      ctx.beginPath();
      ctx.arc((food.x + 0.5) * cell, (food.y + 0.5) * cell, cell * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }

    for (var i = snake.length - 1; i >= 0; i--) {
      var part = snake[i];
      var pad = cell * 0.12;
      ctx.fillStyle = i === 0 ? c.head : c.snake;
      roundRect(part.x * cell + pad, part.y * cell + pad, cell - pad * 2, cell - pad * 2, cell * 0.22);
    }

    if (!alive || paused) {
      ctx.fillStyle = c.veil;
      ctx.fillRect(0, 0, view, view);
      ctx.fillStyle = c.ink;
      ctx.font = "700 22px Trebuchet MS, Helvetica, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(alive ? "Paused" : "Game over", view / 2, view / 2);
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  function fit() {
    var size = Math.floor(Math.min(root.clientWidth || 420, 420));
    if (size < 200) size = 200;
    var dpr = window.devicePixelRatio || 1;
    view = size;
    canvas.style.width = size + "px";
    canvas.style.height = size + "px";
    canvas.width = Math.floor(size * dpr);
    canvas.height = Math.floor(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  window.addEventListener("keydown", function (event) {
    var map = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      w: [0, -1],
      W: [0, -1],
      s: [0, 1],
      S: [0, 1],
      a: [-1, 0],
      A: [-1, 0],
      d: [1, 0],
      D: [1, 0]
    };
    if (map[event.key]) {
      event.preventDefault();
      setDir(map[event.key][0], map[event.key][1]);
      return;
    }
    if (event.key === " " && event.target.tagName !== "INPUT" && event.target.tagName !== "TEXTAREA") {
      event.preventDefault();
      if (!alive) reset();
      else togglePause();
    }
  });

  root.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button || !root.contains(button)) return;
    if (button.hasAttribute("data-restart")) reset();
  });

  window.addEventListener("resize", fit);
  best = readBest();
  bestEl.textContent = String(best);
  reset();
  fit();
})();
