# 分離程序學習 App

CH6–CH9（薄膜分離、電化學分離、萃取、結晶）的互動複習、是非題與期中考詳解。

- 網站：https://yiting901124-jpg.github.io/separation-study/
- `firebase-config.js`：填入 Firebase 網頁應用程式設定後，就能登入並跨裝置同步進度；留空則只存在本機瀏覽器。
- `firestore.rules`：貼到 Firebase 主控台 Firestore → 規則。
- `sync.src.js` 是同步程式的原始碼，`sync.bundle.js` 是用 esbuild 打包後的版本（firebase@13.5.1）：
  `npx esbuild sync.src.js --bundle --format=esm --minify --target=es2020 --outfile=sync.bundle.js`
