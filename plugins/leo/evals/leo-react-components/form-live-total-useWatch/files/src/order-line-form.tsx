import { useForm } from "react-hook-form";

type Values = { quantity: number; unitPrice: number };

export function OrderLineForm() {
  const form = useForm<Values>({ defaultValues: { quantity: 1, unitPrice: 0 } });
  return (
    <form>
      <input type="number" {...form.register("quantity", { valueAsNumber: true })} />
      <input type="number" {...form.register("unitPrice", { valueAsNumber: true })} />
    </form>
  );
}
