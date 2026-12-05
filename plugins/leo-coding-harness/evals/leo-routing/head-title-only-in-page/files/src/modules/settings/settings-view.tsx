type SettingsViewProps = { isLoading: boolean; email?: string };

export function SettingsView({ isLoading, email }: SettingsViewProps) {
  if (isLoading) return <p>Loading...</p>;
  return <form><label>Email<input defaultValue={email} /></label></form>;
}
