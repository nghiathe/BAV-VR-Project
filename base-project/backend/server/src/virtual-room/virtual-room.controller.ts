import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { Public } from "../auth/public.decorator";
import { VirtualRoomService } from "./virtual-room.service";
import * as path from "path";
import * as fs from "fs/promises";
import { randomUUID } from "crypto";
import sharp from "sharp";
import { CreateVirtualRoomDto } from "./dto/create-virtual-room.dto";
import { UpdateVirtualRoomDto } from "./dto/update-virtual-room.dto";
import { CreateSceneDto } from "./dto/create-scene.dto";
import { UpdateSceneDto } from "./dto/update-scene.dto";
import { CreateHotspotBodyDto } from "./dto/create-hotspot-body.dto";
import { UpdateHotspotDto } from "./dto/update-hotspot.dto";
import { CreateResourceDto } from "./dto/create-resource.dto";
import { UpdateResourceDto } from "./dto/update-resource.dto";

const AdminGuards = () => UseGuards(JwtAuthGuard, RolesGuard);
const AdminRoles = () => Roles("ADMIN");

@ApiTags("Virtual Rooms")
@Controller("virtual-rooms")
export class VirtualRoomController {
  constructor(private readonly virtualRoomService: VirtualRoomService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: "List virtual rooms (published only)" })
  @ApiResponse({ status: 200 })
  async list() {
    return this.virtualRoomService.findAll();
  }

  @Get("admin/list")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] List all rooms with first scene (for hotspot target dropdown)" })
  @ApiResponse({ status: 200 })
  async listForAdmin() {
    return this.virtualRoomService.findAllForAdmin();
  }

  @Get("admin/upload-files")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] List files in upload directory (read-only)" })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 403 })
  async listUploadFiles() {
    return this.virtualRoomService.listUploadFilesForAdmin();
  }

  @Post()
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Create virtual room" })
  @ApiBody({ type: CreateVirtualRoomDto })
  @ApiResponse({ status: 201 })
  @ApiResponse({ status: 403 })
  async createRoom(@Body() body: CreateVirtualRoomDto) {
    return this.virtualRoomService.createRoom(body);
  }

  @Post("scenes")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Create scene" })
  @ApiBody({ type: CreateSceneDto })
  @ApiResponse({ status: 201 })
  @ApiResponse({ status: 403 })
  async createScene(@Body() body: CreateSceneDto) {
    return this.virtualRoomService.createScene(body);
  }

  @Put("scenes/:sceneId")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Update scene" })
  @ApiBody({ type: UpdateSceneDto })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  async updateScene(
    @Param("sceneId") sceneId: string,
    @Body() body: UpdateSceneDto,
  ) {
    return this.virtualRoomService.updateScene(sceneId, body);
  }

  @Delete("scenes/:sceneId")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Delete scene" })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  async deleteScene(@Param("sceneId") sceneId: string) {
    return this.virtualRoomService.removeScene(sceneId);
  }

  @Post("scenes/:sceneId/hotspots")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Create hotspot" })
  @ApiBody({ type: CreateHotspotBodyDto })
  @ApiResponse({ status: 201 })
  @ApiResponse({ status: 403 })
  async createHotspot(
    @Param("sceneId") sceneId: string,
    @Body() body: CreateHotspotBodyDto,
  ) {
    return this.virtualRoomService.createHotspot({
      ...body,
      sceneId,
    });
  }

  @Put("scenes/:sceneId/hotspots/:hotspotId")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Update hotspot" })
  @ApiBody({ type: UpdateHotspotDto })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  async updateHotspot(
    @Param("hotspotId") hotspotId: string,
    @Body() body: UpdateHotspotDto,
  ) {
    return this.virtualRoomService.updateHotspot(hotspotId, body);
  }

  @Delete("scenes/:sceneId/hotspots/:hotspotId")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Delete hotspot" })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  async deleteHotspot(@Param("hotspotId") hotspotId: string) {
    return this.virtualRoomService.removeHotspot(hotspotId);
  }

  @Get("admin/resources")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] List resources with pagination (for hotspot dropdown)" })
  @ApiResponse({ status: 200, description: "Returns { items: Resource[], total: number }" })
  async listResources(
    @Query("page") page?: string,
    @Query("limit") limit?: string,
  ) {
    return this.virtualRoomService.findAllResources(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
    );
  }

  @Post("resources")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Create resource" })
  @ApiBody({ type: CreateResourceDto })
  @ApiResponse({ status: 201 })
  @ApiResponse({ status: 403 })
  async createResource(@Body() body: CreateResourceDto) {
    return this.virtualRoomService.createResource(body);
  }

  @Post("upload")
  @AdminGuards()
  @AdminRoles()
  @UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: 50 * 1024 * 1024 }, // 50MB (panorama 360°)
    }),
  )
  @ApiOperation({
    summary: "[Admin] Upload file (image/video) for scene or resource",
  })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: { file: { type: "string", format: "binary" } },
    },
  })
  @ApiResponse({ status: 201, description: 'Returns { path: "/uploads/..." }' })
  @ApiResponse({ status: 400 })
  @ApiResponse({ status: 403 })
  async uploadFile(
    @UploadedFile()
    file: { buffer: Buffer; mimetype: string; originalname?: string } | undefined,
  ): Promise<{ path: string }> {
    if (!file?.buffer) {
      throw new BadRequestException("No file uploaded");
    }
    const allowedMimes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "video/mp4",
      "video/webm",
    ];
    if (allowedMimes.length && !allowedMimes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed: images (jpeg, png, gif, webp), video (mp4, webm). Got: ${file.mimetype}`,
      );
    }

    const isImage =
      file.mimetype === "image/jpeg" ||
      file.mimetype === "image/png" ||
      file.mimetype === "image/gif" ||
      file.mimetype === "image/webp";

    const ext =
      path.extname(file.originalname || "") ||
      (file.mimetype?.startsWith("video/") ? ".mp4" : ".jpg");
    const filename = `${randomUUID()}${ext}`;
    const uploadDir =
      process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    const filepath = path.join(uploadDir, filename);

    if (isImage) {
      const maxDimension = 8192;
      const previewMaxDimension = 1024;
      const webpQuality = 88;
      const webpPreviewQuality = 75;
      const baseName = path.parse(filename).name;
      try {
        const mainBuffer = await sharp(file.buffer)
          .rotate()
          .resize(maxDimension, maxDimension, {
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: webpQuality })
          .toBuffer();
        const previewBuffer = await sharp(file.buffer)
          .rotate()
          .resize(previewMaxDimension, previewMaxDimension, {
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: webpPreviewQuality })
          .toBuffer();
        const mainPath = path.join(uploadDir, `${baseName}.webp`);
        const previewPath = path.join(uploadDir, `${baseName}-preview.webp`);
        await fs.writeFile(mainPath, mainBuffer);
        await fs.writeFile(previewPath, previewBuffer);
        return { path: `/uploads/${baseName}.webp` };
      } catch {
        // Sharp lỗi: giữ file gốc (jpg/png/…) — path phải khớp filename, không được rơi xuống return .webp
        await fs.writeFile(filepath, file.buffer);
        return { path: `/uploads/${filename}` };
      }
    } else {
      await fs.writeFile(filepath, file.buffer);
    }

    return { path: `/uploads/${filename}` };
  }

  @Put("resources/:resourceId")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Update resource" })
  @ApiBody({ type: UpdateResourceDto })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  async updateResource(
    @Param("resourceId") resourceId: string,
    @Body() body: UpdateResourceDto,
  ) {
    return this.virtualRoomService.updateResource(resourceId, body);
  }

  @Delete("resources/:resourceId")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Delete resource" })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  async deleteResource(@Param("resourceId") resourceId: string) {
    return this.virtualRoomService.removeResource(resourceId);
  }

  @Get(":id")
  @Public()
  @ApiOperation({ summary: "Get virtual room by id with scenes and hotspots" })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 404 })
  async get(@Param("id") id: string) {
    return this.virtualRoomService.findOne(id);
  }

  @Put(":id")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Update virtual room" })
  @ApiBody({ type: UpdateVirtualRoomDto })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  async updateRoom(
    @Param("id") id: string,
    @Body() body: UpdateVirtualRoomDto,
  ) {
    return this.virtualRoomService.updateRoom(id, body);
  }

  @Delete(":id")
  @AdminGuards()
  @AdminRoles()
  @ApiOperation({ summary: "[Admin] Delete virtual room" })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 403 })
  @ApiResponse({ status: 404 })
  async deleteRoom(@Param("id") id: string) {
    return this.virtualRoomService.removeRoom(id);
  }
}
