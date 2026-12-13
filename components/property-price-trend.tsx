import { ArrowUpRight, TrendingUp } from "lucide-react"

export function PropertyPriceTrend({
  price,
  growthPercent,
  locality,
}: {
  price: string
  growthPercent: number
  locality: string
}) {
  const growth = Math.max(1, growthPercent)
  const points = [34, 31, 33, 25, 28, 19, 21, 12].map((point, index) => {
    const progress = index / 7
    return `${progress * 300},${point - progress * (growth * 0.6)}`
  })

  return (
    <section className="property-trend-card" aria-labelledby="property-trend-title">
      <div className="property-trend-heading">
        <div>
          <span className="section-kicker">LOCAL MARKET</span>
          <h2 id="property-trend-title">Price trend</h2>
        </div>
        <span className="property-trend-icon"><TrendingUp size={18} /></span>
      </div>
      <div className="property-trend-summary">
        <strong>{growth}%</strong>
        <span><ArrowUpRight size={14} /> estimated change</span>
      </div>
      <svg
        className="property-trend-chart"
        viewBox="0 0 300 48"
        role="img"
        aria-label={`Illustrative upward price trend for ${locality}`}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#63836d" stopOpacity=".24" />
            <stop offset="100%" stopColor="#63836d" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={`0,48 ${points.join(" ")} 300,48`} fill="url(#trend-fill)" />
        <polyline points={points.join(" ")} fill="none" stroke="#527b60" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="property-trend-labels"><span>Earlier</span><span>Now</span></div>
      <p>Indicative locality estimate for {locality}; not a verified historical valuation.</p>
      <div className="property-trend-asking"><span>Current asking price</span><strong>{price}</strong></div>
    </section>
  )
}
