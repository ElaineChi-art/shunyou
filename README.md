# 順遊｜基因演算法行程規劃

加入想去的地點（搜尋或直接點地圖），App 用**基因演算法**在瀏覽器裡排出最順的拜訪順序，畫出路線、算出時間與距離、列出行程表，可存檔、分享連結、下載 GPX、開 Google 地圖導航。

- 線上使用：https://elainechi-art.github.io/shunyou/
- 全部計算都在瀏覽器（Web Worker）完成，沒有後端、沒有帳號；行程只存在本機 localStorage。

## 演算法
- 基因演算法：多族群（4 個）平行演化；輪盤選擇 → 部分匹配交配（PMX）→ 交換突變 → 整代取代，最後挑最短。此架構參考一本 Android 雲端實務教科書中「以 Hadoop MapReduce 平行執行 TSP 基因演算法」的範例，本專案以 JavaScript 自行重寫。
- 本專案另外加上：菁英保留、族群間遷徙、反轉突變、2-opt／or-opt 局部精修。
- 地點不超過 16 個時，用 Held-Karp 動態規劃算出保證最佳解，畫面直接標示基因演算法的答案是否等於最佳解。

## 資料與服務（皆免費、免金鑰，依各自使用政策）
| 用途 | 服務 | 使用方式 |
|---|---|---|
| 地圖圖磚 | OpenStreetMap 標準圖磚（© OpenStreetMap 貢獻者，ODbL） | 一般瀏覽，不預先下載、Service Worker 不快取圖磚 |
| 交通時間／距離、路線形狀 | FOSSGIS 營運的 OSRM 路線服務 routing.openstreetmap.de | 只在按「排出最順路線」時查詢，每秒最多 1 次，結果快取在本機 |
| 地點搜尋、點地圖取名 | Nominatim | 只在按 Enter／搜尋時查詢（不做即時自動完成），每秒最多 1 次，結果快取在本機 |
| 地圖元件 | Leaflet 1.9.4（BSD-2-Clause，見 vendor/leaflet/LICENSE） | 隨附 |

關閉「實際路網」時改用直線距離 × 1.35 繞路係數估算，畫面會標示「直線估算」。時間不含即時路況、等候與營業時間。

範例行程的座標以 Nominatim 查詢 OpenStreetMap 取得；停留時間為建議值。

## 授權
程式碼：MIT（見 LICENSE）。地圖資料 © OpenStreetMap 貢獻者。
