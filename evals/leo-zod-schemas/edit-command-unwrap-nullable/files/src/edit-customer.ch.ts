import type { z } from "zod";
import type { editCustomerSchema } from "./customer.commands";

type EditCustomer = z.infer<typeof editCustomerSchema>;
type CustomerRecord = { id: string; name: string; phone: string | null; birthday: string | null };

export class EditCustomerCommandHandler {
  constructor(private readonly deps: { customers: { find(id: string): Promise<CustomerRecord | undefined>; save(record: CustomerRecord): Promise<void> } }) {}

  async execute(command: { id: string; fields: EditCustomer }): Promise<void> {
    const record = await this.deps.customers.find(command.id);
    if (record == null) throw new Error("Customer not found");
    // apply command.fields to record, then save
    await this.deps.customers.save(record);
  }
}
