import { Module } from "@nestjs/common";

import { PlatformRolesController } from "./platform-roles.controller";
import { PlatformRolesService } from "./platform-roles.service";

@Module({
  controllers: [PlatformRolesController],
  providers: [PlatformRolesService],
  exports: [PlatformRolesService],
})
export class PlatformRolesModule {}
