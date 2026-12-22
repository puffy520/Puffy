# Puffy 🐩

一個療癒的養狗小遊戲：陪灰色玩具貴賓 Puffy 吃飯、玩耍、散步、洗澡、換衣服，還能加好友去朋友家玩。

網址：GitHub Pages 開啟後就是 `https://<帳號>.github.io/puffy/`

## 檔案說明

| 檔案 | 內容 |
|---|---|
| `index.html` | 畫面骨架（按鈕、房間、彈出視窗） |
| `css/style.css` | 遊戲外觀（顏色、版面、動畫） |
| `css/friends.css` | 好友列表和拜訪畫面的外觀 |
| `js/puffy-art.js` | Puffy 的 SVG 畫法和衣服 |
| `js/talk.js` | Puffy 的內建聊天（不用 AI，離線也能聊） |
| `js/game.js` | 遊戲主體：數值、餵食、散步、洗澡、商店、任務、禮物 |
| `js/cloud.js` | 登入（Puffy 帳號、匿名）和資料庫存取，帳號進度存到雲端 |
| `js/friends.js` | 好友功能：用名字或 ID 加好友、在線狀態、拜訪好友家 |
| `js/login.js` | 開場畫面：Puffy 帳號註冊／登入、本機玩家、匯出／匯入進度 |
| `privacy.html` | 隱私說明（中英文）；改了會存的資料，這頁也要一起改 |
| `js/firebase-config.js` | Firebase 專案設定（apiKey、projectId） |
| `firestore.rules` | Firebase 資料庫的安全規則 |
| `icon.png` | 網站圖示 |

## 修改時要注意

- 本機玩家的進度存在瀏覽器的 localStorage；用 Puffy 帳號登入的玩家，進度存在 Firebase 的 `saves/{uid}`。
- **安全規則**：`js/cloud.js`、`js/friends.js` 存進資料庫的欄位，必須和 `firestore.rules` 允許的欄位一致，不然存檔會失敗。改了其中一個，就要一起改另一個，再把 `firestore.rules` 的內容貼到 Firebase 主控台 → Firestore Database → 規則 → 發布。
- **存檔頻率**：Firebase 免費方案每天只能寫入 20,000 次，由所有玩家共用。`js/login.js` 會先存在裝置上，再隔一段時間送到雲端（重要變動 30 秒內、其他 3 分鐘、關閉頁面時立刻送出），不要改成每次變動都寫入。
- **用帳號名稱註冊的帳號**背後是 `名稱@<projectId>.firebaseapp.com`。早期用的是 `@player.puffy.app`（別人買得到的網域），舊帳號登入時會自動搬到新網域；要搬得成，Firebase 主控台 → Authentication → Settings → User actions 的「Email enumeration protection」必須關閉。
- 改了 `js/` 裡的檔案，記得把 `index.html` 裡對應的 `?v=` 數字加一，不然玩家的瀏覽器會繼續用舊版。
- 不要放任何密碼或私人資料到這個倉庫，它是公開的。`firebase-config.js` 裡的 apiKey 本來就是公開的，安全是靠 `firestore.rules` 保護。
- 推送到 `main` 後，大約 1～2 分鐘網址就會更新。

## 本機測試

用任何靜態伺服器打開資料夾即可，例如：

```
python3 -m http.server 8000
```

然後打開 http://localhost:8000/ 。
