import { Body, Controller, Delete, Get, Param, Post, Put, Query, Request, UseGuards } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Public } from '../auth/public.decorator';
import { PostsService } from './posts.service';
import { IsOptional, IsString, MinLength } from 'class-validator';

class CreatePostDto {
  @IsString()
  @MinLength(1)
  title: string;
  @IsOptional()
  @IsString()
  content?: string;
}

class UpdatePostDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;
  @IsOptional()
  @IsString()
  content?: string;
}

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'List posts' })
  @ApiResponse({ status: 200 })
  async list(@Query('skip') skip?: string, @Query('take') take?: string) {
    return this.postsService.findAll({
      skip: skip ? parseInt(skip, 10) : undefined,
      take: take ? parseInt(take, 10) : undefined,
    });
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get post by id' })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 404 })
  async get(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create post' })
  @ApiBody({ type: CreatePostDto })
  @ApiResponse({ status: 201 })
  async create(@Request() req: { user: { id: string } }, @Body() body: CreatePostDto) {
    return this.postsService.create(req.user.id, { title: body.title, content: body.content });
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update post' })
  @ApiBody({ type: UpdatePostDto })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 404 })
  async update(@Param('id') id: string, @Body() body: UpdatePostDto) {
    return this.postsService.update(id, { title: body.title, content: body.content });
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Delete post' })
  @ApiResponse({ status: 200 })
  @ApiResponse({ status: 404 })
  async delete(@Param('id') id: string) {
    return this.postsService.remove(id);
  }
}
