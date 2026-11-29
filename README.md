# Finance Planner

Ứng dụng quản lý tài chính cá nhân full-stack (Đồ án cá nhân môn **Phát triển ứng dụng web – PHY10615**, HK1 2026–2027). Finance Planner giúp người dùng ghi chép và lọc các khoản thu chi hằng ngày, theo dõi bức tranh chi tiêu trực quan qua biểu đồ và nhận động lực tiết kiệm theo từng mốc cho các mục tiêu trong Wishlist.

- **Link Production (Vercel):** https://finance-planner-puce-five.vercel.app
- **Repository GitHub:** https://github.com/LinhHoang28/finance_planner
- **Tài khoản Demo:**
  - **Email:** `demo@phy10615.vn`
  - **Mật khẩu:** `password1234`

---

## Ảnh chụp màn hình chính

| Trang chủ / Đăng nhập | Dashboard & Biểu đồ |
|---|---|
| ![Trang chủ](screenshots/home.png) | ![Dashboard](screenshots/dashboard.png) |

| Quản lý giao dịch | Quản lý Wishlist |
|---|---|
| ![Giao dịch](screenshots/transactions.png) | ![Wishlist](screenshots/wishlist.png) |

---

## Công nghệ và phiên bản chính

- **Framework & Ngôn ngữ:** Next.js `16.4.6` (App Router), React `19.3.0`, TypeScript `5`
- **Giao diện & Biểu đồ:** Tailwind CSS `v4` (`4.3.3`), `shadcn/ui` `4.23.0` (Radix UI `1.8.1`), font `Be Vietnam Pro` (`next/font/google`), `lucide-react` `1.77.0`, `next-themes` `0.4.6` (Dark/Light Mode), `sonner` `2.0.8` (Toast), `shadcn Chart` (`components/ui/chart.tsx` + Recharts `3.8.0`)
- **Cơ sở dữ liệu & ORM:** PostgreSQL trên Neon, Prisma ORM `7.10.1` (`prisma-client` + `@prisma/adapter-pg` `7.10.1`, `pg` `8.23.1`)
- **Xác thực & Validation:** Better Auth `1.7.28` (Email/Mật khẩu + GitHub OAuth), Zod `4.6.7`
- **Kiểm thử & CI/CD:** Vitest `5.1.0` (`jsdom` `31.0.1`), React Testing Library (`@testing-library/react` `16.3.3`, `@testing-library/jest-dom` `8.0.0`), ESLint `9`, GitHub Actions CI (`.github/workflows/ci.yml`), Vercel

---

## Hướng dẫn chạy local

### Yêu cầu môi trường
- **Node.js 24+**
- Tài khoản PostgreSQL (Neon) và GitHub OAuth App

### Các bước cài đặt và khởi chạy

```bash
# 1. Clone dự án và cài đặt thư viện
git clone https://github.com/LinhHoang28/finance_planner.git
cd finance_planner
npm ci

# 2. Tạo file biến môi trường .env từ .env.example và điền giá trị thật
cp .env.example .env

# 3. Đồng bộ schema lên CSDL và sinh Prisma Client
npx prisma migrate dev
npx prisma generate

# 4. Nạp dữ liệu mẫu qua prisma/seed.ts & prisma/seed-data.ts
#    (tài khoản demo, 34 giao dịch đủ 8 danh mục và 3 mục tiêu wishlist)
npx prisma db seed

# 5. Khởi chạy server phát triển tại http://localhost:3000
npm run dev
```

### Biến môi trường (`.env.example`)

| Tên biến | Mục đích |
|---|---|
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL dạng pooled dùng cho ứng dụng chạy runtime (`lib/prisma.ts`) |
| `DATABASE_URL_UNPOOLED` | Chuỗi kết nối PostgreSQL trực tiếp dùng cho Prisma CLI (`prisma.config.ts`: `migrate`, `seed`, `studio`) |
| `BETTER_AUTH_SECRET` | Chuỗi bí mật ký phiên đăng nhập của Better Auth (chỉ lưu ở server) |
| `BETTER_AUTH_URL` | Địa chỉ gốc của ứng dụng (`http://localhost:3000` khi dev, domain Vercel khi production) |
| `GITHUB_CLIENT_ID` | Client ID từ GitHub OAuth App (`lib/auth.ts`) |
| `GITHUB_CLIENT_SECRET` | Client Secret từ GitHub OAuth App (`lib/auth.ts`) |

