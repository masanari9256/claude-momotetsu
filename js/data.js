// 都市データ（桃鉄風・簡易マップ）
// 座標は キャンバスサイズ 900x720 に対する比率 (0-1)

const CITIES = {
  sapporo:   { name: "札幌",   x: 0.82, y: 0.08, color: "#88ccff" },
  hakodate:  { name: "函館",   x: 0.78, y: 0.18, color: "#88ccff" },
  aomori:    { name: "青森",   x: 0.74, y: 0.26, color: "#ffcc88" },
  morioka:   { name: "盛岡",   x: 0.76, y: 0.33, color: "#ffcc88" },
  sendai:    { name: "仙台",   x: 0.74, y: 0.42, color: "#ffcc88" },
  niigata:   { name: "新潟",   x: 0.62, y: 0.43, color: "#aaffaa" },
  tokyo:     { name: "東京",   x: 0.72, y: 0.53, color: "#ff8888" },
  yokohama:  { name: "横浜",   x: 0.70, y: 0.58, color: "#ff8888" },
  shizuoka:  { name: "静岡",   x: 0.62, y: 0.60, color: "#aaffaa" },
  nagano:    { name: "長野",   x: 0.58, y: 0.48, color: "#aaffaa" },
  nagoya:    { name: "名古屋", x: 0.55, y: 0.60, color: "#ff8888" },
  kanazawa:  { name: "金沢",   x: 0.50, y: 0.50, color: "#aaffaa" },
  kyoto:     { name: "京都",   x: 0.47, y: 0.62, color: "#ff8888" },
  osaka:     { name: "大阪",   x: 0.44, y: 0.64, color: "#ff8888" },
  kobe:      { name: "神戸",   x: 0.40, y: 0.64, color: "#ff8888" },
  okayama:   { name: "岡山",   x: 0.33, y: 0.66, color: "#aaffaa" },
  hiroshima: { name: "広島",   x: 0.25, y: 0.68, color: "#aaffaa" },
  takamatsu: { name: "高松",   x: 0.34, y: 0.72, color: "#ffddaa" },
  matsuyama: { name: "松山",   x: 0.26, y: 0.75, color: "#ffddaa" },
  kochi:     { name: "高知",   x: 0.31, y: 0.78, color: "#ffddaa" },
  fukuoka:   { name: "福岡",   x: 0.16, y: 0.73, color: "#ffaaff" },
  nagasaki:  { name: "長崎",   x: 0.10, y: 0.77, color: "#ffaaff" },
  kumamoto:  { name: "熊本",   x: 0.16, y: 0.80, color: "#ffaaff" },
  kagoshima: { name: "鹿児島", x: 0.17, y: 0.88, color: "#ffaaff" },
  naha:      { name: "那覇",   x: 0.08, y: 0.95, color: "#aaffff" }
};

// 隣接（双方向）
const EDGES = [
  ["sapporo", "hakodate"],
  ["hakodate", "aomori"],
  ["aomori", "morioka"],
  ["morioka", "sendai"],
  ["sendai", "niigata"],
  ["sendai", "tokyo"],
  ["niigata", "nagano"],
  ["niigata", "kanazawa"],
  ["nagano", "tokyo"],
  ["tokyo", "yokohama"],
  ["yokohama", "shizuoka"],
  ["shizuoka", "nagoya"],
  ["nagoya", "kanazawa"],
  ["nagoya", "kyoto"],
  ["kanazawa", "kyoto"],
  ["kyoto", "osaka"],
  ["osaka", "kobe"],
  ["kobe", "okayama"],
  ["okayama", "hiroshima"],
  ["okayama", "takamatsu"],
  ["takamatsu", "matsuyama"],
  ["matsuyama", "kochi"],
  ["kochi", "takamatsu"],
  ["hiroshima", "fukuoka"],
  ["fukuoka", "nagasaki"],
  ["fukuoka", "kumamoto"],
  ["nagasaki", "kumamoto"],
  ["kumamoto", "kagoshima"],
  ["kagoshima", "naha"]
];

