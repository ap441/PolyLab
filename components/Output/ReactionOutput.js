export default function ReactionOutput({ result }) {
  if (!result) {
    return (
      <div className="reaction-output reaction-output--empty">
        <p>Add reagents to the bench and click React to see the outcome.</p>
      </div>
    );
  }

  return (
    <div className="reaction-output">
      <h3 className="rxn-type">{result.type}</h3>
      
      <div className="rxn-equation">
        <strong>Equation:</strong>
        <code>{result.equation}</code>
      </div>
      
      {result.thermo && (
        <div className="rxn-thermo">
          <h4>Thermodynamics</h4>
          <ul>
            <li>ΔH: {result.thermo.dH} kJ/mol 
              <span className={`badge ${result.thermo.exo ? 'badge--exo' : 'badge--endo'}`}>
                {result.thermo.exo ? 'Exothermic' : 'Endothermic'}
              </span>
            </li>
            {result.thermo.dG !== undefined && (
              <li>ΔG: {result.thermo.dG.toFixed(1)} kJ/mol</li>
            )}
          </ul>
        </div>
      )}
      
      {result.effects && result.effects.length > 0 && (
        <div className="rxn-effects">
          <h4>Observations</h4>
          <ul>
            {result.effects.map((effect, idx) => (
              <li key={idx}>{effect}</li>
            ))}
          </ul>
        </div>
      )}
      
      {result.reason && (
        <div className="rxn-reason">
          <p>{result.reason}</p>
        </div>
      )}
    </div>
  );
}
