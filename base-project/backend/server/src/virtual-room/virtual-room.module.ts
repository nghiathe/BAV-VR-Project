import { Module } from '@nestjs/common';
import { VirtualRoomController } from './virtual-room.controller';
import { VirtualRoomService } from './virtual-room.service';

@Module({
  controllers: [VirtualRoomController],
  providers: [VirtualRoomService],
})
export class VirtualRoomModule {}
