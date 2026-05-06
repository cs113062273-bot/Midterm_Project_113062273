# Signal Nest Chatroom

Signal Nest Chatroom 是一個使用 Firebase 製作的即時聊天室網站，前端採用 Vue 3 單頁應用程式，並整合 Firebase Authentication、Cloud Firestore、Firebase Storage 與 Firebase Hosting。

已部署網址：

`https://chatroom-b274b.web.app`

助教可直接點上方網址進入網站，不需要另外安裝 node modules 或建置前端。

最快操作方式：

1. 開啟網站。
2. 註冊新帳號，或直接使用既有帳號登入。
3. 若要驗證聊天、邀請、封鎖、通知等功能，請準備至少 2 個帳號。
4. 若要驗證 Chrome 未讀通知，請先在網站內右上角 `Settings` 開啟通知，並同時確認 Chrome 與作業系統的通知權限都有允許。
5. 聊天室如果訊息沒有出去，可以等一下，或是刷新網頁。

## 專案功能總覽

本專案目前包含以下功能：

- Email 註冊
- Email 登入
- Google 登入
- 個人資料編輯
- 頭像上傳
- 私人聊天室（DM）
- 群組聊天室
- 邀請新成員加入群組
- 載入目前聊天室完整歷史訊息
- 全域訊息搜尋
- 目前聊天室內搜尋
- 編輯自己送出的文字訊息
- 收回自己送出的文字、圖片、GIF、貼圖
- 傳送圖片
- 傳送 GIF
- 訊息表情反應
- 回覆指定訊息
- 點擊回覆後自動捲動到原訊息並高亮
- Chrome 未讀通知
- 封鎖使用者
- 自訂貼圖塗鴉
- 聊天室資訊檢視
- 群組建立者刪除聊天室
- RWD 版面與手機側邊欄切換

## 技術與檔案說明

### 使用技術

- Vue 3（CDN module）
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Firebase Hosting
- HTML / CSS / JavaScript

### 專案主要檔案

- `index.html`
  - 網站入口頁，載入 `styles.css` 與 `src/main.js`。
- `styles.css`
  - 全站樣式、RWD、首頁 hero、聊天室、貼圖畫布與動畫效果。
- `src/main.js`
  - 專案主邏輯，包含登入、聊天室、訊息操作、搜尋、封鎖、通知、GIF、貼圖等功能。
- `src/config.js`
  - Firebase Web App 設定，目前已填入 `chatroom-b274b` 的設定值。
- `firebase.json`
  - Firebase Hosting、Firestore 規則與 Storage 規則設定。
- `firestore.rules`
  - Firestore 權限規則。
- `firestore.indexes.json`
  - Firestore 索引設定。
- `storage.rules`
  - Firebase Storage 權限規則。
- `chatroom.md`
  - 作業規格與評分項目。
- `AI_reference.pdf`
  - AI 使用報告。

## 操作指引

### 1. 登入與註冊

未登入時首頁右側會出現登入區。

- `Sign in`
  - 使用 Email / Password 登入。
- `Sign up`
  - 建立新帳號。
- `Continue with Google`
  - 使用 Google 帳號登入。

### 2. 主畫面結構

登入後畫面可分成三個主要區域：

- 上方列
  - 顯示目前登入帳號 Email。
  - 鉛筆圖示：`Edit profile`
  - 齒輪圖示：`Settings`
  - `Sign out`
  - 小螢幕時有 `Open menu / Close menu`
- 左側欄
  - `Your chatrooms`
  - `Search all messages`
  - `Member directory`
- 右側聊天區
  - 目前聊天室訊息
  - 聊天室資訊、聊天室內搜尋、邀請成員、封鎖
  - 底部輸入區可傳文字、圖片、GIF、貼圖

### 3. 個人資料編輯

點右上角鉛筆圖示 `Edit profile` 後，會打開個人資料 modal。

可編輯欄位如下：

- Profile picture
- Username
- Email
- Phone number
- Address

說明：

- 頭像會上傳到 Firebase Storage。
- 其他資料會儲存在 Firestore 的 `profiles` 集合。
- 聊天室中會顯示使用者頭像、使用者名稱或 Email。

### 4. 建立私人聊天室（DM）

1. 在左側 `Member directory` 找到其他成員。
2. 點擊 `Open DM`。
3. 系統會建立或開啟與該成員的私人聊天室。

### 5. 建立群組聊天室

1. 在左側 `Your chatrooms` 標題旁點擊 `+`。
2. 在 `Create a group chat` 視窗輸入群組名稱。
3. 搜尋並加入成員。
4. 點擊 `Create group`。

### 6. 邀請成員加入既有群組

1. 開啟任一群組聊天室。
2. 點聊天室右上方的 `+`。
3. 搜尋尚未在群組中的成員。
4. 點擊 `Invite`。

