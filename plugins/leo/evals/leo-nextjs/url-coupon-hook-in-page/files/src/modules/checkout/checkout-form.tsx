type CheckoutFormProps = { onSubmit: (coupon: string) => void };

export function CheckoutForm({ onSubmit }: CheckoutFormProps) {
  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(""); }}>
      <label>Coupon<input name="coupon" /></label>
    </form>
  );
}