---

## Hướng dẫn chạy kiểm thử

```bash
# Chạy toàn bộ 22 bài kiểm thử tự động với Vitest + React Testing Library (hoặc dùng: npm test)
npx vitest run

# Kiểm tra lint, sinh kiểu route Next.js, kiểm tra TypeScript và đóng gói production
npm run lint
npx next typegen
npx tsc --noEmit
npm run build
```

---

## Checklist tính năng theo đề bài

### Tính năng cốt lõi
- [x] **Xác thực & hồ sơ:** Đăng ký/đăng nhập bằng Email + Mật khẩu và GitHub (`lib/auth.ts`, `lib/auth-client.ts`, `app/api/auth/[...all]/route.ts`, `app/login/page.tsx`); hiển thị tên người dùng và nút đăng xuất (`components/user-menu.tsx`, `components/sign-out-button.tsx`); phân quyền `userId` phía server.
- [x] **Quản lý giao dịch (CRUD):** Thêm, xem, sửa, xoá giao dịch (`app/transactions/page.tsx`, `app/transactions/transaction-form.tsx`, `app/transactions/transaction-items.tsx`) qua Server Actions `createTransaction`, `updateTransaction`, `deleteTransaction` (`app/transactions/actions.ts`); validate `transactionSchema` (`lib/validation.ts`) bằng Zod 4 phía server; báo lỗi từng ô; thông báo Sonner; xoá phản hồi tức thì với `useOptimistic`.
- [x] **Quản lý Wishlist (CRUD):** Thêm, xem, sửa, xoá mục tiêu (`app/wishlist/page.tsx`, `app/wishlist/wishlist-form.tsx`, `app/wishlist/wishlist-items.tsx`) qua Server Actions `createWishlistItem`, `updateWishlistItem`, `deleteWishlistItem` (`app/wishlist/actions.ts`) và `wishlistSchema` (`lib/validation.ts`); thanh tiến độ tính bằng `wishlistProgress()` giới hạn `0–100%` kèm vạch mốc `MILESTONES` (`50%`, `75%`, `100%`).
- [x] **Dashboard & Biểu đồ:** Trang `app/dashboard/page.tsx` (`DashboardPage`) hiển thị số dư hiện tại (`Tổng thu − Tổng chi`), tổng thu, tổng chi qua `CurrencyAmount` (`components/currency-amount.tsx`), biểu đồ tròn chi tiêu theo danh mục tháng này / tất cả thời gian (`CategorySpendingCard` tại `app/dashboard/category-spending-card.tsx` dùng `ChartContainer`, `ChartTooltip`) kèm bảng số liệu trợ năng cho trình đọc màn hình và danh sách mục tiêu ưu tiên.
- [x] **Lọc & tìm kiếm qua URL:** Bộ lọc `TransactionFilters` (`app/transactions/transaction-filters.tsx`) lọc theo thời gian (`this-month` / `last-month` / `all`), danh mục và loại (`INCOME`/`EXPENSE`); lưu trạng thái trên `searchParams`, parse bằng `transactionFilterSchema` (`lib/validation.ts`) và tính khoảng ngày qua `getDateRange()` (`lib/finance.ts`) phía server.
- [x] **Thông báo mốc tiết kiệm:** Sử dụng hàm thuần `crossedMilestones()` và `wishlistProgress()` (`lib/finance.ts`, có unit test tại `__tests__/finance.test.ts`) trong `createTransaction`, `updateTransaction`, `deleteTransaction` (`app/transactions/actions.ts`) để bật toast chúc mừng Sonner khi số dư vượt mốc `50%`, `75%`, `100%` giá món wishlist (không lặp lại mốc đã vượt), kèm vạch mốc trực quan trên `WishlistItems` (`app/wishlist/wishlist-items.tsx`).

