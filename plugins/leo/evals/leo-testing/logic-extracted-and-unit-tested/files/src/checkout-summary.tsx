type Props = { subtotalCents: number; express: boolean; onPay: (totalCents: number) => void };

export function CheckoutSummary({ subtotalCents, express, onPay }: Props) {
  const baseFee = subtotalCents >= 5000 ? 0 : 490;
  const fee = baseFee + (express ? 300 : 0);
  const total = subtotalCents + fee;
  return (
    <section>
      <p>Shipping: {fee}</p>
      <p>Total: {total}</p>
      <button type="button" onClick={() => onPay(total)}>Pay</button>
    </section>
  );
}
