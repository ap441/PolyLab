export default function ReagentSlot({ reagent, onUpdate, onRemove }) {
  const handleChange = (field, value) => {
    onUpdate(reagent.id, { [field]: value });
  };

  return (
    <div className="reagent-slot">
      <div className="reagent-slot__header">
        <div className="reagent-slot__title">
          <span className="reagent-slot__formula">{reagent.formula}</span>
          <span className="reagent-slot__name">{reagent.name}</span>
        </div>
        <button className="reagent-slot__remove" onClick={() => onRemove(reagent.id)}>×</button>
      </div>
      
      <div className="reagent-slot__controls">
        <label className="reagent-slot__input-group">
          <span>Amount (mol):</span>
          <input 
            type="number" 
            min="0.01" 
            step="0.01"
            value={reagent.amount || 1.0} 
            onChange={(e) => handleChange('amount', parseFloat(e.target.value) || 0)} 
          />
        </label>
        
        {reagent.state === 'aq' && (
          <label className="reagent-slot__input-group">
            <span>Conc. (M):</span>
            <input 
              type="number" 
              min="0.1" 
              step="0.1"
              value={reagent.concentration || 1.0} 
              onChange={(e) => handleChange('concentration', parseFloat(e.target.value) || 0)} 
            />
          </label>
        )}
      </div>
    </div>
  );
}
