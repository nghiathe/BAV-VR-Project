import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs/promises';
import sharp from 'sharp';
import { PrismaService } from '../prisma/prisma.service';

/** Bản ảnh 360° tối ưu để hiển thị, sắp xếp từ nhỏ đến lớn. */
export interface PanoramaVariant {
  width: number;
  url: string;
}

/**
 * Ảnh gốc 360° nặng 7-26 MB nên không dùng trực tiếp để hiển thị.
 * Từ mỗi ảnh gốc tạo thêm bản WebP: 4K (~0,5-1 MB, hiện nhanh) và 8K (~1,5-3 MB, nét khi phóng to).
 * 8192 cũng là giới hạn kích thước texture WebGL của đa số thiết bị.
 */
const TIERS = [
  { width: 4096, quality: 82 },
  { width: 8192, quality: 86 },
];
/** Thư mục con của uploads; file gốc không bị thay đổi. */
const VARIANT_DIR = 'pano';

@Injectable()
export class PanoramaVariantsService implements OnApplicationBootstrap {
  private readonly logger = new Logger(PanoramaVariantsService.name);
  /** Hàng đợi tuần tự: mỗi lần chỉ xử lý một ảnh để không chiếm hết CPU/RAM của server. */
  private queue: Promise<void> = Promise.resolve();

  constructor(private readonly prisma: PrismaService) {}

  /** Khi khởi động: tạo bù (chạy nền) cho những ảnh cũ chưa có bản tối ưu. */
  onApplicationBootstrap() {
    void this.backfill();
  }

  /** Đưa ảnh vào hàng đợi tạo bản tối ưu. Không chặn request, lỗi chỉ ghi log. */
  enqueue(imageUrl: string): Promise<void> {
    this.queue = this.queue.then(() =>
      this.generate(imageUrl).catch((e) =>
        this.logger.warn(`Không tạo được bản tối ưu cho ${imageUrl}: ${e?.message ?? e}`),
      ),
    );
    return this.queue;
  }

  /** Các bản tối ưu đã có trên đĩa. Mảng rỗng = frontend dùng ảnh gốc. */
  async getVariants(imageUrl: string): Promise<PanoramaVariant[]> {
    const name = this.localName(imageUrl);
    if (!name) return [];
    const found = await Promise.all(
      TIERS.map(async ({ width }) => {
        const file = this.variantName(name, width);
        return (await this.exists(path.join(this.uploadDir(), VARIANT_DIR, file)))
          ? { width, url: `/uploads/${VARIANT_DIR}/${file}` }
          : null;
      }),
    );
    return found.filter((v): v is PanoramaVariant => v !== null);
  }

  private async backfill() {
    try {
      const scenes = await this.prisma.scene.findMany({
        select: { imageUrl: true },
        distinct: ['imageUrl'],
      });
      for (const scene of scenes) await this.enqueue(scene.imageUrl);
      this.logger.log(`Đã kiểm tra bản tối ưu của ${scenes.length} ảnh 360°`);
    } catch (e) {
      this.logger.warn(`Không tạo bù được ảnh 360°: ${(e as Error)?.message ?? e}`);
    }
  }

  private async generate(imageUrl: string) {
    const name = this.localName(imageUrl);
    if (!name) return;
    const source = path.join(this.uploadDir(), name);
    if (!(await this.exists(source))) return;

    const outDir = path.join(this.uploadDir(), VARIANT_DIR);
    await fs.mkdir(outDir, { recursive: true });
    const { width: sourceWidth = 0 } = await sharp(source).metadata();

    for (const [i, tier] of TIERS.entries()) {
      // Ảnh gốc không lớn hơn mức trước đó thì mức này không nét thêm
      if (i > 0 && sourceWidth <= TIERS[i - 1].width) break;
      const target = path.join(outDir, this.variantName(name, tier.width));
      if (await this.exists(target)) continue;
      const started = Date.now();
      const tmp = `${target}.tmp`;
      const info = await sharp(source)
        .rotate()
        .resize({ width: tier.width, withoutEnlargement: true })
        .webp({ quality: tier.quality })
        .toFile(tmp);
      // Đổi tên sau khi ghi xong để không bao giờ trả về file dở dang
      await fs.rename(tmp, target);
      this.logger.log(
        `${name} -> ${info.width}px, ${(info.size / 1e6).toFixed(2)} MB (${Date.now() - started} ms)`,
      );
    }
  }

  private uploadDir() {
    return process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
  }

  /** Tên file nếu là ảnh nằm trực tiếp trong /uploads; URL ngoài trả về null. */
  private localName(imageUrl?: string | null): string | null {
    const match = /^\/uploads\/([^/\\]+)$/.exec(imageUrl?.trim() ?? '');
    return match && match[1] !== '..' ? match[1] : null;
  }

  private variantName(name: string, width: number) {
    return `${path.parse(name).name}-${width}.webp`;
  }

  private exists(file: string) {
    return fs.access(file).then(
      () => true,
      () => false,
    );
  }
}
