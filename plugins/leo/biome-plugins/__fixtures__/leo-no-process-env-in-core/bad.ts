export function stageOf() {
  return process.env.SST_STAGE ?? "dev";
}
