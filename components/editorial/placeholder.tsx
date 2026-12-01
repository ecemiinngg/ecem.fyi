export default function Placeholder({
  label,
  children,
}: {
  label: string;
  children: string;
}) {
  return (
    <p className="editorial-placeholder">
      <strong>{label}</strong>
      <span>{children}</span>
    </p>
  );
}
