import { QueryCommand } from "@aws-sdk/lib-dynamodb";
declare const client: { send(c: unknown): void };
client.send(new QueryCommand({ TableName: "t" }));
