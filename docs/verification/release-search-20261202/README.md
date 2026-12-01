# 主分支與 Google Sitemap（2026-12-02）

使用者要求整合主分支並提交 sitemap，並另明確授權新增 Search Console 網域資源、Cloudflare DNS TXT 驗證及提交。未開啟新的私人 WordPress 寫入窗口。

- [PR #4](https://github.com/dropout-tech/playtt/pull/4) 已合併，預設分支為 `master`，merge commit `3c47364a407715252a2749199cfba20e9cb23acf`。合併樹與已驗證 head `7a5029af5a67730fb44bd756a31a42273eca1405` 一致；正式 public 與先前 `2aebaab` 無差異。
- 主分支 merge commit 的 GitHub `validate` 與 Cloudflare Pages check 均成功。當時分支尚為預覽，部署 `5865c773-193a-46fe-b4d4-aaba83e05c31` 不作正式分支切換證據。
- Cloudflare 專案 `playtt-brand-preview` 的正式分支已儲存為 `master`、自動部署啟用，其他分支仍為預覽。[設定讀回](cloudflare-settings.txt)。提交 `105e92dfbe728c506b64212660709b0aa1db5f61` 已觸發正式部署 `ea14027d-176d-4bcd-ac72-733b3cc70b87`，畫面讀回 Production、master、success，別名含 playtt.tw 與 www.playtt.tw；[部署證據](master-production.txt)。
- `info@dropout.tw` 的 `sc-domain:playtt.tw` 已完成 DNS TXT 所有權驗證；Google 顯示「已驗證擁有權」。[DNS 前](dns-before.txt)／[DNS 後](dns-after.txt)文字 diff 確認只新增一筆根網域 Google 驗證 TXT，原有 14 筆紀錄完整保留，未改郵件設定。
- Google 接受 `https://playtt.tw/sitemap.xml`，並於報表顯示提交與上次讀取日期皆為 2026-12-02、狀態「成功」、探索到 6 個網頁／0 部影片。[Google 畫面文字](search-console.txt)。這是提交與讀取證據，不是全部網址已收錄或排名保證。
- [合併前 HTTP 比對](production-before.json)及[合併後 HTTP 比對](production-after-merge.json)：67 個公開檔案 SHA-256 一致，404 頁與 `/home/` 301 通過。一次受限網路執行曾 ENOTFOUND，授權網路後重跑通過，未更動網站來避開失敗。
- 靜態檢查與 5 項 sitemap 回歸測試通過，涵蓋新增頁漏入 sitemap、補齊通過、重複網址、外站網址及 robots 全站封鎖。

正式內容仍是原版型與已發布的 21 位現役教練；完整品牌 0.3.4 僅在品牌預覽分支，私人 WordPress 免費後台驗收仍未完成。後續擴展路徑與維護規則見[操作文件](../../SEARCH_AND_RELEASE.md)。
