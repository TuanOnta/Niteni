/** Who can fix an asset. Says so when that is nobody. */
export function Owner({ name }: { name: string | null }) {
  return name === null ? (
    <span className="bg-gold px-2.5 py-1 text-sm font-bold whitespace-nowrap text-on-gold">
      Needs an owner
    </span>
  ) : (
    <span className="wrap-anywhere">{name}</span>
  );
}
