---
permalink: /snake/
title: "Snake"
excerpt: "Snake"
author_profile: false
---

# Snake

Use the arrow keys or WASD. Eat the food, and don't hit the wall or yourself. Space pauses.

<div class="snake-game" id="snake-game">
  <canvas class="snake-board" width="420" height="420" aria-label="Snake game"></canvas>
  <div class="snake-bar">
    <p class="snake-score">Score <strong data-score>0</strong></p>
    <p class="snake-score">Best <strong data-best>0</strong></p>
    <button type="button" class="snake-restart" data-restart>New game</button>
  </div>
  <p class="snake-status" data-status>Press an arrow key to start.</p>
</div>

<script src="{{ '/assets/js/snake.js?v=3' | relative_url }}"></script>
