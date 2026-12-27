import { Module } from "@nestjs/common";

import { FileModule } from "src/file/files.module";

import { SocialController } from "./social.controller";
import { SocialService } from "./social.service";

@Module({
  imports: [FileModule],
  controllers: [SocialController],
  providers: [SocialService],
  exports: [SocialService],
})
export class SocialModule {}
