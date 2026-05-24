# PROJECT OVERVIEW (HVNH VC)

> Tài liệu tham chiếu kiến trúc và quy ước dự án. Bổ sung khi có thay đổi.

## Stack

- **Frontend**: Vue 3, Vite, Tailwind CSS, (i18n nếu cần)
- **Backend**: NestJS, Prisma (PostgreSQL), JWT, (Redis, MinIO khi cần)
- **Contracts**: API response format chuẩn; DTO/validation class-validator

## Response format (API)

Mọi API trả về JSON theo chuẩn:

- `{ success: boolean, message: string, data: T }` — chuẩn
- Có thể có `meta: { pagination?, ... }` khi list có phân trang
- ResponseTransformInterceptor đã wrap: nếu handler trả object có `items` (+ `pagination`) → tự wrap thành `data: items`, `meta.pagination`

## RBAC

- **Roles**: USER, ADMIN, VIP (trong `roles` table, seed có sẵn)
- **JWT payload**: `{ sub, email, roles: string[] }` — `req.user.roles` có mã role (ví dụ `['USER']`, `['ADMIN']`)
- **Auth**: `JwtAuthGuard` global; dùng `@Public()` cho route không cần login
- **Admin**: Chỉ vài tài khoản gán role ADMIN; dùng RolesGuard (phase 2) cho route `/admin/*` hoặc controller admin

## Cấu trúc thư mục

### Backend (NestJS)

- `src/<module>/`: mỗi module có `*.controller.ts`, `*.service.ts`, `*.module.ts`
- DTO: inline class trong controller hoặc file `dto/*.ts` trong module
- Guards: `src/auth/jwt-auth.guard.ts`, (thêm `roles.guard.ts` cho ADMIN)
- Prisma: `prisma/schema.prisma`, migrations trong `prisma/migrations/`

### Frontend (Vue 3)

- `src/views/`: trang (route)
- `src/components/`: component tái sử dụng (có thể phân `common/`, `admin/`, feature)
- `src/api/`: gọi API (apiBase, authApi, …); mỗi domain có file riêng (ví dụ `virtualRoomApi.js`)
- `src/router/index.js`: định nghĩa route
- `src/composables/`: logic dùng chung (useAuth, …)

## Module structure (Backend)

- Một domain = một NestJS module (ví dụ `VirtualRoomModule`, `ScenesModule` có thể gộp chung module)
- Controller: prefix rõ ràng (ví dụ `virtual-rooms`, `admin/virtual-rooms`)
- Service: gọi PrismaService, không gọi trực tiếp HTTP

## Module Virtual Room (HVNH)

- **Mục đích**: Phòng truyền thống ảo 360° cho học viện; admin quản lý scene, hotspot, resource; public xem bằng Marzipano.
- **Data**: VirtualRoom (name, slug, description, isPublished), Scene (imageUrl, sortOrder), Hotspot (yaw, pitch, label, resourceId), Resource (type: LINK/IMAGE/VIDEO, url, title, description).
- **API public**: GET `/api/virtual-rooms` (chỉ room có isPublished = true), GET `/api/virtual-rooms/:id` (room + scenes + hotspots + resource).
- **API admin** (JWT + role ADMIN): CRUD room, scene, hotspot, resource; route prefix `virtual-rooms`, nested `scenes/:sceneId/hotspots`, `resources`.
- **Frontend**: Trang public `/virtual-room/:id` (VirtualRoomView, Marzipano viewer, hotspot click → resource modal/tab); admin `/admin/virtual-rooms`, `/admin/virtual-rooms/:id` (VirtualRoomsList, VirtualRoomEdit).
- **i18n**: Nhãn Virtual Room và Admin dùng vue-i18n, locales `src/locales/en.json`, `vi.json`; locale mặc định theo `navigator.language`.

## Bảo mật / PII

- Không lưu mật khẩu plaintext; dùng bcrypt
- JWT: access token ngắn hạn; refresh token lưu hash
- Admin: chỉ role ADMIN; không expose thông tin user nhạy cảm qua API admin không cần thiết