### 7. 傳送文字訊息

1. 開啟聊天室。
2. 在底部輸入框輸入文字。
3. 按送出按鈕或按 Enter 送出。

### 8. 編輯訊息

只有自己送出的文字訊息可以編輯。

1. 把滑鼠移到自己的文字訊息旁。
2. 點擊鉛筆圖示。
3. 輸入框會切換成編輯模式。
4. 修改內容後按送出。

### 9. 收回訊息

只有自己送出的訊息可以收回。

可收回類型：

- 文字訊息
- 圖片訊息
- GIF 訊息
- 自訂貼圖

操作方式：

- 文字 / 圖片 / GIF：把滑鼠移到訊息旁，點垃圾桶圖示 `Unsend`
- 貼圖：在已送出的貼圖上長按，叫出操作按鈕後點 `Unsend`

### 10. 傳送圖片

1. 開啟聊天室。
2. 點擊底部輸入區左邊的圖片圖示。
3. 選擇圖片檔案。
4. 圖片會上傳到 Firebase Storage，並送到聊天室。

### 11. 傳送 GIF

1. 開啟聊天室。
2. 點輸入區左邊的 `GIF` 按鈕。
3. 在 `Search and send GIFs` 視窗中輸入關鍵字，或直接載入熱門 GIF。
4. 點選任一 GIF 卡片送出。

### 12. 表情反應

1. 把滑鼠移到任一訊息旁。
2. 點笑臉按鈕。
3. 選擇 emoji。
4. 再點一次同一個 emoji 會取消反應。

### 13. 回覆指定訊息

1. 把滑鼠移到任一訊息旁。
2. 點回覆按鈕。
3. 輸入框上方會出現 `Replying to ...` 預覽。
4. 輸入訊息並送出。
5. 點擊回覆預覽可自動捲動到原訊息並高亮。

### 14. 搜尋訊息

本專案提供兩種搜尋：

- 全域搜尋
  - 位置：左側 `Search all messages`
  - 功能：搜尋所有你有權限看到的聊天室訊息
- 聊天室內搜尋
  - 位置：聊天區右上角放大鏡圖示
  - 功能：只搜尋目前聊天室內的訊息

### 15. 封鎖使用者

封鎖功能可在以下兩個地方操作：

- 左側 `Member directory`
- DM 聊天室右上角

封鎖後行為：

- 被封鎖雙方不能再互相傳送 DM。
- 原本的 DM 歷史訊息仍可閱讀。
- 若在共同群組中，雙方訊息會互相隱藏。
- 畫面會顯示封鎖狀態提示。

### 16. Chrome 未讀通知
### 系統設定chrome的要開通知!!
1. 點右上角齒輪圖示 `Settings`。
2. 點 `Enable notifications`。
3. 瀏覽器詢問權限時選擇允許。
4. 若權限已開啟，可再點 `Test Notification (3s delay)` 測試通知是否正常跳出。

通知邏輯：

- 只會通知未讀新訊息。
- 自己送出的訊息不會通知。
- 若你正在看該聊天室且頁面可見，就不會通知。

### 17. 自訂貼圖塗鴉

1. 開啟聊天室。
2. 點輸入區左邊的畫筆圖示。
3. 聊天區會進入貼圖塗鴉模式。
4. 可選擇畫筆 / 橡皮擦、筆刷大小、顏色。
5. 直接在聊天室畫布上塗鴉。
6. 可按 `Clear` 清除，或按 `Cancel` 取消。
7. 點 `Send` 送出貼圖。

貼圖送出後會保留繪製位置，並顯示在聊天室場景上。
若要操作已送出的貼圖，請在貼圖上長按，會出現 `Save` 與 `Unsend` 按鈕。

### 18. 聊天室資訊與刪除聊天室

1. 開啟聊天室。
2. 點右上角 `i`。
3. 可查看：
   - 建立者
   - 建立時間
   - 成員清單

若目前登入者是該聊天室建立者，底部會出現 `Delete chatroom`，可刪除整個聊天室。

### Basic components

#### 1. Membership Mechanism (5%)

- `Email Sign Up`
  - 已實作。
  - 首頁登入區切換到 `Sign up` 後可建立新帳號。
- `Email Sign In`
  - 已實作。
  - 首頁登入區切換到 `Sign in` 後可使用 Email / Password 登入。

#### 2. Host your Firebase page (5%)

- 已實作。
- 專案已提供 Firebase Hosting 設定檔 `firebase.json`。
- 目前已部署網址為：`https://chatroom-b274b.web.app`

#### 3. Database read/write (5%)

- 已實作。
- 使用 Firestore 儲存：
  - `profiles`
  - `rooms`
  - `rooms/{roomId}/messages`
  - `blocks`
