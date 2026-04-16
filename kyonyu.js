const puppeteer = require("puppeteer");
const fs = require("fs");

const TARGET_URL = "https://www.sokmil.com/idol/kyonyu/?ref=header";
const OUTPUT_FILE = "kyonyu.json";

async function scrape() {
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  await page.setUserAgent(
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  );
  await page.setExtraHTTPHeaders({ "Accept-Language": "ja-JP,ja;q=0.9" });

  // ---- Step1: 一覧ページから商品リスト取得 ----
  console.log(`アクセス中: ${TARGET_URL}`);
  await page.goto(TARGET_URL, { waitUntil: "networkidle2", timeout: 30000 });


  const items = await page.evaluate(() => {
    const results = [];

    // タイトルリンクを軸に取得
    const titleLinks = document.querySelectorAll("a.title-link");

    titleLinks.forEach((el) => {
      const url = (el.href || "").split("?")[0];
      const title = el.title || el.innerText.trim();

      // 同じ商品の画像リンクを探す (直近の a.badge-area-wrapper)
      const parent = el.closest("li") || el.parentElement;
      const imgEl = parent
        ? parent.querySelector("a.badge-area-wrapper img.jacket-img")
        : null;
      const thumbnail = imgEl ? imgEl.src || imgEl.dataset.src || "" : "";

      if (!url || !title) return;
      results.push({ title, thumbnail, url });
    });

    return results;
  });

  // URL で重複除去
  const unique = items.filter(
    (item, index, self) => index === self.findIndex((t) => t.url === item.url)
  );

  console.log(`商品リスト取得: ${unique.length}件`);

  // ---- Step2: 各詳細ページを巡回 ----
  const results = [];

  for (let i = 0; i < unique.length; i++) {
    const item = unique[i];
    console.log(`[${i + 1}/${unique.length}] ${item.url}`);

    try {
      await page.goto(item.url, { waitUntil: "networkidle2", timeout: 30000 });

      const detail = await page.evaluate(() => {
        const imgEl = document.querySelector("img.jacket-img[itemprop='image']");
        const image = imgEl ? imgEl.src || imgEl.dataset.src || "" : "";
        return { image };
      });

      // mp4 URL を JS ソースから正規表現で抽出
      const html = await page.content();
      const mp4Match = html.match(/video_url\s*:\s*'([^']+\.mp4[^']*)'/);
      const videoUrl = mp4Match ? mp4Match[1] : null;

      results.push({
        title: item.title,
        thumbnail: item.thumbnail,
        image: detail.image,
        videoUrl,
        url: item.url,
      });

      // サーバー負荷軽減のため少し待つ
      await new Promise((resolve) => setTimeout(resolve, 1000));

    } catch (err) {
      console.warn(`スキップ: ${item.url} - ${err.message}`);
      results.push({ ...item, image: null, videoUrl: null });
    }
  }

  await browser.close();

  const output = {
    updatedAt: new Date().toISOString(),
    total: results.length,
    items: results,
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2), "utf-8");
  console.log(`完了: ${results.length}件 → ${OUTPUT_FILE} に保存しました`);
}

scrape().catch((err) => {
  console.error("エラー:", err);
  process.exit(1);
});
