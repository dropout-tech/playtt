# 主分支發布與搜尋收錄

2026-12-02 使用者要求把已完成網站整合進主分支並提交 sitemap。儲存庫既有預設分支叫 `master`，沒有 `main`；沿用 `master`，不建立兩條相互分歧的主分支。合併的是既有正式內容、主題來源及已標示限制的研究紀錄，不代表免費 WordPress 後台或完整品牌改版已驗收。

## 發布方式

正式內容位於 `cloudflare/public`。Cloudflare Pages 專案 `playtt-brand-preview` 使用 GitHub 的 `dropout-tech/playtt`，建置根目錄 `cloudflare`、命令 `node verify-static.mjs`、輸出 `public`；環境變數 `SKIP_DEPENDENCY_INSTALL=1`。PR #4 已合併為 `3c47364a407715252a2749199cfba20e9cb23acf`，正式分支已改為 `master` 並讀回自動部署啟用；[本輪驗收紀錄](verification/release-search-20261202/README.md)。

`.github/workflows/deploy.yml` 已由舊React／GitHub Pages發布改為只讀靜態檔及sitemap驗證；不再建立另一個舊站部署，也不需要Pages寫入權限。Cloudflare既有Git整合負責發布。

## Sitemap

唯一提交入口：<https://playtt.tw/sitemap.xml>。2026-12-06 增加 `/winter-camp-2027/` 與 `/learning/`，連同首頁、關於、課程、教練、據點、合作共八頁。`robots.txt` 已宣告此入口。現階段使用單一urlset即可；未建立的擴展內容不提前加入。Google 已於12月2日接受同一入口，八頁版等待後續重新擷取；本輪未宣稱Search Console已讀取八頁。

WordPress匯出器從 `wordpress/lets-play/inc/pages.json` 產生路徑及sitemap。新增內容時：先完成並匯出實際頁面，再更新正式輸出；保留既有URL，若確實改路徑，須一併設定301、站內連結及canonical。

`verify-static.mjs` 現在另外核對所有實際公開 `index.html` 與sitemap一對一相符、canonical等於正式路徑、沒有重複網址，且robots未封鎖全站。新增頁面漏入sitemap、混入預覽網址或未發布路徑會失敗。5項回歸測試涵蓋現況、未來新增頁面先失敗再補齊通過、重複項目、外站網址及全站封鎖。

Search Console 使用 `info@dropout.tw` 的 `playtt.tw` 網域資源，涵蓋子網域與HTTP／HTTPS，方便後續擴展監測。新增資源／DNS驗證及提交已獲使用者於本輪明確授權。2026-12-02 已完成 DNS TXT 驗證及提交，報表顯示「成功」、探索到 6 個網頁及 0 部影片。保留 Google 驗證 TXT；既有郵件 DNS 不改。探索到網址不等於所有頁面已被收錄。

## 後續擴展建議

- 現階段保留 `/class/`、`/coaches/`、`/locations/` 等入口；新增獨立課程與據點頁時由入口連入，避免只存在sitemap的孤立頁面。
- 日後若增加課程、據點、文章等大量內容，可把相同 `/sitemap.xml` 入口升為sitemap index，再按內容類型拆分子sitemap；目前不為八頁增加拆分。
- 只在內容確實修改且能追溯時加入 `lastmod`，不用每次部署時間冒充內容更新時間。
- 未公布北投、私人WordPress、草稿、預覽網址及待釐清教練身份不進正式sitemap。

依據：[Google sitemap規範](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)、[網域資源範圍](https://support.google.com/webmasters/answer/34592)、[提交狀態說明](https://support.google.com/webmasters/answer/7451001)。
