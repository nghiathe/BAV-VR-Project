# Triển khai Production (auto deploy)

## Tổng quan

- **`deploy.sh`**: script **một lần** — chạy từ thư mục `base-project` để setup + deploy (cài Docker nếu cần, tạo .env, build, Postgres, app, migrate, seed, health).
- **`scripts/devops.sh`**: script vận hành (deploy, backup, health, rollback, logs, stop).
- **`scripts/setup-server.sh`**: nội bộ, được gọi bởi `deploy.sh`.
- **`scripts/deploy-now.sh`**: dùng cho các lần cập nhật sau (git pull + deploy).

Sau khi chạy xong **một lần** `./deploy.sh` trên server là hệ thống tự triển khai (build + Postgres + app + migration + seed + health check).

---

## Cách 1: Đã có repo trên server (chỉ cần một lệnh)

```bash
cd /path/to/base-project
chmod +x deploy.sh
./deploy.sh
```

Hoặc dùng trực tiếp setup:

```bash
cd /path/to/base-project
chmod +x scripts/setup-server.sh scripts/devops.sh
./scripts/setup-server.sh
```

Script sẽ: cài Docker (nếu chưa có) → tạo/cập nhật `.env` (nhắc nhập `POSTGRES_PASSWORD`, `JWT_ACCESS_SECRET`) → chạy deploy (build, up, migrate, seed, health).

---

## Cách 2: Clone repo rồi setup

```bash
export REPO_URL=https://github.com/your-org/your-repo.git
export APP_DIR=/opt/base-project
./scripts/setup-server.sh   # chạy từ thư mục chứa scripts (hoặc từ repo clone tạm)
```

Hoặc clone tay rồi dùng Cách 1:

```bash
sudo mkdir -p /opt && sudo chown $USER /opt
git clone https://github.com/your-org/your-repo.git /opt/base-project
cd /opt/base-project
./scripts/setup-server.sh
```

---

## Biến môi trường production (.env)

Copy từ `.env.example` sang `.env`, chỉnh theo môi trường (dev vs VPS). Trên VPS, mở phần **Production / VPS** trong `.env.example`, uncomment và điền:

| Biến                 | Bắt buộc | Gợi ý                                                                            |
| -------------------- | -------- | -------------------------------------------------------------------------------- |
| `POSTGRES_PASSWORD`  | Có       | Mật khẩu mạnh, không dùng `postgres`                                             |
| `JWT_ACCESS_SECRET`  | Có       | ≥ 32 ký tự, random                                                               |
| `NODE_ENV`           | Nên      | `production`                                                                     |
| `VITE_API_BASE`      | Nên      | URL site công khai (vd: `https://legacy.chiltecko.com`) để frontend gọi đúng API |
| `CORS_ALLOW_ORIGINS` | Nên      | Cùng domain (vd: `https://legacy.chiltecko.com,http://legacy.chiltecko.com`)     |
| `APP_PORT`           | Tùy chọn | Port app (mặc định 3003); reverse proxy (Nginx/Caddy) proxy tới port này         |

Ví dụ domain **legacy.chiltecko.com** (subdomain trỏ về VPS): trỏ DNS A record `legacy.chiltecko.com` → IP VPS (vd: `14.225.255.248`), cấu hình Nginx/Caddy proxy tới `http://127.0.0.1:3003`, rồi đặt `VITE_API_BASE=https://legacy.chiltecko.com` và `CORS_ALLOW_ORIGINS=https://legacy.chiltecko.com,...`.

### VPS đã có site khác (Nginx, Docker, Postgres)

- **Postgres**: Compose production **không** expose Postgres ra host (không có `ports` cho service `postgres`). Ứng dụng chỉ kết nối `postgres:5432` trong mạng nội bộ Docker. **Không bị trùng port 5432** với Postgres của site/container khác.
- **Port app**: Chỉ service `app` map port host (`APP_PORT`, mặc định 3003 → 3000 trong container). Nếu trùng port khác trên VPS, trong `.env` đặt `APP_PORT` khác (vd. 3004), rồi cấu hình Nginx proxy `legacy.chiltecko.com` tới `http://127.0.0.1:APP_PORT`.
- **Docker**: Mỗi project có network và volume riêng (tên container `base-postgres`, `base-app`), không đụng tới project/site khác.

Compose production dùng `docker-compose.production.yml` và `--env-file .env`.

**Nginx (subdomain legacy.chiltecko.com):** Xem mẫu `scripts/nginx-legacy.chiltecko.com.conf.example`. Trỏ DNS A record `legacy.chiltecko.com` → IP VPS, copy config vào `/etc/nginx/sites-available/`, enable và reload Nginx. Mặc định proxy tới `127.0.0.1:3003`; đổi `proxy_pass` nếu trong `.env` đặt `APP_PORT` khác.

**Tài khoản admin mặc định (seed):** Email và mật khẩu mặc định xem trong `backend/server/prisma/seed.ts` (hiện: `admin@itde.com`). Đổi mật khẩu ngay sau lần đăng nhập đầu.

