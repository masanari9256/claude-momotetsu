// ゲーム状態管理とロジック

class Game {
  constructor(humanName = "あなた", numAI = 1, totalYears = 3) {
    this.players = [];
    this.players.push(this.makePlayer(0, humanName, false));
    for (let i = 0; i < numAI; i++) {
      this.players.push(this.makePlayer(i + 1, AI_NAMES[i] || `AI ${i+1}`, true));
    }

    this.adjacency = this.buildAdjacency();
    this.cityIds = Object.keys(CITIES);

    this.currentPlayerIdx = 0;
    this.month = 4; // 4月スタート
    this.year = 1;
    this.totalYears = totalYears;
    this.phase = "roll"; // roll -> moving -> arrive -> end
    this.log = [];
    this.gameOver = false;

    this.target = null;
    this.setRandomTarget("tokyo");

    // 所有状態: properties[cityId][idx].owner = playerIdx | null
    this.propertyState = {};
    for (const cid of this.cityIds) {
      this.propertyState[cid] = (PROPERTIES[cid] || []).map(p => ({ ...p, owner: null }));
    }

    this.addLog(`ゲーム開始！ ${this.totalYears}年後に決算、最多資産で勝利！`, true);
  }

  makePlayer(idx, name, isAI) {
    return {
      idx,
      name,
      isAI,
      color: PLAYER_COLORS[idx],
      money: 1000, // 10億 x 100 = 1000億スタート
      debt: 0,
      city: "tokyo",
      properties: [], // {cityId, propIdx}
      arrivedTarget: 0
    };
  }

  buildAdjacency() {
    const adj = {};
    for (const cid of Object.keys(CITIES)) adj[cid] = new Set();
    for (const [a, b] of EDGES) {
      adj[a].add(b);
      adj[b].add(a);
    }
    return adj;
  }

  currentPlayer() {
    return this.players[this.currentPlayerIdx];
  }

  setRandomTarget(fromCity) {
    // fromCity から離れた都市をターゲットに
    const candidates = this.cityIds.filter(c => c !== fromCity);
    // 距離でソートして遠い方を優先
    const dists = {};
    const bfs = [[fromCity, 0]];
    const seen = new Set([fromCity]);
    while (bfs.length) {
      const [c, d] = bfs.shift();
      dists[c] = d;
      for (const n of this.adjacency[c]) {
        if (!seen.has(n)) {
          seen.add(n);
          bfs.push([n, d + 1]);
        }
      }
    }
    const sorted = candidates.sort((a, b) => dists[b] - dists[a]);
    // 上位5つからランダム
    const pick = sorted[Math.floor(Math.random() * Math.min(5, sorted.length))];
    this.target = pick;
  }

  rollDice() {
    return Math.floor(Math.random() * 6) + 1;
  }

  // BFSで目的地への最短距離を計算
  distanceTo(from, to) {
    if (from === to) return 0;
    const queue = [[from, 0]];
    const seen = new Set([from]);
    while (queue.length) {
      const [c, d] = queue.shift();
      for (const n of this.adjacency[c]) {
        if (n === to) return d + 1;
        if (!seen.has(n)) {
          seen.add(n);
          queue.push([n, d + 1]);
        }
      }
    }
    return Infinity;
  }

  // 次のマスの選択肢（直前の位置を除く）
  nextOptions(current, previous) {
    const neighbors = [...this.adjacency[current]];
    // 行き止まりでない限り、直前の都市には戻らないようにする
    const forward = neighbors.filter(n => n !== previous);
    return forward.length > 0 ? forward : neighbors;
  }

  // AI用: 目的地に近づく方向を選ぶ
  chooseDirectionAI(current, previous, target) {
    const options = this.nextOptions(current, previous);
    let best = options[0];
    let bestDist = this.distanceTo(best, target);
    for (const o of options) {
      const d = this.distanceTo(o, target);
      if (d < bestDist) {
        bestDist = d;
        best = o;
      }
    }
    return best;
  }

