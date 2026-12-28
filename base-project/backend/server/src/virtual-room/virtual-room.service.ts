import { Injectable, NotFoundException } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs/promises';
import { PrismaService } from '../prisma/prisma.service';
import { PanoramaVariantsService } from './panorama-variants.service';
import type { ResourceType } from '../../generated/prisma';
import type { CreateVirtualRoomDto } from './dto/create-virtual-room.dto';
import type { UpdateVirtualRoomDto } from './dto/update-virtual-room.dto';
import type { CreateSceneDto } from './dto/create-scene.dto';
import type { UpdateSceneDto } from './dto/update-scene.dto';
import type { CreateHotspotDto } from './dto/create-hotspot.dto';
import type { UpdateHotspotDto } from './dto/update-hotspot.dto';
import type { CreateResourceDto } from './dto/create-resource.dto';
import type { UpdateResourceDto } from './dto/update-resource.dto';

@Injectable()
export class VirtualRoomService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly panoramaVariants: PanoramaVariantsService,
  ) {}

  async findAll() {
    const items = await this.prisma.virtualRoom.findMany({
      where: { isPublished: true },
      orderBy: [{ isMain: 'desc' }, { updatedAt: 'desc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        isPublished: true,
        isMain: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return { items };
  }

  /** Admin: tất cả phòng + scene đầu tiên (để dropdown "Scene đích" = chọn phòng). */
  async findAllForAdmin() {
    const items = await this.prisma.virtualRoom.findMany({
      orderBy: [{ isMain: 'desc' }, { updatedAt: 'desc' }],
      include: {
        scenes: {
          orderBy: { sortOrder: 'asc' },
          take: 1,
          select: { id: true, name: true },
        },
      },
    });
    return {
      items: items.map((room) => ({
        id: room.id,
        name: room.name,
        slug: room.slug,
        description: room.description,
        isPublished: room.isPublished,
        isMain: room.isMain,
        createdAt: room.createdAt,
        updatedAt: room.updatedAt,
        firstScene: room.scenes[0] ?? null,
      })),
    };
  }

  async findOne(id: string) {
    const room = await this.prisma.virtualRoom.findUnique({
      where: { id },
      include: {
        scenes: {
          orderBy: { sortOrder: 'asc' },
          include: {
            hotspots: {
              include: {
                resource: true,
                targetScene: { select: { id: true, name: true, imageUrl: true, sortOrder: true, virtualRoomId: true } },
              },
            },
          },
        },
      },
    });
    if (!room) throw new NotFoundException('Virtual room not found');
    // Expand GRID resources: load full items for gridItems
    const scenes = room.scenes.map((scene) => ({
      ...scene,
      hotspots: scene.hotspots.map((h) => {
        const res = h.resource as { type?: string; metadata?: { items?: Array<{ resourceId: string }> } } | null;
        if (!res || res.type !== 'GRID' || !res.metadata?.items?.length) return h;
        const ids = res.metadata.items.map((it) => it.resourceId).filter(Boolean);
        return { ...h, resource: { ...res, _gridItemIds: ids } };
      }),
    }));
    const gridIds = new Set<string>();
    for (const s of scenes) {
      for (const h of s.hotspots) {
        const rid = (h.resource as { _gridItemIds?: string[] })?._gridItemIds;
        if (Array.isArray(rid)) rid.forEach((id) => gridIds.add(id));
      }
    }
    const gridResources = gridIds.size
      ? await this.prisma.resource.findMany({ where: { id: { in: Array.from(gridIds) } } })
      : [];
    const gridMap = new Map(gridResources.map((r) => [r.id, r]));
    const scenesWithGrid = scenes.map((scene) => ({
      ...scene,
      hotspots: scene.hotspots.map((h) => {
        const res = h.resource as { type?: string; metadata?: { items?: Array<{ resourceId: string; title?: string }> }; _gridItemIds?: string[] } | null;
        if (!res || res.type !== 'GRID' || !res.metadata?.items?.length) return h;
        const gridItems = res.metadata.items
          .map((it) => {
            const r = gridMap.get(it.resourceId);
            return r ? { ...r, title: it.title ?? r.title } : null;
          })
          .filter(Boolean);
        const { _gridItemIds, ...rest } = res;
        return { ...h, resource: { ...rest, gridItems } };
      }),
    }));
    // Kèm bản ảnh tối ưu của từng scene và scene đích (để frontend tải trước điểm kế tiếp)
    const imageUrls = new Set<string>();
    for (const s of scenesWithGrid) {
      imageUrls.add(s.imageUrl);
      for (const h of s.hotspots) if (h.targetScene) imageUrls.add(h.targetScene.imageUrl);
    }
    const variants = new Map(
      await Promise.all(
        Array.from(imageUrls, async (url) => [url, await this.panoramaVariants.getVariants(url)] as const),
      ),
    );
    return {
      ...room,
      scenes: scenesWithGrid.map((s) => ({
        ...s,
        imageVariants: variants.get(s.imageUrl) ?? [],
        hotspots: s.hotspots.map((h) =>
          h.targetScene
            ? { ...h, targetScene: { ...h.targetScene, imageVariants: variants.get(h.targetScene.imageUrl) ?? [] } }
            : h,
        ),
      })),
    };
  }

  async createRoom(dto: CreateVirtualRoomDto) {
    return this.prisma.virtualRoom.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description ?? null,
        isPublished: dto.isPublished ?? true,
      },
    });
  }

  async updateRoom(id: string, dto: UpdateVirtualRoomDto) {
    await this.findOne(id);
    if (dto.isMain === true) {
      await this.prisma.$transaction([
        this.prisma.virtualRoom.updateMany({
          where: { isMain: true },
          data: { isMain: false, updatedAt: new Date() },
        }),
        this.prisma.virtualRoom.update({
          where: { id },
          data: { isMain: true, updatedAt: new Date(), ...(dto.name !== undefined && { name: dto.name }), ...(dto.slug !== undefined && { slug: dto.slug }), ...(dto.description !== undefined && { description: dto.description }), ...(dto.isPublished !== undefined && { isPublished: dto.isPublished }) },
        }),
      ]);
      return this.prisma.virtualRoom.findUniqueOrThrow({ where: { id } });
    }
    return this.prisma.virtualRoom.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.slug !== undefined && { slug: dto.slug }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.isPublished !== undefined && { isPublished: dto.isPublished }),
        updatedAt: new Date(),
      },
    });
  }

  async removeRoom(id: string) {
    await this.findOne(id);
    await this.prisma.virtualRoom.delete({ where: { id } });
    return { message: 'Deleted' };
  }

  async createScene(dto: CreateSceneDto) {
    void this.panoramaVariants.enqueue(dto.imageUrl);
    return this.prisma.scene.create({
      data: {
        virtualRoomId: dto.virtualRoomId,
        name: dto.name,
        imageUrl: dto.imageUrl,
        sortOrder: dto.sortOrder ?? 0,
        initialYaw: dto.initialYaw ?? 0,
        initialPitch: dto.initialPitch ?? 0,
        initialFov: dto.initialFov ?? 60,
      },
    });
  }

  async updateScene(id: string, dto: UpdateSceneDto) {
    const scene = await this.prisma.scene.findUnique({ where: { id } });
    if (!scene) throw new NotFoundException('Scene not found');
    if (dto.imageUrl !== undefined) void this.panoramaVariants.enqueue(dto.imageUrl);
    return this.prisma.scene.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.imageUrl !== undefined && { imageUrl: dto.imageUrl }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
        ...(dto.initialYaw !== undefined && { initialYaw: dto.initialYaw }),
        ...(dto.initialPitch !== undefined && { initialPitch: dto.initialPitch }),
        ...(dto.initialFov !== undefined && { initialFov: dto.initialFov }),
        updatedAt: new Date(),
      },
    });
  }

  async removeScene(id: string) {
    const scene = await this.prisma.scene.findUnique({ where: { id } });
    if (!scene) throw new NotFoundException('Scene not found');
    await this.prisma.scene.delete({ where: { id } });
    return { message: 'Deleted' };
  }

  async createHotspot(dto: CreateHotspotDto) {
    return this.prisma.hotspot.create({
      data: {
        sceneId: dto.sceneId,
        yaw: dto.yaw,
        pitch: dto.pitch,
        xPercent: dto.xPercent ?? null,
        yPercent: dto.yPercent ?? null,
        label: dto.label ?? null,
        actionType: dto.actionType ?? 'SCENE',
        arrowDirection: dto.arrowDirection ?? null,
        resourceId: dto.resourceId ?? null,
        targetSceneId: dto.targetSceneId ?? null,
      },
      include: { resource: true, targetScene: { select: { id: true, name: true, virtualRoomId: true } } },
    });
  }

  async updateHotspot(id: string, dto: UpdateHotspotDto) {
    const hotspot = await this.prisma.hotspot.findUnique({ where: { id } });
    if (!hotspot) throw new NotFoundException('Hotspot not found');
    return this.prisma.hotspot.update({
      where: { id },
      data: {
        ...(dto.yaw !== undefined && { yaw: dto.yaw }),
        ...(dto.pitch !== undefined && { pitch: dto.pitch }),
        ...(dto.xPercent !== undefined && { xPercent: dto.xPercent }),
        ...(dto.yPercent !== undefined && { yPercent: dto.yPercent }),
        ...(dto.label !== undefined && { label: dto.label }),
        ...(dto.actionType !== undefined && { actionType: dto.actionType }),
        ...(dto.arrowDirection !== undefined && { arrowDirection: dto.arrowDirection }),
        ...(dto.resourceId !== undefined && {
          resourceId: dto.resourceId === null ? null : dto.resourceId,
        }),
        ...(dto.targetSceneId !== undefined && {
          targetSceneId: dto.targetSceneId === null ? null : dto.targetSceneId,
        }),
        updatedAt: new Date(),
      },
      include: { resource: true, targetScene: { select: { id: true, name: true, virtualRoomId: true } } },
    });
  }

  async removeHotspot(id: string) {
    const hotspot = await this.prisma.hotspot.findUnique({ where: { id } });
    if (!hotspot) throw new NotFoundException('Hotspot not found');
    await this.prisma.hotspot.delete({ where: { id } });
    return { message: 'Deleted' };
  }

  /** Admin: list resources with pagination (for hotspot resource dropdown). */
  async findAllResources(page = 1, limit = 10) {
    const skip = Math.max(0, (Number(page) - 1) * Math.max(1, Math.min(100, Number(limit))));
    const take = Math.max(1, Math.min(100, Number(limit)));
    const [items, total] = await Promise.all([
      this.prisma.resource.findMany({
        orderBy: { updatedAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.resource.count(),
    ]);
    return { items, total };
  }

  async createResource(dto: CreateResourceDto) {
    return this.prisma.resource.create({
      data: {
        type: dto.type as ResourceType,
        url: dto.type === 'GRID' ? (dto.url ?? '') : (dto.url ?? ''),
        title: dto.title ?? null,
        description: dto.description ?? null,
        metadata: dto.metadata ?? null,
      },
    });
  }

  async updateResource(id: string, dto: UpdateResourceDto) {
    const resource = await this.prisma.resource.findUnique({ where: { id } });
    if (!resource) throw new NotFoundException('Resource not found');
    return this.prisma.resource.update({
      where: { id },
      data: {
        ...(dto.type !== undefined && { type: dto.type as ResourceType }),
        ...(dto.url !== undefined && { url: dto.url }),
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.metadata !== undefined && { metadata: dto.metadata as object }),
        updatedAt: new Date(),
      },
    });
  }

  async removeResource(id: string) {
    const resource = await this.prisma.resource.findUnique({ where: { id } });
    if (!resource) throw new NotFoundException('Resource not found');
    const url = resource.url?.trim() || '';
    if (url.startsWith('/uploads/')) {
      const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
      const basename = path.basename(url);
      const baseNameNoExt = path.parse(basename).name;
      const ext = path.extname(basename).toLowerCase();
      try {
        const mainPath = path.join(uploadDir, basename);
        await fs.unlink(mainPath);
      } catch {
        // file may already be missing
      }
      if (ext === '.webp') {
        try {
          const previewPath = path.join(uploadDir, `${baseNameNoExt}-preview.webp`);
          await fs.unlink(previewPath);
        } catch {
          // optional preview
        }
      }
    }
    await this.prisma.resource.delete({ where: { id } });
    return { message: 'Deleted' };
  }

  /** Liệt kê file trong thư mục upload (chỉ file phẳng, không đệ quy). Dùng cho trang admin. */
  async listUploadFilesForAdmin(): Promise<{
    items: Array<{
      name: string;
      urlPath: string;
      size: number;
      mtimeMs: number;
      isPreview: boolean;
    }>;
  }> {
    const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
    } catch {
      /* ignore */
    }
    const resolvedDir = path.resolve(uploadDir);
    const entries = await fs
      .readdir(resolvedDir, { withFileTypes: true })
      .catch(() => null as null);
    if (!entries) {
      return { items: [] };
    }
    const items: Array<{
      name: string;
      urlPath: string;
      size: number;
      mtimeMs: number;
      isPreview: boolean;
    }> = [];
    for (const ent of entries) {
      if (!ent.isFile()) continue;
      const name = ent.name;
      if (name.includes('/') || name.includes('\\')) continue;
      const full = path.join(resolvedDir, name);
      const rel = path.relative(resolvedDir, path.resolve(full));
      if (rel.startsWith('..') || path.isAbsolute(rel)) continue;
      let st: Awaited<ReturnType<typeof fs.stat>>;
      try {
        st = await fs.stat(full);
      } catch {
        continue;
      }
      if (!st.isFile()) continue;
      items.push({
        name,
        urlPath: `/uploads/${name}`,
        size: st.size,
        mtimeMs: st.mtimeMs,
        isPreview: /-preview\.webp$/i.test(name),
      });
    }
    items.sort((a, b) => b.mtimeMs - a.mtimeMs);
    return { items };
  }
}
