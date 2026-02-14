export function PrismLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeMap = {
    sm: { img: "h-7 w-7", text: "text-lg" },
    md: { img: "h-9 w-9", text: "text-xl" },
    lg: { img: "h-14 w-14", text: "text-3xl" },
  };
  const s = sizeMap[size];

  return (
    <div className="flex items-center gap-2">
      <img
        src="/images/prism-logo.png"
        alt="PRISM"
        className={`${s.img} rounded-md`}
        data-testid="img-prism-logo"
      />
      <span className={`${s.text} font-bold tracking-tight bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 bg-clip-text text-transparent`}>
        PRISM
      </span>
    </div>
  );
}