// 物件データ
// 価格は「億」単位。収益率は毎ターン末の配当倍率（%）。
const PROPERTIES = {
  sapporo: [
    { name: "ラーメン店", price: 50, rate: 15 },
    { name: "ビール工場", price: 300, rate: 10 },
    { name: "雪まつり会場", price: 800, rate: 8 }
  ],
  hakodate: [
    { name: "朝市", price: 40, rate: 20 },
    { name: "夜景展望台", price: 200, rate: 12 }
  ],
  aomori: [
    { name: "りんご農園", price: 80, rate: 14 },
    { name: "ねぶた館", price: 250, rate: 10 }
  ],
  morioka: [
    { name: "わんこそば屋", price: 30, rate: 25 },
    { name: "冷麺工場", price: 150, rate: 12 }
  ],
  sendai: [
    { name: "牛タン専門店", price: 100, rate: 18 },
    { name: "七夕会場", price: 400, rate: 10 },
    { name: "伊達政宗像", price: 600, rate: 8 }
  ],
  niigata: [
    { name: "米農家", price: 80, rate: 15 },
    { name: "日本酒蔵", price: 250, rate: 12 },
    { name: "スキー場", price: 500, rate: 9 }
  ],
  tokyo: [
    { name: "秋葉原ショップ", price: 100, rate: 20 },
    { name: "銀座デパート", price: 800, rate: 10 },
    { name: "東京タワー", price: 1500, rate: 8 },
    { name: "築地市場", price: 300, rate: 15 }
  ],
  yokohama: [
    { name: "中華街", price: 200, rate: 18 },
    { name: "みなとみらい", price: 700, rate: 10 },
    { name: "赤レンガ倉庫", price: 400, rate: 12 }
  ],
  shizuoka: [
    { name: "茶畑", price: 60, rate: 16 },
    { name: "うなぎ屋", price: 150, rate: 14 },
    { name: "富士山登山道", price: 500, rate: 9 }
  ],
  nagano: [
    { name: "そば屋", price: 40, rate: 20 },
    { name: "温泉旅館", price: 300, rate: 12 }
  ],
  nagoya: [
    { name: "味噌カツ屋", price: 80, rate: 18 },
    { name: "名古屋城", price: 500, rate: 10 },
    { name: "ひつまぶし店", price: 200, rate: 14 }
  ],
  kanazawa: [
    { name: "金箔工房", price: 150, rate: 15 },
    { name: "兼六園", price: 400, rate: 10 }
  ],
  kyoto: [
    { name: "抹茶茶屋", price: 80, rate: 18 },
    { name: "清水寺", price: 600, rate: 10 },
    { name: "金閣寺", price: 900, rate: 8 }
  ],
  osaka: [
    { name: "たこ焼き屋", price: 30, rate: 25 },
    { name: "道頓堀", price: 500, rate: 12 },
    { name: "USJ", price: 2000, rate: 7 }
  ],
  kobe: [
    { name: "神戸牛専門店", price: 300, rate: 15 },
    { name: "港湾", price: 600, rate: 10 }
  ],
  okayama: [
    { name: "きびだんご屋", price: 30, rate: 30 },
    { name: "桃畑", price: 200, rate: 14 }
  ],
  hiroshima: [
    { name: "お好み焼き屋", price: 50, rate: 22 },
    { name: "宮島", price: 400, rate: 12 },
    { name: "平和記念館", price: 700, rate: 9 }
  ],
  takamatsu: [
    { name: "うどん屋", price: 40, rate: 25 },
    { name: "栗林公園", price: 300, rate: 11 }
  ],
  matsuyama: [
    { name: "道後温泉", price: 250, rate: 14 },
    { name: "みかん農園", price: 80, rate: 18 }
  ],
  kochi: [
    { name: "カツオのたたき店", price: 100, rate: 20 },
    { name: "四万十川ツアー", price: 300, rate: 12 }
  ],
  fukuoka: [
    { name: "博多ラーメン", price: 80, rate: 20 },
    { name: "屋台街", price: 200, rate: 16 },
    { name: "太宰府", price: 500, rate: 10 }
  ],
  nagasaki: [
    { name: "カステラ屋", price: 60, rate: 18 },
    { name: "グラバー園", price: 300, rate: 12 }
  ],
  kumamoto: [
    { name: "辛子蓮根屋", price: 50, rate: 20 },
    { name: "熊本城", price: 600, rate: 10 }
  ],
  kagoshima: [
    { name: "黒豚専門店", price: 150, rate: 16 },
    { name: "桜島観光", price: 400, rate: 11 }
  ],
  naha: [
    { name: "沖縄そば屋", price: 50, rate: 22 },
    { name: "首里城", price: 500, rate: 12 },
    { name: "美ら海水族館", price: 1000, rate: 10 }
  ]
};

// イベントカード（簡易版）
const EVENTS = [
  { type: "good", msg: "福引で大当たり！ 100億ゲット！", effect: { money: 100 } },
  { type: "good", msg: "投資が成功！ 50億ゲット！", effect: { money: 50 } },
  { type: "bad",  msg: "カード落とし！ 30億払った。", effect: { money: -30 } },
  { type: "bad",  msg: "食あたり…医療費 20億。", effect: { money: -20 } },
  { type: "good", msg: "ボーナス駅！ 200億ゲット！", effect: { money: 200 } },
  { type: "bad",  msg: "税務調査で 80億徴収。", effect: { money: -80 } },
  { type: "good", msg: "臨時収入 40億！", effect: { money: 40 } },
  { type: "neutral", msg: "何も起こらなかった…", effect: {} }
];

const PLAYER_COLORS = ["#ff5533", "#33aaff", "#88dd44", "#ffcc33"];
const AI_NAMES = ["AI ももこ", "AI きじお", "AI さるきち"];
