interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

const Logo = ({ size = "md", showText = true }: LogoProps) => {
  const sizes = {
    sm: { circle: 32, strokeWidth: 3, text: "text-lg" },
    md: { circle: 40, strokeWidth: 4, text: "text-xl" },
    lg: { circle: 56, strokeWidth: 5, text: "text-3xl" },
    xl: { circle: 72, strokeWidth: 6, text: "text-4xl" }
  };

  const { circle, strokeWidth, text } = sizes[size];

  return (
    <div className="flex items-center gap-2">
      <svg
        width={circle}
        height={circle}
        viewBox="0 0 100 100"
        className="flex-shrink-0"
      >
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(29, 100%, 50%)" />
            <stop offset="100%" stopColor="hsl(211, 100%, 50%)" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="35"
          fill="none"
          stroke="url(#logoGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="animate-[spin_20s_linear_infinite]"
          style={{ transformOrigin: 'center' }}
        />
        <path
          d="M 30 50 A 20 20 0 0 1 70 50"
          fill="none"
          stroke="url(#logoGradient)"
          strokeWidth={strokeWidth - 1}
          strokeLinecap="round"
        />
      </svg>
      {showText && (
        <span className={`font-bold ${text} gradient-text`}>
          OFit
        </span>
      )}
    </div>
  );
};

export default Logo;

