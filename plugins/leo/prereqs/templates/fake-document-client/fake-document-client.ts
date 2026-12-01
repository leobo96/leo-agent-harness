// Serves testing: repository tests hand the repo a fake client instead of vi.mock-ing the cloud SDK.
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocument } from "@aws-sdk/lib-dynamodb";

type DocumentMethod =
  | "batchWrite"
  | "delete"
  | "get"
  | "put"
  | "query"
  | "scan"
  | "transactWrite"
  | "update";

/** A real DynamoDBDocument whose listed methods are the test's fakes; any other call fails instead of reaching AWS. */
export function fakeDocumentClient(
  methods: Partial<Record<DocumentMethod, (...args: never[]) => unknown>>,
): DynamoDBDocument {
  const client = DynamoDBDocument.from(new DynamoDBClient({}));
  return Object.assign(
    client,
    {
      send: async () => {
        throw new Error(
          "Unexpected DynamoDB call: fake it in fakeDocumentClient",
        );
      },
    },
    methods,
  );
}
