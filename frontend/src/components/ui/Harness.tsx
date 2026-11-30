/** The five parts of an AI-DLC harness, as a strip on navy. Used on the home and AI-DLC pages. */
const PARTS = [
  ['Context', 'Project knowledge, engineering standards and instructions.'],
  ['Tools', 'Scoped access to the systems the work needs.'],
  ['Workflows', 'Reusable steps for planning, building and review.'],
  ['Human decisions', 'Named people who review and approve.'],
  ['Checks', 'Verification and evidence that make the work acceptable.'],
] as const;

export function Harness() {
  return (
    <>
      <ol
        className="grid grid-cols-5 overflow-hidden rounded-lg border border-navy-line max-[900px]:grid-cols-[minmax(0,1fr)]"
        aria-label="The five parts of an AI-DLC harness"
      >
        {PARTS.map(([name, text], i) => {
          const accept = i === PARTS.length - 1;
          return (
            <li
              key={name}
              className={`border-l border-navy-line px-5 pt-5.5 pb-6 first:border-l-0 max-[900px]:border-t max-[900px]:border-l-0 max-[900px]:first:border-t-0 ${accept ? 'bg-lime' : 'bg-navy-2'}`}
            >
              <b className={`mb-1.5 block text-[18px] ${accept ? 'text-navy' : 'text-white'}`}>{name}</b>
              <span className={`block text-[15px] leading-[1.5] ${accept ? 'text-navy' : 'text-on-navy'}`}>{text}</span>
            </li>
          );
        })}
      </ol>
      <p className="text-[14.5px] text-on-navy">
        An illustration of the idea. Each harness is engineered around one client’s codebase, standards and delivery process.
      </p>
    </>
  );
}