### Tính năng mở rộng & Nâng cấp giao diện
- [x] **Giao diện Sáng/Tối (`next-themes`):** Hỗ trợ chuyển đổi Dark/Light Mode đồng bộ toàn ứng dụng qua `ThemeProvider` (`components/theme-provider.tsx`), `ThemeToggle` (`components/theme-toggle.tsx`) và `THEME_INIT_SCRIPT` trong `app/layout.tsx`.
- [x] **Chuyển đổi ngôn ngữ Tiếng Việt / English:** Lưu qua cookie `NEXT_LOCALE` (`lib/i18n.ts` → `getDict`, `lib/i18n-server.ts` → `getLocale`, `components/locale-provider.tsx` → `LocaleProvider` / `useLocale`, `components/language-toggle.tsx` → `LanguageToggle`) mà không làm đổi cấu trúc URL hay ảnh hưởng backend.
- [ ] **Hero Slideshow trang chủ:** Trang chủ `app/page.tsx` hiện sử dụng thẻ minh hoạ số liệu tĩnh `HomePreview` (`components/home-preview.tsx`) thay vì slideshow nền ảnh.
- [x] **Tính năng mở rộng khác:** **Lịch trình & Ghi chú tài chính (`FinanceCalendar` tại `app/dashboard/finance-calendar.tsx` / model `CalendarNote`)** trực quan theo tháng trên Dashboard (hiển thị giao dịch thu/chi từng ngày, thêm/xoá ghi chú cá nhân qua `createCalendarNote`, `deleteCalendarNote` trong `app/dashboard/actions.ts` với 3 nhãn `NoteTag`: `REMINDER` / `INCOME` / `BILL`, lưu PostgreSQL phân quyền `userId`, validate `calendarNoteSchema` bằng Zod 4 và cập nhật tức thì bằng `useOptimistic`); chuyển đổi phạm vi biểu đồ chi tiêu (`Tháng này` / `Tất cả`) đồng bộ hover giữa lát biểu đồ và bảng số liệu trên `CategorySpendingCard`; tự động chọn top 4 mục tiêu theo độ ưu tiên trên Dashboard, đếm mục tiêu đã đủ tiền trên `app/wishlist/page.tsx` và tổng hợp nhanh thu/chi theo bộ lọc trên `app/transactions/page.tsx`.

### Yêu cầu kỹ thuật & Quy trình
- [x] Data Access Layer `lib/dal.ts` (`requireUser()`, `getSession()`) kết hợp `proxy.ts` (`proxy()`) chống IDOR ở mọi page, Server Action và Route Handler.
- [x] Route Handler `GET` tại `app/api/transactions/route.ts` trả mã `401 Unauthorized` khi chưa đăng nhập.
- [x] Kiểm thử tự động (≥ 8 unit test Vitest + ≥ 1 component test React Testing Library) — hiện có **22 bài test xanh** trên 4 file: 20 unit test cho hàm thuần và schema Zod 4 (`__tests__/finance.test.ts`, `__tests__/date-range.test.ts`, `__tests__/validation.test.ts`) và 2 component test React Testing Library cho `CategorySpendingCard` (`__tests__/category-spending-card.test.tsx`).
- [x] GitHub Actions CI (`.github/workflows/ci.yml`) tự động kiểm tra `prisma generate`, `next typegen`, `lint`, `tsc --noEmit`, `test` và `build`.
- [x] Đầy đủ các Git tag tiến độ (`fp1`, `fp2`, `fp3`, `v1.0`), `AGENTS.md` và `AI_LOG.md`.

---

## Quyết định kỹ thuật và giới hạn đã biết

