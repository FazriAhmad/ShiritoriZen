// Decorative background: subtle radial gradients, a sun-disc motif and
// sakura petal accents. All CSS-driven — no images required.

export function BackgroundDecor() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      {/* Deep night base */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0c0816] via-[#120b22] to-[#1a0a14]" />

      {/* Vermillion sun glow */}
      <div
        className="absolute left-1/2 top-[-20%] h-[700px] w-[700px] -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(220,38,38,0.55) 0%, rgba(220,38,38,0) 70%)",
        }}
      />

      {/* Indigo horizon glow */}
      <div
        className="absolute bottom-[-30%] left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full opacity-50 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse, rgba(67,56,202,0.55) 0%, rgba(67,56,202,0) 70%)",
        }}
      />

      {/* Concentric sun rings */}
      <svg
        className="absolute right-[-120px] top-[-120px] h-[420px] w-[420px] opacity-[0.07]"
        viewBox="0 0 200 200"
      >
        <g stroke="#fbbf24" strokeWidth="0.6" fill="none">
          <circle cx="100" cy="100" r="30" />
          <circle cx="100" cy="100" r="50" />
          <circle cx="100" cy="100" r="70" />
          <circle cx="100" cy="100" r="90" />
        </g>
        <circle cx="100" cy="100" r="20" fill="#dc2626" opacity="0.5" />
      </svg>

      {/* Distant torii silhouette */}
      <svg
        className="absolute bottom-0 left-1/2 h-[420px] w-full -translate-x-1/2 opacity-[0.08]"
        viewBox="0 0 1200 400"
        preserveAspectRatio="xMidYMax meet"
      >
        <g fill="#dc2626">
          <rect x="540" y="120" width="14" height="280" rx="3" />
          <rect x="646" y="120" width="14" height="280" rx="3" />
          <rect x="500" y="100" width="200" height="22" rx="3" />
          <rect x="510" y="130" width="180" height="14" rx="2" />
        </g>
      </svg>

      <SakuraPetals />

      {/* Paper texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}

function SakuraPetals() {
  const petals = Array.from({ length: 18 });
  return (
    <div className="absolute inset-0 overflow-hidden">
      {petals.map((_, i) => (
        <span
          key={i}
          className="absolute top-[-10%] block h-3 w-3 rounded-full bg-rose-300/30 blur-[0.5px]"
          style={{
            left: `${(i * 5.7 + 3) % 100}%`,
            animation: `sakura-fall ${12 + (i % 5) * 3}s linear ${i * 0.4}s infinite`,
            transform: `rotate(${i * 23}deg)`,
            borderRadius: i % 2 === 0 ? "60% 40% 60% 40%" : "40% 60% 40% 60%",
          }}
        />
      ))}
      <style>{`
        @keyframes sakura-fall {
          0% { transform: translateY(-10vh) translateX(0) rotate(0deg); opacity: 0; }
          10% { opacity: 0.6; }
          50% { transform: translateY(55vh) translateX(40px) rotate(180deg); }
          100% { transform: translateY(110vh) translateX(-30px) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
