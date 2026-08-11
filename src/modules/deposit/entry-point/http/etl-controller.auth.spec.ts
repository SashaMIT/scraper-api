import { GUARDS_METADATA } from "@nestjs/common/constants";

import { JwtAuthGuard } from "../../../auth/entry-points/http/jwt.guard";
import { Role, ROLES_KEY, RolesGuard } from "../../../auth/entry-points/http/roles";
import { EtlController } from "./etl-controller";

describe("EtlController.getEtlReferralDeposits auth", () => {
  it("requires Admin JWT (parity with users/etl/discord-wallets)", () => {
    const guards = Reflect.getMetadata(
      GUARDS_METADATA,
      EtlController.prototype.getEtlReferralDeposits,
    );
    const roles = Reflect.getMetadata(ROLES_KEY, EtlController.prototype.getEtlReferralDeposits);

    expect(guards).toEqual(expect.arrayContaining([JwtAuthGuard, RolesGuard]));
    expect(roles).toEqual(expect.arrayContaining([Role.Admin]));
  });
});
