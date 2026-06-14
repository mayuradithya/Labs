export function HomeTab() {
  return (
    <div className="relative size-full overflow-hidden bg-background">
      {/* Fine matrix grid — 16px cells */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(oklch(0.269 0.005 285.88 / 0.45) 1px, transparent 1px),
            linear-gradient(90deg, oklch(0.269 0.005 285.88 / 0.45) 1px, transparent 1px)
          `,
          backgroundSize: "16px 16px",
        }}
      />
      {/* Radial fade from center */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 60% at 50% 50%, oklch(0.141 0.005 285.82 / 0) 0%, oklch(0.141 0.005 285.82 / 0.92) 100%)",
        }}
      />
    </div>
  );
}
