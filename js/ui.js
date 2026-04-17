// UI レンダリングとイベント処理

class UI {
  constructor(game) {
    this.game = game;
    this.canvas = document.getElementById("board");
    this.ctx = this.canvas.getContext("2d");
    this.resize();
    window.addEventListener("resize", () => { this.resize(); this.render(); });

    this.moveAnimating = false;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = rect.width;
    this.h = rect.height;
  }

  cityPos(cid) {
    const c = CITIES[cid];
    return { x: c.x * this.w, y: c.y * this.h };
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);

    // 海の背景グラデ
    const grad = ctx.createLinearGradient(0, 0, this.w, this.h);
    grad.addColorStop(0, "#123456");
    grad.addColorStop(1, "#0a1a2f");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.w, this.h);

    // 簡易日本列島シルエット
    this.drawJapanSilhouette();

    // エッジ（路線）
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 3;
    for (const [a, b] of EDGES) {
      const pa = this.cityPos(a);
      const pb = this.cityPos(b);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
    }

    // 都市ノード
    for (const cid of Object.keys(CITIES)) {
      const c = CITIES[cid];
      const p = this.cityPos(cid);
      const isTarget = this.game.target === cid;
      const props = this.game.propertyState[cid] || [];
      const ownedByPlayers = {};
      for (const prop of props) {
        if (prop.owner !== null) {
          ownedByPlayers[prop.owner] = (ownedByPlayers[prop.owner] || 0) + 1;
        }
      }
      const ownerIdxs = Object.keys(ownedByPlayers);

      // ターゲットのハロー
      if (isTarget) {
        ctx.beginPath();
        ctx.fillStyle = "rgba(255,204,51,0.3)";
        ctx.arc(p.x, p.y, 28, 0, Math.PI * 2);
        ctx.fill();
      }

      // メインサークル
      ctx.beginPath();
      ctx.fillStyle = c.color;
      ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#222";
      ctx.lineWidth = 2;
      ctx.stroke();

      // 所有者マーカー
      ownerIdxs.forEach((oi, i) => {
        ctx.beginPath();
        ctx.fillStyle = PLAYER_COLORS[oi];
        const angle = (i / Math.max(ownerIdxs.length, 1)) * Math.PI * 2;
        const ox = p.x + Math.cos(angle) * 18;
        const oy = p.y + Math.sin(angle) * 18;
        ctx.arc(ox, oy, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // 名前
      ctx.fillStyle = "white";
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "rgba(0,0,0,0.7)";
      ctx.lineWidth = 3;
      ctx.strokeText(c.name, p.x, p.y + 28);
      ctx.fillText(c.name, p.x, p.y + 28);

      if (isTarget) {
        ctx.fillStyle = "#ffcc33";
        ctx.font = "bold 11px sans-serif";
        ctx.strokeText("★目的地", p.x, p.y - 20);
        ctx.fillText("★目的地", p.x, p.y - 20);
      }
    }

    // プレイヤー駒
    const playersAt = {};
    for (const p of this.game.players) {
      if (!playersAt[p.city]) playersAt[p.city] = [];
      playersAt[p.city].push(p);
    }
    for (const cid in playersAt) {
      const players = playersAt[cid];
      const cp = this.cityPos(cid);
      players.forEach((pl, i) => {
        const offset = (i - (players.length - 1) / 2) * 10;
        const x = cp.x + offset;
        const y = cp.y - 18;
        ctx.beginPath();
        ctx.fillStyle = pl.color;
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "white";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`P${pl.idx + 1}`, x, y + 3);
      });
    }
  }

  drawJapanSilhouette() {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(80, 140, 90, 0.25)";
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 2;

    // 北海道
    this.blob([[0.78, 0.04], [0.88, 0.06], [0.85, 0.18], [0.75, 0.20], [0.72, 0.15]]);
    // 本州
    this.blob([
      [0.72, 0.24], [0.78, 0.28], [0.77, 0.38], [0.73, 0.46],
      [0.64, 0.48], [0.60, 0.52], [0.56, 0.55], [0.48, 0.55],
      [0.42, 0.58], [0.35, 0.62], [0.28, 0.65], [0.22, 0.66],
      [0.22, 0.70], [0.30, 0.68], [0.40, 0.66], [0.48, 0.64],
      [0.58, 0.60], [0.66, 0.58], [0.72, 0.56], [0.76, 0.48],
      [0.78, 0.38], [0.76, 0.30]
    ]);
    // 四国
    this.blob([[0.25, 0.70], [0.38, 0.70], [0.38, 0.78], [0.26, 0.78]]);
    // 九州
    this.blob([[0.10, 0.70], [0.20, 0.72], [0.21, 0.82], [0.15, 0.90], [0.10, 0.82]]);
    // 沖縄
    this.blob([[0.05, 0.92], [0.12, 0.93], [0.11, 0.98], [0.05, 0.97]]);
  }

  blob(pts) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * this.w, pts[0][1] * this.h);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0] * this.w, pts[i][1] * this.h);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  renderInfo() {
    document.getElementById("year-month").textContent = `${this.game.year}年目 ${this.game.monthName()}`;
    const cur = this.game.currentPlayer();
    document.getElementById("turn-indicator").textContent = `手番: ${cur.name}`;
    const target = CITIES[this.game.target];
    document.getElementById("target-indicator").textContent = `目的地: ${target.name}`;

    const pinfo = document.getElementById("players-info");
    pinfo.innerHTML = "";
    for (const p of this.game.players) {
      const card = document.createElement("div");
      card.className = "player-card" + (p === cur ? " active" : "");
      card.style.borderLeftColor = p.color;
      const currentCity = CITIES[p.city].name;
      const assets = this.game.totalAssets(p.idx);
      card.innerHTML = `
        <div class="name">${p.name} <span style="font-size:11px;opacity:0.7">@${currentCity}</span></div>
        <div class="stats">
          <span class="money">${p.money}億</span>
          ${p.debt > 0 ? `<span class="debt">借金${p.debt}億</span>` : ""}
          <span>物件${p.properties.length}</span>
          <span>総資産${assets}億</span>
        </div>
      `;
      pinfo.appendChild(card);
    }

    const logList = document.getElementById("log-list");
    logList.innerHTML = "";
    const recent = this.game.log.slice(-40).reverse();
    for (const entry of recent) {
      const li = document.createElement("li");
      li.textContent = entry.msg;
      if (entry.highlight) li.className = "highlight";
      logList.appendChild(li);
    }
  }

  showDiceRoll(value, callback) {
    const panel = document.getElementById("action-panel");
    let dice = panel.querySelector(".dice-display");
    if (!dice) {
      dice = document.createElement("div");
      dice.className = "dice-display";
      panel.appendChild(dice);
    }
    dice.classList.add("rolling");
    dice.textContent = "?";
    setTimeout(() => {
      dice.classList.remove("rolling");
      dice.textContent = value;
      setTimeout(() => {
        if (callback) callback();
      }, 400);
    }, 600);
  }

  clearDice() {
    const panel = document.getElementById("action-panel");
    const dice = panel.querySelector(".dice-display");
    if (dice) dice.remove();
  }

  showDirectionChoice(options, callback) {
    const el = document.getElementById("direction-choice");
    el.innerHTML = "<p>進む方向を選んでください:</p>";
    for (const o of options) {
      const btn = document.createElement("button");
      btn.className = "dir-btn";
      btn.textContent = `→ ${CITIES[o].name}`;
      btn.onclick = () => {
        el.classList.add("hidden");
        el.innerHTML = "";
        callback(o);
      };
      el.appendChild(btn);
    }
    el.classList.remove("hidden");
  }

  showCityMenu(playerIdx, cityId, onDone) {
    const el = document.getElementById("city-menu");
    const city = CITIES[cityId];
    const props = this.game.propertyState[cityId];
    const player = this.game.players[playerIdx];

    let html = `<h3>${city.name} 到着</h3>`;
    if (!props || props.length === 0) {
      html += `<p>この駅には物件がありません。</p>`;
    } else {
      html += `<p>所持金: <strong>${player.money}億</strong></p>`;
      html += `<div class="property-list">`;
      props.forEach((pr, idx) => {
        const ownerName = pr.owner !== null ? this.game.players[pr.owner].name : null;
        html += `<div class="property-item">
          <div class="info">
            <div><strong>${pr.name}</strong></div>
            <div style="opacity:0.7">${pr.price}億 / 収益${pr.rate}%</div>
            ${ownerName ? `<div class="owned">所有: ${ownerName}</div>` : ""}
          </div>
          ${pr.owner === null && player.money >= pr.price ? `<button class="secondary" data-idx="${idx}">購入</button>` : ""}
        </div>`;
      });
      html += `</div>`;
    }
    html += `<button class="primary" id="end-turn-btn">ターン終了</button>`;
    el.innerHTML = html;
    el.classList.remove("hidden");

    el.querySelectorAll("[data-idx]").forEach(btn => {
      btn.onclick = () => {
        const idx = parseInt(btn.dataset.idx);
        const result = this.game.buyProperty(playerIdx, cityId, idx);
        if (!result.ok) alert(result.msg);
        this.showCityMenu(playerIdx, cityId, onDone);
        this.renderInfo();
        this.render();
      };
    });
    el.querySelector("#end-turn-btn").onclick = () => {
      el.classList.add("hidden");
      el.innerHTML = "";
      onDone();
    };
  }

  showEvent(msg, callback) {
    const el = document.getElementById("event-message");
    el.textContent = msg;
    el.classList.remove("hidden");
    setTimeout(() => {
      el.classList.add("hidden");
      callback();
    }, 1500);
  }

  setRollEnabled(enabled) {
    document.getElementById("roll-btn").disabled = !enabled;
  }

  showGameOver(winner) {
    const modal = document.getElementById("modal");
    document.getElementById("modal-title").textContent = "ゲーム終了！";
    let bodyHtml = `<p>最終成績</p><div style="text-align:left;margin-top:10px;">`;
    const sorted = [...this.game.players].sort((a, b) => this.game.totalAssets(b.idx) - this.game.totalAssets(a.idx));
    sorted.forEach((p, i) => {
      const icon = ["🥇","🥈","🥉","4位"][i] || `${i+1}位`;
      bodyHtml += `<div style="margin:6px 0;padding:6px;background:rgba(255,255,255,0.08);border-radius:4px;">
        ${icon} <strong style="color:${p.color}">${p.name}</strong> - 総資産 ${this.game.totalAssets(p.idx)}億
      </div>`;
    });
    bodyHtml += `</div><p style="margin-top:15px;color:#ffcc33;font-size:18px;"><strong>優勝: ${winner.name}!</strong></p>`;
    document.getElementById("modal-body").innerHTML = bodyHtml;

    const actions = document.getElementById("modal-actions");
    actions.innerHTML = "";
    const btn = document.createElement("button");
    btn.className = "primary";
    btn.textContent = "もう一度遊ぶ";
    btn.onclick = () => location.reload();
    actions.appendChild(btn);

    modal.classList.remove("hidden");
  }
}
