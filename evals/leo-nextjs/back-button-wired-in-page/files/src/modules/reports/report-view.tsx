type ReportViewProps = { title: string; body: string };

export function ReportView({ title, body }: ReportViewProps) {
  return (
    <section>
      <h1>{title}</h1>
      <p>{body}</p>
    </section>
  );
}
