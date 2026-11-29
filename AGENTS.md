<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Luật dự án

Đồ án cá nhân **Finance Planner** — môn Phát triển ứng dụng web (PHY10615), HK1 2026–2027.
Mọi code do AI sinh ra PHẢI theo đúng stack 2026 dưới đây; không dùng cú pháp cũ.

### Stack bắt buộc
- **Next.js 16 App Router** (`app/`) + **React 19** + **TypeScript** (strict). CẤM Pages Router: `pages/`, `getServerSideProps`, `getStaticProps`, `next/router`.
- **Tailwind CSS v4** (cấu hình bằng CSS, không `tailwind.config.js`).
- **shadcn/ui bản Radix** (gói `radix-ui`, CLI `shadcn`) — không dùng gói cũ `shadcn-ui`. Component nằm ở `components/ui/`.
- **next-themes** cho dark mode (`ThemeProvider attribute="class"`, `<html suppressHydrationWarning>`).
- **Prisma ORM 7** (ghim `@7`, không dùng Prisma 8 RC hay v5/v6):
  - `generator client { provider = "prisma-client"; output = "../generated/prisma" }` — CẤM `prisma-client-js`.
  - `datasource db` chỉ có `provider = "postgresql"` — CẤM `url = env(...)` trong `schema.prisma`; URL CLI nằm trong `prisma.config.ts` (`DATABASE_URL_UNPOOLED`).
  - Runtime dùng `@prisma/adapter-pg` (`new PrismaPg({ connectionString: process.env.DATABASE_URL })`), import `PrismaClient` từ `@/generated/prisma/client`, singleton duy nhất ở `lib/prisma.ts`.
- **Neon PostgreSQL**: `DATABASE_URL` = pooled (`-pooler`) cho app; `DATABASE_URL_UNPOOLED` = direct cho migrate/seed/studio.
- **Better Auth 1.7** (`lib/auth.ts`, `lib/auth-client.ts`, route `app/api/auth/[...all]`), kiểm tra quyền ở DAL (`lib/dal.ts` → `requireUser()`); `proxy.ts` chỉ kiểm tra lạc quan bằng cookie.
- **Zod 4** (`import * as z from "zod"`, dùng `{ error: ... }`, `z.flattenError`, `z.iso.date()`), validate mọi input ở server.
- **Sonner** cho toast.

### Quy ước
- `layout.tsx`, `page.tsx` là Server Component; chỉ component tương tác nhỏ mới có `"use client"`. `params` / `searchParams` là `Promise` → phải `await`.
- Tiền VND luôn là **số nguyên `Int`** (không `Float`); hiển thị qua `formatVND()` trong `lib/finance.ts` (hàm thuần, không import Prisma).
- Mọi truy vấn/ghi dữ liệu người dùng PHẢI lọc `userId: user.id` (chống IDOR); không gỡ `requireUser()`.
- Điều hướng nội bộ dùng `<Link>` từ `next/link`; ảnh dùng `next/image`.
- Không dùng `any`; `npx tsc --noEmit`, `npm run lint`, `npm run build` phải pass trước khi commit.
- TUYỆT ĐỐI không chạy `prisma migrate reset` / `db push --force-reset` trên Neon; không commit `.env`.
