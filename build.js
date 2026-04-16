const fs = require("fs");

const data = JSON.parse(fs.readFileSync("kyonyu.json", "utf-8"));
const items = data.items;

const cards = items
  .map(
    (item, i) => `
    <article class="card" data-rank="${i + 1}">
      <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="card-link">
        <div class="card-thumb">
          <span class="rank">${i + 1}</span>
          <img src="${item.image}" alt="${item.title}" loading="lazy">
          ${item.videoUrl ? '<span class="badge-video">▶ 動画あり</span>' : ""}
        </div>
        <div class="card-body">
          <h2 class="card-title">${item.title}</h2>
        </div>
      </a>
    </article>`
  )
  .join("\n");

const updatedAt = new Date(data.updatedAt).toLocaleString("ja-JP", {
  timeZone: "Asia/Tokyo",
});

const html = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>巨乳グラビア動画ランキング | SOKMIL</title>
  <meta name="description" content="巨乳グラビアアイドルの人気動画ランキング。最新の売れ筋作品を毎日更新。">
  <meta property="og:title" content="巨乳グラビア動画ランキング">
  <meta property="og:description" content="巨乳グラビアアイドルの人気動画ランキング。最新の売れ筋作品を毎日更新。">
  <meta property="og:type" content="website">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif;
      background: #0f0f0f;
      color: #eee;
      min-height: 100vh;
    }

    header {
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      border-bottom: 2px solid #e94560;
      padding: 24px 16px;
      text-align: center;
    }

    header h1 {
      font-size: clamp(1.4rem, 4vw, 2rem);
      font-weight: 900;
      letter-spacing: 0.05em;
      color: #fff;
    }

    header h1 span {
      color: #e94560;
    }

    .updated {
      margin-top: 6px;
      font-size: 0.75rem;
      color: #888;
    }

    main {
      max-width: 1200px;
      margin: 32px auto;
      padding: 0 16px;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 20px;
    }

    .card {
      background: #1a1a1a;
      border-radius: 10px;
      overflow: hidden;
      transition: transform 0.2s, box-shadow 0.2s;
      position: relative;
    }

    .card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(233, 69, 96, 0.3);
    }

    .card-link {
      display: block;
      text-decoration: none;
      color: inherit;
    }

    .card-thumb {
      position: relative;
      aspect-ratio: 3 / 4;
      overflow: hidden;
      background: #111;
    }

    .card-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s;
    }

    .card:hover .card-thumb img {
      transform: scale(1.05);
    }

    .rank {
      position: absolute;
      top: 8px;
      left: 8px;
      background: #e94560;
      color: #fff;
      font-size: 0.8rem;
      font-weight: 900;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1;
    }

    .card[data-rank="1"] .rank { background: #ffd700; color: #000; width: 34px; height: 34px; font-size: 1rem; }
    .card[data-rank="2"] .rank { background: #c0c0c0; color: #000; }
    .card[data-rank="3"] .rank { background: #cd7f32; color: #fff; }

    .badge-video {
      position: absolute;
      bottom: 8px;
      right: 8px;
      background: rgba(0,0,0,0.75);
      color: #4fc3f7;
      font-size: 0.7rem;
      padding: 3px 8px;
      border-radius: 4px;
      border: 1px solid #4fc3f7;
    }

    .card-body {
      padding: 10px 12px 12px;
    }

    .card-title {
      font-size: 0.85rem;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    footer {
      text-align: center;
      padding: 32px 16px;
      color: #555;
      font-size: 0.75rem;
    }

    @media (max-width: 480px) {
      .grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }
    }
  </style>
</head>
<body>
  <header>
    <h1>巨乳グラビア<span>動画ランキング</span></h1>
    <p class="updated">最終更新: ${updatedAt}</p>
  </header>
  <main>
    <div class="grid">
      ${cards}
    </div>
  </main>
  <footer>
    <p>データ更新: ${updatedAt} &nbsp;|&nbsp; 全${data.total}件</p>
  </footer>
</body>
</html>`;

fs.writeFileSync("kyonyu.html", html, "utf-8");
console.log(`完了: kyonyu.html を生成しました (${items.length}件)`);
