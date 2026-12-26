import { Body, Controller, Get, Post, Query, Res } from "@nestjs/common";

import { Public } from "src/common/decorators/public.decorator";
import { CurrentUser } from "src/common/decorators/user.decorator";

import { TrasaSurveyService } from "./trasa-survey.service";

import type {
  CheckinTrasaBadgeResult,
  ClaimTrasaBadgeResult,
  PlatformPulse,
  SubmitTrasaSurveyResult,
  TrasaSurveySummary,
  UserTrasaBadge,
} from "./trasa-survey.service";
import type { Response } from "express";
import type { UUIDType } from "src/common";

@Controller("trasa-survey")
export class TrasaSurveyController {
  constructor(private readonly trasaSurveyService: TrasaSurveyService) {}

  @Public()
  @Get("platform-pulse")
  async getPlatformPulse(): Promise<{ data: PlatformPulse }> {
    const data = await this.trasaSurveyService.getPlatformPulse();
    return { data };
  }

  @Public()
  @Post("responses")
  async submitResponse(@Body() body: unknown): Promise<{ data: SubmitTrasaSurveyResult }> {
    const data = await this.trasaSurveyService.submitResponse(body);
    return { data };
  }

  @Post("claim-badge")
  async claimBadge(
    @CurrentUser("userId") userId: UUIDType,
    @Body() body: unknown,
  ): Promise<{ data: ClaimTrasaBadgeResult }> {
    const data = await this.trasaSurveyService.claimBadge(userId, body);
    return { data };
  }

  @Post("checkin-badge")
  async checkinBadge(
    @CurrentUser("userId") userId: UUIDType,
    @Body() body: unknown,
  ): Promise<{ data: CheckinTrasaBadgeResult }> {
    const data = await this.trasaSurveyService.checkinCityBadge(userId, body);
    return { data };
  }

  @Get("my-badges")
  async getMyBadges(
    @CurrentUser("userId") userId: UUIDType,
  ): Promise<{ data: { badges: UserTrasaBadge[] } }> {
    const badges = await this.trasaSurveyService.getUserBadges(userId);
    return { data: { badges } };
  }

  @Public()
  @Get("summary")
  async getSummary(@Query("city") city?: string): Promise<{ data: TrasaSurveySummary }> {
    const data = await this.trasaSurveyService.getSummary(city);
    return { data };
  }

  @Public()
  @Get("export")
  async exportResponses(
    @Query("format") format: string | undefined,
    @Query("city") city: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const normalizedFormat: "csv" | "json" = format?.toLowerCase() === "json" ? "json" : "csv";
    const file = await this.trasaSurveyService.exportResponses(normalizedFormat, city);

    res.setHeader("Content-Type", file.contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${file.filename}"`);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.status(200).send(file.body);
  }
}
