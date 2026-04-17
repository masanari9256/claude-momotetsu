// エントリポイント - ターン進行のコントローラ

let game;
let ui;

function startGame() {
  game = new Game("あなた", 2, 3); // 1人 + AI2人、3年間
  ui = new UI(game);
  ui.render();
  ui.renderInfo();

  const rollBtn = document.getElementById("roll-btn");
  rollBtn.onclick = () => handleRoll();

  // 最初のプレイヤーが AI だった場合に備えて
  startTurn();
}

function startTurn() {
  if (game.gameOver) {
    finishGame();
    return;
  }
  const cur = game.currentPlayer();
  ui.renderInfo();
  ui.render();

  if (cur.isAI) {
    ui.setRollEnabled(false);
    setTimeout(() => handleRoll(), 800);
  } else {
    ui.setRollEnabled(true);
  }
}

function handleRoll() {
  if (game.phase !== "roll" || game.gameOver) return;
  game.phase = "moving";
  ui.setRollEnabled(false);
  const dice = game.rollDice();
  const player = game.currentPlayer();
  game.addLog(`${player.name}のサイコロ: ${dice}`);
  ui.renderInfo();

  ui.showDiceRoll(dice, () => {
    movePlayer(player, dice, null);
  });
}

function movePlayer(player, stepsLeft, previous) {
  if (stepsLeft === 0) {
    // 到着処理
    arriveAt(player, player.city);
    return;
  }

  const options = game.nextOptions(player.city, previous);

  const proceed = (nextCity) => {
    const prevCity = player.city;
    player.city = nextCity;
    ui.render();
    setTimeout(() => {
      movePlayer(player, stepsLeft - 1, prevCity);
    }, 400);
  };

  if (options.length === 1 || player.isAI) {
    let choice;
    if (player.isAI) {
      choice = game.chooseDirectionAI(player.city, previous, game.target);
    } else {
      choice = options[0];
    }
    proceed(choice);
  } else {
    ui.showDirectionChoice(options, (c) => proceed(c));
  }
}

function arriveAt(player, cityId) {
  ui.clearDice();
  const result = game.onArrive(player.idx, cityId);
  ui.renderInfo();
  ui.render();

  const afterEvent = () => {
    if (player.isAI) {
      aiCityActions(player, cityId, () => endTurn());
    } else {
      ui.showCityMenu(player.idx, cityId, () => endTurn());
    }
  };

  if (result.event) {
    ui.showEvent(result.event.msg, afterEvent);
  } else if (result.targetReached) {
    ui.showEvent(`★ 目的地到着ボーナス獲得！ 新目的地: ${CITIES[game.target].name}`, afterEvent);
  } else {
    afterEvent();
  }
}

function aiCityActions(player, cityId, done) {
  // AI は所有されていない物件で買える最高利回りを優先
  const props = game.propertyState[cityId] || [];
  let tries = 0;
  while (tries < props.length) {
    let best = -1;
    let bestRate = 0;
    props.forEach((pr, idx) => {
      if (pr.owner === null && player.money >= pr.price && pr.rate > bestRate) {
        // 残金が半分以上残る範囲で買う
        if (player.money - pr.price >= player.money * 0.3 || pr.price <= 100) {
          best = idx;
          bestRate = pr.rate;
        }
      }
    });
    if (best < 0) break;
    game.buyProperty(player.idx, cityId, best);
    tries++;
  }
  ui.renderInfo();
  ui.render();
  setTimeout(done, 600);
}

function endTurn() {
  game.advanceTurn();
  ui.renderInfo();
  ui.render();
  if (game.gameOver) {
    finishGame();
    return;
  }
  setTimeout(startTurn, 500);
}

function finishGame() {
  const winner = game.getWinner();
  ui.showGameOver(winner);
}

window.addEventListener("load", startGame);
