import { Wallet } from "ethers";

import { UserWalletService } from "./user-wallet.service";
import { DiscordIdMismatchException, InvalidSignatureException } from "./exceptions";

describe("UserWalletService.linkWallet discordId binding", () => {
  const signer = Wallet.createRandom();
  const userId = 42;
  const userDiscordId = "1234567890";

  const userWalletRepository = {
    findOne: jest.fn().mockResolvedValue(null),
    upsert: jest.fn().mockResolvedValue({ identifiers: [{ id: 1 }] }),
  };

  const userService = {
    getUserByAttributes: jest.fn().mockResolvedValue({ id: userId, discordId: userDiscordId }),
  };

  const service = new UserWalletService(userWalletRepository as any, userService as any);

  beforeEach(() => {
    jest.clearAllMocks();
    userWalletRepository.findOne.mockResolvedValue(null);
    userService.getUserByAttributes.mockResolvedValue({ id: userId, discordId: userDiscordId });
  });

  it("rejects an arbitrary personal_sign message used as discordId", async () => {
    const arbitraryMessage = "gm across";
    const signature = await signer.signMessage(arbitraryMessage);

    await expect(
      service.linkWallet({
        userId,
        walletAddress: signer.address,
        signature,
        discordId: arbitraryMessage,
      }),
    ).rejects.toBeInstanceOf(DiscordIdMismatchException);
    expect(userWalletRepository.upsert).not.toHaveBeenCalled();
  });

  it("rejects when body discordId does not match the authenticated user", async () => {
    const otherDiscordId = "9999999999";
    const signature = await signer.signMessage(otherDiscordId);

    await expect(
      service.linkWallet({
        userId,
        walletAddress: signer.address,
        signature,
        discordId: otherDiscordId,
      }),
    ).rejects.toBeInstanceOf(DiscordIdMismatchException);
  });

  it("links when signature covers the authenticated user's discordId", async () => {
    const signature = await signer.signMessage(userDiscordId);

    const result = (await service.linkWallet({
      userId,
      walletAddress: signer.address,
      signature,
      discordId: userDiscordId,
    })) as { walletAddress: string; discordId: string };

    expect(result.walletAddress).toBe(signer.address);
    expect(result.discordId).toBe(userDiscordId);
    expect(userWalletRepository.upsert).toHaveBeenCalled();
  });

  it("rejects a signature that does not recover to walletAddress", async () => {
    const other = Wallet.createRandom();
    const signature = await other.signMessage(userDiscordId);

    await expect(
      service.linkWallet({
        userId,
        walletAddress: signer.address,
        signature,
        discordId: userDiscordId,
      }),
    ).rejects.toBeInstanceOf(InvalidSignatureException);
  });
});