- 使用者登入後才能讀寫相關資料。

#### 4. RWD (5%)

- 已實作。
- 小螢幕時可以使用右上角 `Open menu` 開關左側欄。
- 首頁登入區與聊天室區都已做版面縮放與欄位調整。

#### 5. Git (5%)

- 已實作。
- 專案使用 Git 版本控制。

#### 6. Chatroom (25%)

- `Can create private chatrooms`
  - 已實作。
  - 從 `Member directory` 點 `Open DM` 即可建立或開啟 DM。
- `Other members can see your messages in chatroom`
  - 已實作。
  - Firestore 即時同步，雙方可看到訊息。
- `Load all history message of current chatroom`
  - 已實作。
  - 切換房間時會訂閱並載入該房間完整訊息。
- `Invite new members like group chat`
  - 已實作。
  - 群組聊天室右上角 `+` 可邀請新成員。

### Advanced components

#### 7. Using framework (5%)

- 已實作。
- 使用 Vue 3。

#### 8. Sign Up/In with Google or other third-party accounts (1%)

- 已實作。
- 首頁有 `Continue with Google` 按鈕。

#### 9. Add Chrome notification (5%)

- 已實作。
- 位置：右上角 `Settings`
- 有 `Enable notifications`
- 只對未讀新訊息通知，不會對自己訊息通知，也不會對目前正在查看中的聊天室重複通知。

#### 10. Use CSS animation (2%)

- 已實作。
- 首頁 hero 區塊含動畫與輪播切換效果。
- 介面也有 toast 與一些轉場／互動效果。

#### 11. Deal with problems when sending code (2%)

- 已實作。
- 訊息內容以文字顯示，不會把使用者輸入直接當 HTML 插入頁面，因此可避免 `<script>` 或 HTML 標籤被當成程式執行。

### User Profile (10%)

#### 12. User profile should be modal or separate page

- 已實作為 modal。
- 位置：右上角鉛筆圖示 `Edit profile`

#### 13. Required editable fields

- `Profile picture`
  - 已實作。
- `Username`
  - 已實作。
- `Email`
  - 已實作。
- `Phone number`
  - 已實作。
- `Address`
  - 已實作。

#### 14. Need to show either email, username or profile picture in chatroom

- 已實作。
- 聊天室中會顯示頭像、使用者名稱與 Email。

### Message operation (10%)

#### 15. Unsend message

- 已實作。
- 只能收回自己送出的訊息。

#### 16. Edit message

- 已實作。
- 只能編輯自己送出的文字訊息。

#### 17. Search message

- 已實作。
- 提供全域搜尋與聊天室內搜尋。

#### 18. Send image

- 已實作。
- 可以傳送圖片，也可以收回自己送出的圖片。

### Bonus Components

#### 19. Chatbot (2%)

- 目前未實作。

#### 20. Block User (2%)

- 已實作。
- `User A blocks User B, User B cannot send DM anymore`
  - 已實作。
- `Chat UI must display warning notification`
  - 已實作。
- `In same group chat, messages should be mutually hidden`
  - 已實作。

#### 21. Send gif from Tenor API (3%)

- 已實作類似功能，但目前使用的是 `GIPHY API`，不是 `Tenor API`。
- 操作位置在聊天輸入區左邊的 `GIF` 按鈕。

#### 22. Send emoji to the message (3%)

- 已實作。
- 可對訊息加 emoji reaction。
- 再次點同一個 emoji 可取消自己的 reaction。
- 多人 reaction 會統計顯示數量。

#### 23. Reply for specify message (6%)

- `Reply with clear UI`
  - 已實作。
- `Show replied message above the input while typing`
  - 已實作。
- `Click reply should highlight original`
  - 已實作。
- `Click reply should scroll to original`
  - 已實作。

#### 24. Send custom sticker into chatroom (10%)

- 已實作。
- `All UI of canvas should appear after user clicks drawing button`
  - 已實作。
- `Cannot edit the stick after sending`
  - 已實作。
- `Chatroom box becomes canvas when drawing`
  - 已實作。
- `Multiple colors to choose`
  - 已實作。
- `Multiple brush to choose`
  - 已實作。
- `Show sticker at the position where user draws it`
  - 已實作。
- `Sticker can be unsent`
  - 已實作。


## 提醒

- 已部署網址：`https://chatroom-b274b.web.app`
- 個人資料在右上角鉛筆圖示
- 通知設定在右上角齒輪圖示
- 新建群組在左側聊天室標題旁 `+`
- 邀請群組成員在群組聊天室右上角 `+`
- 聊天室資訊在右上角 `i`
- 全域搜尋在左側欄
- 聊天室內搜尋在聊天區右上角放大鏡
- 小螢幕時請使用右上角 `Open menu`
