import { Module } from "@nestjs/common";

import { TrasaSurveyController } from "./trasa-survey.controller";
import { TrasaSurveyService } from "./trasa-survey.service";

@Module({
  controllers: [TrasaSurveyController],
  providers: [TrasaSurveyService],
  exports: [TrasaSurveyService],
})
export class TrasaSurveyModule {}
