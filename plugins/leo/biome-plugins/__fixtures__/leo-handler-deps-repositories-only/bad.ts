declare class Logger {}
declare class ClockNeighbour {}
declare class AuthModule {}
type BuyGiftPackCommandDeps = {
  giftPacksRepo: IGiftPacksRepository;
  clock: ClockNeighbour;
  logger: Logger;
};
interface SeeGiftOfferQueryHandlerDeps {
  auth: Pick<AuthModule, "getLastLoginAt">;
}
declare class IGiftPacksRepository {}
export type { BuyGiftPackCommandDeps, SeeGiftOfferQueryHandlerDeps };
