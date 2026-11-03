import { ScanCommand } from "@aws-sdk/lib-dynamodb";
declare const client: { send(c: unknown): void; scan(p: unknown): void };
client.send(new ScanCommand({ TableName: "t" }));
client.scan({ TableName: "t" });