  buyProperty(playerIdx, cityId, propIdx) {
    const player = this.players[playerIdx];
    const prop = this.propertyState[cityId][propIdx];
    if (prop.owner !== null) return { ok: false, msg: "既に所有されています" };
    if (player.city !== cityId) return { ok: false, msg: "その都市にいません" };
    if (player.money < prop.price) return { ok: false, msg: "所持金が足りません" };
    player.money -= prop.price;
    prop.owner = playerIdx;
    player.properties.push({ cityId, propIdx });
    this.addLog(`${player.name}が ${CITIES[cityId].name} の「${prop.name}」を${prop.price}億で購入`, true);
    return { ok: true };
  }

  // ターン収益の計算 (毎年4月に実行)
  yearlyIncome() {
    for (const p of this.players) {
      let total = 0;
      for (const { cityId, propIdx } of p.properties) {
        const prop = this.propertyState[cityId][propIdx];
        const income = Math.floor(prop.price * prop.rate / 100);
        total += income;
      }
      if (total > 0) {
        p.money += total;
        this.addLog(`${p.name}: 決算収益 ${total}億`, true);
      }
      // 借金利子
      if (p.debt > 0) {
        const interest = Math.floor(p.debt * 0.1);
        p.debt += interest;
        this.addLog(`${p.name}: 借金利子 ${interest}億増加 (残高${p.debt}億)`);
      }
    }
  }

  applyEvent(playerIdx, evt) {
    const p = this.players[playerIdx];
    if (evt.effect.money !== undefined) {
      this.changeMoney(playerIdx, evt.effect.money);
    }
    this.addLog(`${p.name}: ${evt.msg}`);
  }

  changeMoney(playerIdx, amount) {
    const p = this.players[playerIdx];
    p.money += amount;
    if (p.money < 0) {
      p.debt += (-p.money);
      p.money = 0;
    }
  }

  onArrive(playerIdx, cityId) {
    const player = this.players[playerIdx];
    player.city = cityId;

    // 目的地到着ボーナス
    if (cityId === this.target) {
      const bonus = 300 + Math.floor(Math.random() * 300);
      player.money += bonus;
      player.arrivedTarget++;
      this.addLog(`★ ${player.name}が目的地 ${CITIES[cityId].name} に到着！ ${bonus}億ボーナス！`, true);
      this.setRandomTarget(cityId);
      this.addLog(`新しい目的地: ${CITIES[this.target].name}`, true);
      return { targetReached: true };
    }

    // 一定確率でイベント発生
    if (Math.random() < 0.3) {
      const evt = EVENTS[Math.floor(Math.random() * EVENTS.length)];
      this.applyEvent(playerIdx, evt);
      return { event: evt };
    }
    return {};
  }

  advanceTurn() {
    this.currentPlayerIdx = (this.currentPlayerIdx + 1) % this.players.length;
    if (this.currentPlayerIdx === 0) {
      this.month++;
      if (this.month > 12 + 3) { // 4月〜翌3月で1年
        this.month = 4;
        this.year++;
        this.addLog(`=== ${this.year}年目に突入 ===`, true);
      }
      // 年度末(3月)に決算
      if (this.month === 4 && this.year > 1) {
        this.yearlyIncome();
      }
      if (this.year > this.totalYears) {
        this.gameOver = true;
        this.addLog(`=== ゲーム終了 ===`, true);
      }
    }
    this.phase = "roll";
  }

  totalAssets(playerIdx) {
    const p = this.players[playerIdx];
    let assetValue = 0;
    for (const { cityId, propIdx } of p.properties) {
      assetValue += this.propertyState[cityId][propIdx].price;
    }
    return p.money + assetValue - p.debt;
  }

  getWinner() {
    let best = 0;
    let winner = this.players[0];
    for (const p of this.players) {
      const assets = this.totalAssets(p.idx);
      if (assets > best) {
        best = assets;
        winner = p;
      }
    }
    return winner;
  }

  addLog(msg, highlight = false) {
    this.log.push({ msg, highlight });
    if (this.log.length > 200) this.log.shift();
  }

  monthName() {
    const names = ["4月","5月","6月","7月","8月","9月","10月","11月","12月","1月","2月","3月"];
    return names[this.month - 4] || `${this.month}月`;
  }
}
