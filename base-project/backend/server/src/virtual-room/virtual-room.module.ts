import { Module } from '@nestjs/common';
import { VirtualRoomController } from './virtual-room.controller';
import { VirtualRoomService } from './virtual-room.service';
import { PanoramaVariantsService } from './panorama-variants.service';

@Module({
  controllers: [VirtualRoomController],
  providers: [VirtualRoomService, PanoramaVariantsService],
})
export class VirtualRoomModule {}
