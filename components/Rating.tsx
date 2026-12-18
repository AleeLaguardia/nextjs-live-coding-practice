export function Rating({ value }: { value: number }) {
  const filled = Math.round(value);

  return (
    <span className="rating">
      {'★'.repeat(filled)}
      {'☆'.repeat(5 - filled)}
    </span>
  );
}
