/** One line of an approval: what it means, in plain words ("Who gets it", "Undo"). Figma "Approval fact" 4007:47231. */
export function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="fact">
      <span className="k">{label}</span>
      <span className="v">{children}</span>
    </div>
  );
}
