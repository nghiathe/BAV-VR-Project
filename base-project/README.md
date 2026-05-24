# Base Project – Full Stack Template

Template full stack (Vue 3 + NestJS + PostgreSQL). Clone về, cấu hình env và chạy theo hướng dẫn bên dưới là có thể chạy được project và phát triển tiếp.

## Stack

- **Frontend**: Vue 3, Vue Router, Vite
- **Backend**: NestJS, Prisma, PostgreSQL
- **Auth**: JWT (login/signup/refresh/logout), tùy chọn Google OAuth
- **CRUD mẫu**: Module Posts (list/get/create/update/delete)

---

## Yêu cầu

- **Docker** và **Docker Compose** (để chạy backend + PostgreSQL)
- **Node.js** 18+ (để chạy frontend local)
- Trên máy chưa có: [Docker Desktop](https://www.docker.com/products/docker-desktop/) (hoặc Docker Engine + Compose)

---

## Chạy project lần đầu (3 bước)

### Bước 1: Vào thư mục project và tạo file `.env`

Mở terminal, vào đúng thư mục chứa `docker-compose.dev.yml` và `.env.example` (thư mục gốc của base-project):

```bash
cd /đường/dẫn/đến/base-project
```

Tạo file `.env` từ file mẫu (bắt buộc):

```bash
cp .env.example .env
```

Có thể chỉnh `.env` sau (ví dụ `JWT_ACCESS_SECRET` cho production). Mặc định đã đủ để chạy dev.

### Bước 2: Chạy backend + database bằng Docker

Trong cùng thư mục (có `docker-compose.dev.yml`):

```bash
docker compose -f docker-compose.dev.yml up -d
```

Lần đầu có thể mất vài phút (build image, tải Postgres, chạy migration). Khi xong:

- **Backend & API**: http://localhost:3000
- **Swagger (API docs)**: http://localhost:3000/api/docs
- **Health check**: http://localhost:3000/api/health (hoặc http://localhost:3000/api/health/ping cho liveness nhanh)

Kiểm tra nhanh: mở http://localhost:3000/api/health/ping hoặc http://localhost:3000/api/health trên trình duyệt, nếu trả về JSON là backend đã chạy.

### Bước 3: Chạy frontend (Vue)

Mở terminal mới, vào thư mục `frontend` và chạy:

```bash
cd frontend
npm install
npm run dev
```

Sau khi chạy xong:

- **Giao diện web**: http://localhost:5173

Mở link này trên trình duyệt để dùng app (đăng ký, đăng nhập, xem Swagger tại http://localhost:3000/api/docs).

---

## Tóm tắt lệnh (sau khi đã cấu hình xong)

**Terminal 1 – Backend + DB (trong thư mục gốc base-project):**

```bash
docker compose -f docker-compose.dev.yml up -d
```

**Terminal 2 – Frontend:**

```bash
cd frontend
npm install   # chỉ cần lần đầu
npm run dev
```

**Dừng Docker khi không dùng:**

```bash
docker compose -f docker-compose.dev.yml down
```

**Dữ liệu khi chạy dev:** Database (Postgres) dùng volume tên `pgdata_dev`, nên **dữ liệu được giữ** khi bạn `down` rồi `up` hoặc `up --build` (chỉ mất khi chạy `down -v`). Code backend mount từ `./backend/server`, nên sửa code là có hiệu lực ngay (Nest watch); chỉ cần rebuild image khi đổi dependency (vd. thêm npm package).

---

## Cấu hình môi trường (.env)

| Biến                | Mô tả                                                                                                               | Mặc định / Ghi chú                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `POSTGRES_PASSWORD` | Mật khẩu Postgres trong Docker                                                                                      | `postgres`                                                       |
| `DATABASE_URL`      | Dùng khi chạy **backend local** (không Docker); khi chạy Docker thì backend trong container tự dùng Postgres nội bộ | `postgresql://postgres:postgres@localhost:5432/app_db`           |
| `JWT_ACCESS_SECRET` | Secret cho JWT (nên đổi khi deploy)                                                                                 | Cần ít nhất 32 ký tự                                             |
| `VITE_API_BASE`     | URL API cho frontend                                                                                                | `http://localhost:3000` (đúng khi backend chạy Docker port 3000) |

- **PostgreSQL từ máy host** (client, DBeaver, v.v.): host `localhost`, port **5434**, user `postgres`, database `app_db`, mật khẩu theo `POSTGRES_PASSWORD`.

---

## API Health (kiểm tra server)

| Endpoint                   | Mô tả                                                  | Dùng khi                                 |
| -------------------------- | ------------------------------------------------------ | ---------------------------------------- |
| `GET /api/health/ping`     | Trả về `{ ok: true }` ngay, không gọi DB               | Load balancer, Kubernetes liveness probe |
| `GET /api/health`          | Status tổng (healthy/unhealthy) + uptime + kiểm tra DB | Kiểm tra nhanh server + database         |
| `GET /api/health/detailed` | Chi tiết từng service (database, …)                    | Debug, monitoring                        |

Tất cả đều **public** (không cần token). Ví dụ:

```bash
curl http://localhost:3000/api/health/ping
# {"success":true,"message":"Success","data":{"ok":true,"timestamp":"..."}}

curl http://localhost:3000/api/health
# {"success":true,"message":"Success","data":{"status":"healthy","timestamp":"...","uptimeSeconds":123}}
```

---

## Cấu trúc thư mục

```
base-project/
├── frontend/              # Vue 3 + Vite
│   ├── src/
│   │   ├── api/           # apiBase, authApi, postsApi
│   │   ├── composables/   # useBackendAuth, useAuth
│   │   ├── components/    # auth, common
│   │   ├── views/
│   │   └── router/
│   └── package.json
├── backend/
│   └── server/            # NestJS
│       ├── prisma/        # schema, migrations
│       └── src/
│           ├── auth/      # JWT, login, signup, refresh, Google OAuth
│           ├── posts/     # CRUD mẫu
│           ├── health/
│           └── common/
├── docker-compose.dev.yml
├── Dockerfile
├── .env.example
└── .env                   # tạo từ .env.example, không commit
```

---

## Luồng Auth

- **Đăng ký**: POST `/api/auth/signup` → gửi email xác thực (hoặc in link ra console nếu chưa cấu hình SMTP).
- **Xác thực email**: GET `/api/auth/verify-email?token=...` → trả về tokens.
- **Đăng nhập**: POST `/api/auth/login` (email + password) → trả về `accessToken`, `refreshToken`, `user`.
- **Refresh**: POST `/api/auth/refresh` với `refreshToken`.
- **Logout**: POST `/api/auth/logout` với `refreshToken`.
- **Me**: GET `/api/auth/me` (header `Authorization: Bearer <accessToken>`).

Frontend lưu `token`, `refreshToken`, `user` vào localStorage; `apiBase` tự gắn header Authorization.

---

## Xử lý lỗi thường gặp

### Port đã được sử dụng (Bind for 0.0.0.0:xxxx failed: port is already allocated)

- **5434 (Postgres)**: Đổi trong `docker-compose.dev.yml`: `"5434:5432"` → `"5435:5432"`. Nếu chạy backend local và cần nối DB trong Docker, đặt `DATABASE_URL` với port tương ứng (ví dụ `localhost:5435`).
- **3000 (Backend/API)**: Đổi trong `docker-compose.dev.yml`: `"3000:3000"` → `"3001:3000"`, truy cập http://localhost:3001 và đặt `VITE_API_BASE=http://localhost:3001` trong `.env`.

### Backend báo lỗi "The table `public.roles` does not exist"

Migration chưa chạy. Trong Docker dev đã cấu hình tự chạy `prisma migrate deploy` khi start. Nếu vẫn lỗi: vào container và chạy thủ công:

```bash
docker compose -f docker-compose.dev.yml exec app npx prisma migrate deploy --schema prisma/schema.prisma
```

Sau đó restart container `app`.

### Build Docker lỗi "package-lock.json and package.json are not in sync"

Trong `backend/server/` chạy `npm install` để tạo/cập nhật `package-lock.json`, rồi build lại:

```bash
cd backend/server && npm install && cd ../..
docker compose -f docker-compose.dev.yml up -d --build
```

### Container restart / Health check failed – xem log

Khi container `app` liên tục restart hoặc báo "Health check failed", cần xem **log container** để biết lỗi (ví dụ DB không kết nối được, thiếu env, crash khi khởi động).

**Chạy trong thư mục gốc base-project** (nơi có `docker-compose.production.yml` và `.env`):

```bash
cd base-project
COMPOSE="docker compose -f docker-compose.production.yml --env-file .env"
```

**Xem log container app (lý do crash/restart):**

```bash
$COMPOSE logs app
# Hoặc theo dõi log real-time:
$COMPOSE logs -f app
# Chỉ 100 dòng gần nhất:
$COMPOSE logs --tail=100 app
```

**Xem log theo tên container (nếu không dùng compose):**

```bash
docker logs base-app
docker logs --tail=100 base-app
docker logs -f base-app
```

**Xem log build image (khi build bị lỗi):**

```bash
$COMPOSE build --no-cache app 2>&1 | tee build.log
# Hoặc build trực tiếp:
docker build -f Dockerfile --target production -t base-app . 2>&1 | tee build.log
```

**Xem log Postgres (nếu nghi lỗi kết nối DB):**

```bash
$COMPOSE logs postgres
```

Sau khi có log, tìm dòng lỗi (Error, Exception, ECONNREFUSED, ENOENT, …) để xử lý (ví dụ sai `DATABASE_URL`, thiếu `POSTGRES_PASSWORD`, port bị chặn).

### Backend trả về 404 cho route mới (Dashboard, Upload, …)

Backend chạy trong Docker (không chạy từ app). Docker dev mount source `./backend/server` vào container và chạy `npm run start:dev` (NestJS watch). Đôi khi watch **không tự recompile** khi thêm module/route mới (ví dụ Dashboard `GET /api/dashboard/admin/stats`), nên container vẫn dùng bản cũ.

**Cách xử lý:** restart container backend để NestJS load lại code:

```bash
cd base-project
docker compose -f docker-compose.dev.yml restart app
```

Nếu vẫn 404 (hoặc dùng **production** – image build sẵn, không mount source) thì **rebuild image** rồi chạy lại:

```bash
docker compose -f docker-compose.dev.yml up -d --build app
# Production:
# docker compose -f docker-compose.production.yml --env-file .env build --no-cache app
# docker compose -f docker-compose.production.yml --env-file .env up -d
```

Sau đó kiểm tra: http://localhost:3000/api/dashboard (trả về `{ "ok": true, "module": "dashboard" }` nếu module đã load). Dashboard stats cần bảng `page_views`; nếu chưa chạy migration, chạy:

```bash
docker compose -f docker-compose.dev.yml exec app npx prisma migrate deploy --schema prisma/schema.prisma
```

### `net::ERR_CONNECTION_RESET` hoặc "Cannot connect to server"

Frontend gọi API (vd. `/api/virtual-rooms/admin/list`) nhưng kết nối bị reset. Thường do **backend không chạy** hoặc **container backend crash** (vd. lỗi build/import trong container).

**Cách xử lý:**

1. Kiểm tra backend: mở http://localhost:3000/api/health/ping — nếu không mở được thì backend chưa chạy hoặc đã crash.
2. Xem log container: `docker compose -f docker-compose.dev.yml logs -f app` — tìm lỗi TypeScript/build (vd. "Cannot find module 'sharp'").
3. Rebuild và tạo lại volume (để container dùng đúng `node_modules`):  
   `docker compose -f docker-compose.dev.yml down -v`  
   rồi `docker compose -f docker-compose.dev.yml up -d --build`
4. Nếu chạy backend **local** (không Docker), đảm bảo đã `npm install` và `npm run start:dev` trong `backend/server`, và frontend dùng đúng `VITE_API_BASE`.

---

## 360° ảnh load chậm – nguyên nhân gốc rễ

Khi vào phòng ảo, **hotspot đã hiện** nhưng **nền 360° vẫn đen** cho đến khi ảnh tải xong. Nguyên nhân gốc rễ:

1. **Hotspot không phụ thuộc ảnh**
   - Hotspot là DOM element được Marzipano đặt theo **yaw/pitch** (hoặc xPercent/yPercent). Vị trí tính từ dữ liệu scene (API), không cần texture 360°.
   - Viewer tạo scene → tạo hotspot container → gắn hotspot ngay. Nền panorama là **texture load riêng** từ URL ảnh.

2. **Một ảnh = một request, tải hết mới vẽ**
   - Code dùng `ImageUrlSource.fromString(imageUrl)` (Marzipano): **một URL một ảnh equirectangular**.
   - Marzipano tải ảnh qua HTTP, decode xong mới đưa vào WebGL. **Không có progressive/tile** cho kiểu single-image này → trình duyệt phải tải **trọn file** (vd. 20MB) rồi mới hiển thị.

3. **Backend phục vụ file gốc**
   - Upload lưu nguyên buffer (`fs.writeFile(file.buffer)`), không resize/nén. Ảnh 20MB → client tải đủ 20MB.

**Đã áp dụng trong project:**

- **Upload:** Ảnh upload được resize (max 4096px), convert **WebP** (quality 82), và tạo **preview** (max 1024px, WebP 75). File lưu: `{uuid}.webp` (main), `{uuid}-preview.webp` (preview). Preview dùng cho thumbnail/admin hoặc mở rộng progressive loading sau.
- **Lazy scene:** Chỉ scene đang xem mới load texture; chuyển sang scene khác mới tạo scene đó. Giảm RAM/VRAM khi phòng có nhiều scene.
- **Cache:** Header cache dài hạn cho `/uploads`.

**Nếu cần tối ưu thêm (production quy mô lớn):**

- **Multi-resolution tiles:** Thay một ảnh full bằng nhiều level + tile 512×512; Marzipano hỗ trợ. Cần pipeline server (vd. script cắt ảnh thành tiles) và đổi frontend sang dùng nguồn tile. Tham khảo [Marzipano multi-resolution](https://www.marzipano.net/).
- **CDN / object storage:** Đưa file panorama lên Cloudflare R2, S3 tương thích, hoặc proxy qua Cloudflare để cache ở edge, giảm tải VPS và tải nhanh hơn cho user.
- **Preview URL:** Preview có quy ước `/uploads/{uuid}-preview.webp`. Có thể dùng cho progressive loading (hiển thị preview trước, sau đó load main) nếu tích hợp thêm.

### Cache panorama qua Cloudflare (khuyến nghị)

Project **đã gửi header cache** phù hợp: `/uploads` dùng `Cache-Control` 1 năm + `immutable` (trong `main.ts`). Khi traffic đi qua Cloudflare, Cloudflare có thể cache theo header đó (tương đương "Cách 3: Cache từ header" trong khuyến nghị).

**Khác với ví dụ trong khuyến nghị:**

- URL panorama trong project là **`/uploads/...`** (không phải `/panorama/`). Khi tạo Cache Rule trên Cloudflare cần dùng điều kiện phù hợp.

**Cấu hình Cloudflare nên dùng:**

1. **Cache Rules** (Dashboard → Rules → Cache Rules):
   - **Cách A – Theo path:** If **URL path contains** ` /uploads/ ` → Cache eligibility: **Eligible for cache** → Edge TTL: **1 year** → Browser TTL: **1 year**.
   - **Cách B – Theo extension:** If **file extension** is in `jpg`, `jpeg`, `png`, `webp`, `avif` → Cache → Edge TTL: **1 year**.

2. **Kiểm tra:**  
   `curl -I https://your-domain.com/uploads/xxx.webp`  
   Khi đã cache: header **`cf-cache-status: HIT`** (lần đầu có thể `MISS`).

3. **Lưu ý:** Ảnh đã được resize + WebP khi upload nên dung lượng hợp lý; cache Cloudflare giúp giảm latency và tải VPS, không thay thế việc giảm kích thước file.

4. **Tùy chọn:** Subdomain riêng cho asset (vd. `assets.example.com`) hoặc path `/panorama/` cần cấu hình deploy/DNS; có thể làm sau khi cần tách CDN rõ hơn.

---

## Mở rộng

- **Thêm module CRUD**: copy `backend/server/src/posts` → đổi tên, thêm model Prisma, đăng ký trong `app.module.ts`. Frontend: thêm `src/api/xxxApi.js` và trang tương ứng.
- **Thêm role/guard**: dùng `@Roles()` và guard kiểm tra `req.user.roles`.
- **Google OAuth**: cấu hình `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, `FRONTEND_URL` trong `.env`.

---

## Production

- Build frontend: `cd frontend && npm run build`
- Build image: `docker build -t my-app --build-arg VITE_API_BASE=https://api.example.com .`
- Chạy với `docker compose -f docker-compose.yml` (tạo file tương tự từ docker-compose.dev.yml cho môi trường production).
