import type { CanadaTable } from "@/data/canadaRoutes";

/** A table that keeps its columns on wide screens and stacks into labelled rows on phones when there are words in it. */
const FactTable = ({ table }: { table: CanadaTable }) => {
  const wordy = table.rows.some((row) => row.slice(1).some((cell) => cell.length > 24));
  const pad = table.head.length > 3 && !wordy ? "px-2 sm:px-3 md:px-4" : "px-3 md:px-4";

  return (
    <div>
      <h3 className="text-xl font-heading font-semibold text-foreground">{table.title}</h3>
      {table.intro && <p className="mt-1.5 text-foreground/80 leading-relaxed max-w-[68ch]">{table.intro}</p>}
      <div className="mt-4 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-sm md:text-base">
          <caption className="sr-only">{table.title}</caption>
          <thead className={`bg-muted/60 ${wordy ? "hidden md:table-header-group" : ""}`}>
            <tr>
              {table.head.map((cell) => (
                <th key={cell} scope="col" className={`${pad} py-3 font-heading font-semibold text-foreground text-xs sm:text-sm`}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {table.rows.map((row) => (
              <tr key={row[0]} className={wordy ? "block md:table-row py-3 md:py-0" : ""}>
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th
                      key={i}
                      scope="row"
                      className={`${pad} text-foreground align-top ${
                        wordy ? "block md:table-cell py-1 md:py-3 md:w-[26%] font-heading font-semibold" : "py-3 font-medium"
                      }`}
                    >
                      {cell}
                    </th>
                  ) : (
                    <td
                      key={i}
                      className={`${pad} text-foreground/80 align-top tabular-nums ${wordy ? "block md:table-cell py-1 md:py-3" : "py-3"}`}
                    >
                      {wordy && row.length > 2 && (
                        <span className="md:hidden block text-xs text-foreground/70 font-medium">{table.head[i]}</span>
                      )}
                      {cell}
                    </td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note && <p className="mt-3 text-sm text-foreground/75 leading-relaxed max-w-[72ch]">{table.note}</p>}
    </div>
  );
};

export default FactTable;
