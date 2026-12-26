import { Module } from "@nestjs/common";

import { CourseCompanionController } from "./course-companion.controller";
import { CourseCompanionService } from "./course-companion.service";

@Module({
  controllers: [CourseCompanionController],
  providers: [CourseCompanionService],
  exports: [CourseCompanionService],
})
export class CourseCompanionModule {}
