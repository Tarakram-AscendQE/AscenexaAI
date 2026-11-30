/** Arrow at the end of a register row; nudges right when the row is hovered. Decorative only. */
export function RegArrow() {
  return (
    <svg
      className="size-[22px] text-control transition-[translate,color] duration-150 group-hover:translate-x-1 group-hover:text-green max-[640px]:col-start-2 max-[640px]:row-start-1"
      viewBox="0 0 22 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      aria-hidden="true"
    >
      <path d="M3 11h15M12 5l6 6-6 6" />
    </svg>
  );
}
