export function Rating({ value }: { value: number }) {
  const filled = Math.round(value);

  return (
    <span className="rating" role="img" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
      <span aria-hidden="true">
        {'★'.repeat(filled)}
        {'☆'.repeat(5 - filled)}
      </span>
    </span>
  );
}
