import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../../../auth/entry-points/http/jwt.guard";
import { Role, Roles, RolesGuard } from "../../../auth/entry-points/http/roles";
import { DepositService } from "../../service";
import { GetEtlReferralDepositsQuery } from "./dto";

@Controller()
export class EtlController {
  constructor(private depositService: DepositService) {}

  @Get("etl/referral-deposits")
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiTags("etl")
  @ApiBearerAuth()
  getEtlReferralDeposits(@Query() query: GetEtlReferralDepositsQuery) {
    return this.depositService.getEtlReferralDeposits(query.date);
  }
}
