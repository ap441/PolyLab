export default function FlaskCanvas({ reagents, result, isReacting }) {
  // A simple SVG beaker/flask representation
  // We'll show layers of color based on reagents
  
  const getFlaskColor = () => {
    if (result && result.type !== 'No Reaction') {
      // Pick a color based on products if available, or just a default reaction color
      const hasPrecip = result.effects?.some(e => e.includes('precipitate'));
      return hasPrecip ? 'rgba(200, 200, 200, 0.8)' : 'rgba(14, 116, 144, 0.3)';
    }
    
    if (reagents.length === 0) return 'transparent';
    
    // Mix reagent colors (simplified)
    const hasColor = reagents.find(r => r.color && r.color !== 'transparent' && r.color !== 'white' && r.color !== 'silver');
    if (hasColor) return hasColor.color;
    
    return 'rgba(230, 240, 245, 0.5)'; // default liquid look
  };

  const flaskColor = getFlaskColor();

  return (
    <div className="flask-canvas-container" style={{ width: '100%', height: '100%', minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="200" height="250" viewBox="0 0 200 250">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Beaker outline */}
        <path d="M40 20 L40 200 Q40 220 60 220 L140 220 Q160 220 160 200 L160 20" fill="none" stroke="#d4ccc0" strokeWidth="4" />
        <path d="M30 20 L170 20" fill="none" stroke="#d4ccc0" strokeWidth="4" strokeLinecap="round" />
        <path d="M40 40 L160 40" fill="none" stroke="#d4ccc0" strokeWidth="1" strokeDasharray="5,5" />
        
        {/* Liquid level */}
        <path 
          d="M42 100 L42 200 Q42 218 60 218 L140 218 Q158 218 158 200 L158 100 Z" 
          fill={flaskColor} 
          style={{ transition: 'fill 1s ease-in-out' }} 
        />
        
        {/* Reaction animation overlay */}
        {isReacting && (
          <circle cx="100" cy="160" r="30" fill="rgba(255,255,255,0.4)" filter="url(#glow)">
            <animate attributeName="r" values="20;50;20" dur="1s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.2;0.8;0.2" dur="1s" repeatCount="indefinite" />
          </circle>
        )}
        
        {/* Effects (e.g. bubbling) */}
        {result?.effects?.some(e => e.includes('Gas') || e.includes('Bubbling')) && !isReacting && (
          <g>
            {[...Array(8)].map((_, i) => (
              <circle key={i} cx={70 + Math.random() * 60} cy={100 + Math.random() * 100} r={2 + Math.random() * 3} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1">
                 <animate attributeName="cy" values={`${100 + Math.random() * 100};${80 - Math.random() * 20}`} dur={`${1 + Math.random()}s`} repeatCount="indefinite" />
                 <animate attributeName="opacity" values="0;1;0" dur={`${1 + Math.random()}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
