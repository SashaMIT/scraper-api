import { GUARDS_METADATA } from "@nestjs/common/constants";

import { JwtAuthGuard } from "../../../auth/entry-points/http/jwt.guard";
import { Role, ROLES_KEY, RolesGuard } from "../../../auth/entry-points/http/roles";
import { AirdropController } from "./controller";

describe("AirdropController.getEtlMerkleDistributorRecipients auth", () => {
  it("requires Admin JWT (parity with users/etl/discord-wallets)", () => {
    const guards = Reflect.getMetadata(
      GUARDS_METADATA,
      AirdropController.prototype.getEtlMerkleDistributorRecipients,
    );
    const roles = Reflect.getMetadata(
      ROLES_KEY,
      AirdropController.prototype.getEtlMerkleDistributorRecipients,
    );

    expect(guards).toEqual(expect.arrayContaining([JwtAuthGuard, RolesGuard]));
    expect(roles).toEqual(expect.arrayContaining([Role.Admin]));
  });
});
