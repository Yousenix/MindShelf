# MindShelf UI

رابط کاربری فارسی و راست‌به‌چپ برای API پروژه‌ی **MindShelf**؛ یک قفسه‌ی ساده و شخصی برای نوشتن، دیدن، جست‌وجو و حذف ایده‌ها.

## امکانات

- افزودن یادداشت با عنوان (الزامی) و متن (اختیاری) از طریق `POST /add`
- دریافت فهرست یادداشت‌ها از `GET /list` و مرتب‌سازی جدیدترین‌ها در ابتدا
- باز کردن هر یادداشت با دریافت تازه‌ی آن از `GET /get/{id}`
- حذف یادداشت با دیالوگ تأیید از طریق `PATCH /delete/{id}`
- جست‌وجوی محلی در عنوان و متن یادداشت‌ها (با نادیده گرفتن نیم‌فاصله و تفاوت «ی/ي» و «ک/ك»)
- حالت‌های بارگذاری، خالی، خطای اتصال و «نتیجه‌ای پیدا نشد»
- اعلان‌های موفقیت و خطا با `react-hot-toast`
- طراحی واکنش‌گرا، دسترس‌پذیر و سازگار با `prefers-reduced-motion`

## اجرا

پیش‌نیاز: [Bun](https://bun.sh/) نسخه‌ی ۱.۳ یا جدیدتر و اجرا بودن API پروژه.

```bash
bun install
bun run dev
```

سپس آدرس چاپ‌شده در ترمینال (به‌طور پیش‌فرض `http://localhost:3000`) را باز کن.

برای اجرای نسخه‌ی تولیدی:

```bash
bun run build
bun run start
```

### تنظیم آدرس API

سرور UI درخواست‌های `/api/*` را به API پروژه در آدرس پیش‌فرض `http://127.0.0.1:7800` هدایت می‌کند. این کار مشکل CORS را هم دور می‌زند، چون مرورگر فقط با همان مبدأ سایت صحبت می‌کند.

| متغیر محیطی | پیش‌فرض | توضیح |
| --- | --- | --- |
| `MINDSHELF_API_URL` | `http://127.0.0.1:7800` | آدرس پایه‌ی API |
| `PORT` | `3000` | پورت سرور UI |

برای مثال در PowerShell:

```powershell
$env:MINDSHELF_API_URL = "http://127.0.0.1:8000"
bun run dev
```

نقشه‌ی مسیرها:

| درخواست مرورگر | درخواست به API |
| --- | --- |
| `GET /api/list` | `GET /list` |
| `POST /api/add` | `POST /add` |
| `GET /api/get/{id}` | `GET /get/{id}` |
| `PATCH /api/delete/{id}` | `PATCH /delete/{id}` |

## ساختار پروژه

```text
src/
├── index.ts                  # سرور Bun و پروکسی /api/* به FastAPI
├── index.html                # سند HTML فارسی و RTL
├── frontend.tsx              # نقطه‌ی ورود React
├── index.css                 # طراحی، فونت‌ها و واکنش‌گرایی
├── api.ts                    # کلاینت تایپ‌شده‌ی OpenAPI و مدیریت خطا
├── utils.ts                  # اعداد فارسی و نرمال‌سازی جست‌وجو
├── App.tsx                   # وضعیت صفحه، حذف، دیالوگ‌ها و Toaster
├── hooks/useNotes.ts         # دریافت و تازه‌سازی فهرست یادداشت‌ها
├── assets/fonts/             # فونت‌های Vazirmatn و Fraunces
└── components/
    ├── Header.tsx
    ├── Hero.tsx
    ├── Composer.tsx          # فرم افزودن یادداشت
    ├── Library.tsx           # جست‌وجو، حالت‌ها و شبکه‌ی یادداشت‌ها
    ├── NoteCard.tsx
    ├── NoteDetailDialog.tsx
    ├── ConfirmDeleteDialog.tsx
    ├── Modal.tsx             # پوسته‌ی <dialog> بومی مرورگر
    └── Icons.tsx
```

## API مورد استفاده

قرارداد داده‌ها مطابق OpenAPI پروژه است:

```ts
interface Note {
  id: number;
  title: string;
  text: string | null;
}
```

هنگام افزودن، همیشه هر دو فیلد `title` و `text` به سرور فرستاده می‌شوند؛ اگر متن خالی باشد، رشته‌ی خالی ارسال می‌شود تا هندلر FastAPI که انتظار رشته دارد به‌درستی کار کند. طول‌های ورودی هم در UI محدود شده‌اند (عنوان ۵۰ و متن ۲۲۵ کاراکتر).

## فونت‌ها

- [Vazirmatn](https://github.com/rastikerdar/vazirmatn) — مجوز SIL OFL 1.1 (فایل مجوز در `src/assets/fonts/Vazirmatn-OFL.txt`)
- [Fraunces](https://github.com/undercasetype/Fraunces) — مجوز SIL OFL 1.1 (فایل مجوز در `src/assets/fonts/Fraunces-OFL.txt`)
