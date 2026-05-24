import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(params?: { skip?: number; take?: number }) {
    const skip = params?.skip ?? 0;
    const take = params?.take ?? 20;
    const [items, total] = await Promise.all([
      this.prisma.post.findMany({
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { id: true, email: true, displayName: true } } },
      }),
      this.prisma.post.count(),
    ]);
    return { items, pagination: { total, skip, take } };
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: { author: { select: { id: true, email: true, displayName: true } } },
    });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async create(authorId: string, data: { title: string; content?: string }) {
    return this.prisma.post.create({
      data: { title: data.title, content: data.content ?? null, authorId },
      include: { author: { select: { id: true, email: true, displayName: true } } },
    });
  }

  async update(id: string, data: { title?: string; content?: string }) {
    await this.findOne(id);
    return this.prisma.post.update({
      where: { id },
      data: { title: data.title, content: data.content, updatedAt: new Date() },
      include: { author: { select: { id: true, email: true, displayName: true } } },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.post.delete({ where: { id } });
    return { message: 'Deleted' };
  }
}