### Quyết định kỹ thuật
- **Lưu tiền VND bằng số nguyên (`Int`):** Tránh hoàn toàn sai số dấu phẩy động (`Float`) khi cộng trừ tài chính; định dạng hiển thị qua `formatVND()` và `formatVNDParts()` trong `lib/finance.ts` kết hợp component `CurrencyAmount` (`components/currency-amount.tsx`).
- **Cấu hình chuẩn Prisma ORM 7 + Neon PostgreSQL:** Tách riêng kết nối pooled (`DATABASE_URL` qua `PrismaPg` trong `createPrismaClient()` tại `lib/prisma.ts`) và kết nối trực tiếp (`DATABASE_URL_UNPOOLED` trong `prisma.config.ts` cho `migrate`/`seed`).
- **Tách ranh giới Server / Client Component rõ ràng:** Mặc định `app/layout.tsx` (`RootLayout`) và các trang đọc dữ liệu (`app/page.tsx`, `app/dashboard/page.tsx`, `app/transactions/page.tsx`, `app/wishlist/page.tsx`, `app/not-found.tsx`) là Server Component truy vấn trực tiếp từ Prisma; chỉ tách các thành phần tương tác (`app/login/page.tsx`, `app/error.tsx`, `ThemeToggle`, `LanguageToggle`, `CategorySpendingCard`, `FinanceCalendar`, `TransactionForm`, `TransactionFilters`, `TransactionItems`, `WishlistForm`, `WishlistItems`, `MobileNav`, `UserMenu`, `SignOutButton`) sang Client Component kết hợp `useOptimistic` để phản hồi giao diện tức thì.
- **Lưu bộ lọc trên URL (`searchParams`) & Đa ngôn ngữ qua Cookie (`NEXT_LOCALE`):** `TransactionFilters` lưu bộ lọc trên URL giúp chia sẻ đường link đã lọc và để `TransactionsPage` truy vấn trực tiếp bằng SQL `WHERE` trên server; ngôn ngữ VI/EN đọc ở server qua `getLocale()` (`lib/i18n-server.ts`) và đồng bộ xuống client qua `LocaleProvider` (`components/locale-provider.tsx`) mà không làm đổi cấu trúc route.
- **Bảo vệ phân quyền nhiều lớp:** Kết hợp `proxy()` trong `proxy.ts` (kiểm tra cookie nhanh qua `getSessionCookie`) với `requireUser()` / `getSession()` trong `lib/dal.ts` và điều kiện `where: { ..., userId: user.id }` trong mọi truy vấn Prisma (`findMany`, `aggregate`, `groupBy`, `updateMany`, `deleteMany`) trên cả `Transaction`, `WishlistItem` và `CalendarNote` để chặn triệt để lỗ hổng IDOR.
- **Tách hàm logic thuần (`lib/finance.ts`) và schema (`lib/validation.ts`):** Không import Prisma Client để dễ dàng kiểm thử độc lập các ca biên bằng Vitest (`calculateBalance`, `spendingByCategory`, `wishlistProgress`, `crossedMilestones`, `getDateRange`, `transactionSchema`, `wishlistSchema`, `transactionFilterSchema`, `calendarNoteSchema`) cùng kiểm thử component `CategorySpendingCard` bằng React Testing Library (tổng cộng 22 bài test).

### Giới hạn đã biết
- Chưa hỗ trợ đồng bộ tự động sao kê từ tài khoản ngân hàng thực tế; người dùng nhập giao dịch thủ công.
- Các nội dung do người dùng tự nhập vào cơ sở dữ liệu (mô tả giao dịch, tên món wishlist, ghi chú lịch) giữ nguyên ngôn ngữ lúc nhập khi chuyển đổi giao diện VI/EN.
- Luồng xác thực tại `app/login/page.tsx` (`LoginPage`) hiện tập trung vào Email/Mật khẩu và GitHub OAuth; chưa tích hợp gửi email đặt lại mật khẩu qua SMTP thực tế hoặc trang quản trị nâng cao.

---

## Nhật ký sử dụng AI

Xem chi tiết toàn bộ quá trình sử dụng và kiểm chứng công cụ AI tại [AI_LOG.md](./AI_LOG.md).
