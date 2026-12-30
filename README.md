# GUOI • گوی

A Persian-first visual Git workspace for Windows. See your project take shape.

![GUOI welcome screen, captured from the React frontend](assets/screenshots/welcome.png)

## نسخهٔ آزمایشی ۰٫۱٫۰

پوشهٔ محلی را باز کنید، فایل‌ها و شاخه‌ها را ببینید و تغییرات ثبت‌شده در Index را از تغییرات پوشهٔ کاری جدا کنید. برای ساخت مخزن، پوشهٔ والد و نام جدید بدهید. برنامه مخزن موجود را دوباره ایجاد نمی‌کند.

### نصب و اجرا

روی Windows 10/11 نسخهٔ ۶۴ بیتی، Git for Windows و WebView2 Runtime را نصب کنید. پس از انتشار، فایل setup.exe را از [Releases](https://github.com/Daronely/GUOI/releases) بگیرید. امضای به‌روزرسانی با تأیید ناشر در Windows SmartScreen متفاوت است.

در شروع، لانچر نسخهٔ پایدار را بررسی می‌کند. اگر نسخهٔ تازه‌ای باشد، بسته را دریافت می‌کند و پس از تأیید امضای Tauri نصب می‌کند. اگر فهرست انتشار وجود نداشته باشد، اینترنت قطع باشد یا دریافت شکست بخورد، کار محلی با پیام خطا ادامه می‌یابد. نبودن انتشار به معنای به‌روز بودن نسخه نیست.

### امکانات فعلی

- شروع فارسی، فهرست ۸ پروژهٔ اخیر روی همین دستگاه، تم روشن و تیره، کاهش حرکت
- باز کردن و ساخت مخزن، مرور پوشه، جست‌وجوی همان پوشه، نمایش وضعیت Git و Diff متنی فایل‌های تحت کنترل نسخه
- نمایش ۸۰ ثبت اخیر، شاخه‌های محلی و فاصلهٔ ثبت‌ها از آخرین وضعیت ذخیره‌شدهٔ بالادست
- میانبرهای Ctrl+O، Ctrl+N و Ctrl+,

### محدودیت‌ها و نقشهٔ راه

فقط مخزن‌های قابل‌اعتماد را باز کنید. نمایش پوشه تا ۲۰۰۰ ورودی و پیش‌نمایش تا ۱۰۰ هزار نویسه است. فایل جدید پیش از Stage مقایسه ندارد. اطلاعات ریموت بدون Fetch تازه نمی‌شود. رابط فارسی است. آزمون نهایی روی ویندوز و مسیر ارتقای واقعی پیش از عرضهٔ پایدار لازم است.

مرحله‌های بعدی شامل Stage، Commit، نمودار کامل، Merge، Clone، همگام‌سازی، انتشار و سپس همکاری هستند. [نقشهٔ صفحه‌ها و مراحل](docs/vision.md) • [طراحی](docs/design-system.md) • [رفتار Git](docs/git-behavior.md) • [همکاری](docs/collaboration.md)

## Architecture and planned workflow

```mermaid
flowchart LR
 GitHub[GitHub Releases] -->|signed package| Launcher
 Launcher --> UI[React + TypeScript]
 UI -->|IPC| Rust[Tauri + Rust]
 Rust --> Adapter[Git adapter] --> Git[Local Git CLI]
```

```mermaid
flowchart LR
 Folder --> Changes -. planned .-> Stage -.-> Commit -.-> Push
```

## Development

Install Node 24, stable Rust MSVC, Visual Studio C++ Build Tools, WebView2 and Git. Run these commands at the repository root.

```sh
npm ci
npm test
npm run build
cargo test --locked --manifest-path src-tauri/Cargo.toml
npm run tauri dev
```

The Vite-only preview cannot access folders or install updates. For distribution see [release instructions](docs/release.md). See [architecture](docs/architecture.md), [contributing](CONTRIBUTING.md) and [security](SECURITY.md).
