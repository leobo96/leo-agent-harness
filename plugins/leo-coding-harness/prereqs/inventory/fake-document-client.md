## fake-document-client
- **required-by**: testing, "Repository tests hand the repo a fake client instead of `vi.mock`ing the cloud SDK".
- **why**: a real `DynamoDBDocument` whose unlisted calls throw, so a repo test fakes only what it reaches.
- **detection**: `$G 'fakeDocumentClient' --include='*.ts' .` (applies only when `@aws-sdk/lib-dynamodb` is a dependency: `grep -l lib-dynamodb package.json`).
- **kind** test-double · **mode** AUTO (skip if no DynamoDB)
- **template**: `templates/fake-document-client/fake-document-client.ts` (+ `fake-document-client.test.ts`)
- **Adapt**: none. Other stores: write the equivalent (`fakePgPool`) from the same idea.
- **Where to place**: default `src/shared/testing/`; the repo's existing test-fixtures folder (`__fixtures__`, `test-utils`).
- **How to implement**: 1. Copy. 2. Import it in each `*.dynamoRepo.test.ts`.
- **Usage**:
```ts
const client = fakeDocumentClient({ query: async () => ({ Items: [row] }) });
const repo = new OrdersDynamoRepo({ db: new Db(client) });
expect(await repo.list("user-1")).toEqual([order]);
```
- **Verify**: `tsc --noEmit && vitest run fake-document-client`
- **Verification status**: tested (vitest 5.0.5, real `@aws-sdk/lib-dynamodb` client: a listed method reaches the fake with its args, unlisted calls reject, an empty list rejects every call) and type-checked (strict).
