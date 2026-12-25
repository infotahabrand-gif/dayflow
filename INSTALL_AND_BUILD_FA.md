# راهنمای نصب و ساخت نسخه چندپلتفرمه DayFlow

این پروژه به‌صورت کامل برای اجرای فوری (PWA) و همچنین ساخت فایل نصبی بومی روی **ویندوز (`.exe`)، مک (`.dmg`)، لینوکس (`.AppImage` / `.deb`)، اندروید (`.apk`) و iOS** آماده شده است.

---

## ۱. روش سریع (بدون نیاز به کامپایل — نصب فوری PWA)

ساده‌ترین و سریع‌ترین راه برای استفاده از DayFlow به‌صورت یک اپلیکیشن مستقل و آفلاین روی همه دستگاه‌ها:

1. فایل‌های پروژه را روی یک هاست رایگان **HTTPS** قرار دهید (مثل GitHub Pages، Netlify یا Vercel).
   *(یا برای تست روی کامپیوتر خودتان دستور `npx serve .` یا `python3 -m http.server 8000` را اجرا کنید.)*
2. آدرس را در مرورگر باز کنید:
   - **اندروید (Chrome / Edge):** روی منوی سه‌نقطه بزنید و گزینه **Install app** یا **Add to Home screen** را انتخاب کنید.
   - **آیفون و آیپد (Safari):** روی آیکون اشتراک‌گذاری (**Share**) بزنید و **Add to Home Screen** را انتخاب کنید تا با آیکون اختصاصی و تمام‌صفحه روی صفحه اصلی قرار بگیرد.
   - **ویندوز و مک (Chrome / Edge):** روی آیکون نصب در نوار آدرس (**Install DayFlow**) کلیک کنید تا مثل یک برنامه دسکتاپ مستقل باز شود.

> **نکته:** Service Worker (`sw.js`) فقط روی `http://localhost` یا `https://` فعال می‌شود تا بازکردن مستقیم `index.html` با `file://` هیچ خطایی ایجاد نکند.

---

## ۲. ساخت فایل دسکتاپ (Windows `.exe` / macOS `.dmg` / Linux `.AppImage` & `.deb`)

### الف) ساخت خودکار در ابر با GitHub Actions (توصیه‌شده)
بدون نیاز به نصب ابزار روی سیستم خودتان:
1. یک مخزن (Repository) جدید در GitHub بسازید و محتوای پوشه `dayflow` را در آن آپلود کنید.
2. وارد تب **Actions** شوید و روی **Build DayFlow Cross-Platform** کلیک کنید و **Run workflow** را بزنید (یا با هر `push` به‌صورت خودکار اجرا می‌شود).
3. پس از پایان کار، در بخش **Artifacts** می‌توانید فایل‌های زیر را دانلود کنید:
   - `dayflow-desktop-windows-latest` → فایل نصبی `.exe`
   - `dayflow-desktop-macos-latest` → فایل نصبی `.dmg`
   - `dayflow-desktop-ubuntu-latest` → فایل‌های `.AppImage` و `.deb`
   - `dayflow-android-debug-apk` → فایل نصب اندروید `app-debug.apk`

### ب) ساخت دستی روی کامپیوتر خودتان
پیش‌نیاز: نصب بودن [Node.js 20+](https://nodejs.org/)

```bash
cd dayflow
npm install
```

- اجرای آزمایشی برنامه دسکتاپ:
  ```bash
  npm start
  ```
- ساخت فایل نصبی ویندوز (`.exe`):
  ```bash
  npm run dist:win
  ```
- ساخت فایل نصبی مک (`.dmg` — روی مک):
  ```bash
  npm run dist:mac
  ```
- ساخت فایل نصبی لینوکس (`.AppImage` و `.deb`):
  ```bash
  npm run dist:linux
  ```

فایل‌های نهایی در پوشه `dist/` ذخیره می‌شوند.

---

## ۳. ساخت فایل APK اندروید (Capacitor + Android Studio)

پیش‌نیاز: **Node.js 20+** و **Android Studio** (همراه با Android SDK و Java 17)

```bash
cd dayflow
npm install
npm run cap:add:android
npm run cap:android
```

بعد از بازشدن پروژه در Android Studio:
1. از منوی بالا مسیر **Build → Build Bundle(s) / APK(s) → Build APK(s)** را انتخاب کنید.
2. فایل خروجی `app-debug.apk` در مسیر زیر ساخته می‌شود:
   `android/app/build/outputs/apk/debug/app-debug.apk`

هر زمان تغییری در فایل‌های وب دادید، فقط کافی است `npm run cap:sync` را اجرا کنید.

---

## ۴. ساخت نسخه iOS (`.ipa`)

به‌طور شفاف و صادقانه: ساخت و امضای فایل `.ipa` برای آیفون/آیپد طبق قوانین اپل **الزاماً به یک سیستم macOS با نرم‌افزار Xcode و حساب Apple Developer** نیاز دارد و در ویندوز، لینوکس یا محیط‌های ابری بدون گواهی اپل امکان‌پذیر نیست.

- اگر **مک و Xcode** دارید:
  ```bash
  cd dayflow
  npm install
  npm run cap:add:ios
  npm run cap:ios
  ```
  سپس در Xcode تیم امضا (Signing Team) را انتخاب کرده و **Product → Archive** را اجرا کنید.
- اگر **مک ندارید**: بهترین و سریع‌ترین جایگزین فوری، استفاده از **PWA در Safari** است (`Share → Add to Home Screen`) که کاملاً آفلاین، سریع، تمام‌صفحه و با آیکون اختصاصی DayFlow روی آیفون اجرا می‌شود.
