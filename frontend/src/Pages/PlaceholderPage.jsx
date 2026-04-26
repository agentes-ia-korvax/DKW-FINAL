// Página placeholder premium para módulos em construção
export default function PlaceholderPage({ icon, title, description, badge, color = '#00FF88', items = [] }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh', gap:32, padding:'40px 20px' }}>
      {/* Icon */}
      <div style={{ width:72, height:72, borderRadius:'22px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'32px', background:`${color}12`, border:`1px solid ${color}30`, boxShadow:`0 0 40px ${color}18` }}>
        {icon}
      </div>

      {/* Label + title */}
      <div style={{ textAlign:'center', maxWidth:440 }}>
        {badge && (
          <div style={{ display:'inline-flex', alignItems:'center', gap:6, fontSize:'9.5px', fontWeight:700, letterSpacing:'0.18em', textTransform:'uppercase', padding:'3px 12px', borderRadius:'999px', background:`${color}12`, color, border:`1px solid ${color}25`, marginBottom:12 }}>
            {badge}
          </div>
        )}
        <h2 style={{ fontFamily:"'Outfit',sans-serif", fontSize:'26px', fontWeight:800, color:'#e2e8f8', margin:'0 0 10px' }}>{title}</h2>
        <p style={{ fontSize:'14px', color:'#7888a8', lineHeight:1.7, margin:0 }}>{description}</p>
      </div>

      {/* Feature cards */}
      {items.length > 0 && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:12, width:'100%', maxWidth:680 }}>
          {items.map((item, i) => (
            <div key={i} style={{ padding:'16px 18px', borderRadius:'16px', background:'rgba(12,17,32,0.8)', border:'1px solid rgba(255,255,255,0.07)', backdropFilter:'blur(8px)' }}>
              <div style={{ fontSize:'18px', marginBottom:8 }}>{item.icon}</div>
              <div style={{ fontSize:'13px', fontWeight:600, color:'#c8d4ec', marginBottom:4 }}>{item.label}</div>
              <div style={{ fontSize:'12px', color:'#7888a8', lineHeight:1.5 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      )}

      {/* CTA */}
      <button style={{ padding:'11px 28px', borderRadius:'14px', border:'none', cursor:'pointer', background:`linear-gradient(135deg,${color},${color}cc)`, color:'#060912', fontSize:'13.5px', fontWeight:700, fontFamily:'inherit', boxShadow:`0 4px 20px ${color}35` }}>
        Em breve — Saiba mais
      </button>
    </div>
  )
}