---

## Các lệnh devops.sh thường dùng

| Lệnh                                                  | Mô tả                                                                                                                                                                 |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./scripts/devops.sh deploy`                          | **Backup uploads** (`data/uploads` → `data/backups/uploads_*.tar.gz`) → **backup DB** → build, up, **migrate**, seed, health. Nếu migrate hoặc health lỗi → hỏi restore DB. |
| `./scripts/devops.sh vps deploy`                      | **Backup uploads** trước build → git pull, build, up → **backup DB** → **migrate** → seed → health. (Uploads: nếu host trống mà container `base-app` còn file, script thử `docker cp` trước khi nén.) |
| `./scripts/devops.sh vps deploy --fresh`              | Sau khi gõ `yes`: **backup uploads** (trước khi `down -v`) → xóa volume DB → git pull, build, up, migrate, seed. DB không giữ; ảnh vẫn có bản `.tar.gz` trong `data/backups/`. |
| `./scripts/devops.sh vps --frontend-only` hoặc `--fe` | **Backup uploads** trước build → git pull, build, up, health. Không backup DB / migrate / seed.                                                                     |
| `./scripts/devops.sh vps rollback`                    | Rollback **code** về last-good-commit (build lại, chạy migrate). Không restore dữ liệu DB.                                                                            |
| `./scripts/devops.sh status`                          | Trạng thái container + health                                                                                                                                         |
| `./scripts/devops.sh health`                          | Gọi GET /api/health                                                                                                                                                   |
| `./scripts/devops.sh backup`                          | **Uploads** → `data/backups/uploads_*.tar.gz` + **Postgres** → `data/backups/backup_*.sql` (pg_dump).                                                                 |
| `./scripts/devops.sh restore <path\|latest>`          | **Restore DB** từ `.sql` (đường dẫn hoặc `latest` = file `backup_*.sql` mới nhất).                                                                                     |
| `./scripts/devops.sh restore-uploads [path\|latest]`   | **Restore** thư mục `data/uploads` từ `uploads_*.tar.gz` (hoặc `latest` = bản nén uploads mới nhất). Chạy từ thư mục `base-project`.                                  |
| `./scripts/devops.sh logs`                            | Xem log (logs -f app để theo dõi app)                                                                                                                                 |
| `./scripts/devops.sh stop`                            | Dừng toàn bộ                                                                                                                                                          |

---

## Cấu trúc sau deploy

- **Compose**: `docker-compose.production.yml` (services: `postgres`, `app`).
- **Data**: volume Docker `pgdata_prod`; thư mục `data/state`, `data/backups` (DB `.sql` + uploads `.tar.gz`), `data/logs` (tạo tự động).
- **Uploads (ảnh 360°, file tài nguyên)**: bind mount **`data/uploads`** → `/app/uploads` trong container. File **giữ trên host** khi `build`/`up` lại; nên **sao lưu định kỳ** `data/uploads` cùng với DB backup.
- **Last-good-commit**: lưu tại `data/state/last-good-commit` để rollback.

### Nâng cấp từ bản cũ (upload từng nằm trong layer container)

Trước đây upload có thể nằm trong filesystem container (mất khi recreate). Sau khi pull bản có volume `data/uploads`, **một lần** có thể copy dữ liệu cũ ra host (khi container cũ vẫn còn):

```bash
docker cp base-app:/app/uploads/. ./data/uploads/
sudo chown -R "$USER:$USER" ./data/uploads
```

Sau đó `docker compose ... up -d` (image mới mount `./data/uploads`).

Chi tiết kiến trúc script: [devops-sh-summary-and-agent-guide.md](./devops-sh-summary-and-agent-guide.md).

---

## Dev tự triển khai (sau lần đầu)

Sau khi app đã lên production lần đầu, developer chỉ cần **push code lên GitHub** rồi triển khai bằng **một lệnh** (SSH + deploy) hoặc **một nút bấm** (GitHub Actions):

- **SSH thủ công (một script deploy)**: SSH vào VPS → `cd /path/to/base-project` → chạy `./scripts/deploy-now.sh`. Script kiểm tra branch (mặc định `main`), gọi `devops.sh vps deploy` (tự chạy `git pull`, build, up, migrate, seed, health check). **Mặc định dữ liệu được giữ** (chỉ cập nhật code + migration). Tuỳ chọn: `./scripts/deploy-now.sh --fresh` (xóa DB và deploy từ đầu; gõ `yes` khi được hỏi); `./scripts/deploy-now.sh --fe` hoặc `--frontend-only` (chỉ build + up + health, không đụng DB).
- **Button trigger**: GitHub → Actions → **Deploy to Production** → **Run workflow**

Xem chi tiết: [DEVELOPER_DEPLOY_GUIDE.md](./deployment/DEVELOPER_DEPLOY_GUIDE.md).
