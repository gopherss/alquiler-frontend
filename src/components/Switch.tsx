export function Switch({ value, onChange, disabled = false, label }: {
  value: boolean; onChange: (next: boolean) => void; disabled?: boolean; label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={label}
      disabled={disabled}
      className={`m-switch ${value ? 'on' : 'off'}`}
      onClick={() => onChange(!value)}
    ><span /></button>
  );
}
