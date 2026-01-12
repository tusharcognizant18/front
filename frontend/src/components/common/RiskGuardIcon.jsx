export default function RiskGuardIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mr-2"
    >
      {/* Shield outline - White stroke, transparent fill */}
      <path
        d="M20 3L8 9V17C8 27 20 35 20 35C20 35 32 27 32 17V9L20 3Z"
        fill="none"
        stroke="white"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
     
      {/* Graph trend line - ascending line */}
      <path
        d="M12 26 L16 20 L20 16 L24 19 L28 12"
        fill="none"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
     
      {/* Arrow head - filled triangle pointing up-right */}
      <polygon
        points="28,12 24,14 26,18"
        fill="white"
        stroke="white"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}