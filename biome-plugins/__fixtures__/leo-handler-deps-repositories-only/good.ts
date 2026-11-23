declare class IGiftPacksRepository {}
declare class IClockRepository {}
declare class UsersInMemoryRepo {}
type BuyGiftPackCommandDeps = {
  giftPacksRepo: IGiftPacksRepository;
  clockRepo: IClockRepository;
  readonly usersRepo: UsersInMemoryRepo;
};
interface SeeGiftOfferQueryHandlerDeps {
  giftPacksRepo: IGiftPacksRepository;
}
type UnrelatedOptions = { logger: string };
export type { BuyGiftPackCommandDeps, SeeGiftOfferQueryHandlerDeps, UnrelatedOptions };
