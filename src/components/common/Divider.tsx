/**
 * One hairline between sections, inset to the text column.
 *
 * The earlier dashed band ran the full container width, 16px past the text on
 * each side, and added its own height to the gap, so no two section gaps
 * matched. Now the gap is only the `Section` padding on either side of 1px.
 */
export function Divider() {
  return (
    <div aria-hidden="true" className="mx-auto w-full max-w-3xl px-4">
      <div className="border-border border-t" />
    </div>
  );
}
