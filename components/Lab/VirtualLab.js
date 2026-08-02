'use client';
import { useState } from 'react';
import ChemicalSearch from '../Bench/ChemicalSearch';
import ReagentSlot from '../Bench/ReagentSlot';
import FlaskCanvas from '../Flask/FlaskCanvas';
import ReactionOutput from '../Output/ReactionOutput';
import { predictReaction } from '../../lib/reactionEngine';

export default function VirtualLab() {
  const [reagents, setReagents] = useState([]);
  const [conditions, setConditions] = useState({ T: 25, P: 1.0, Vol: 250 });
  const [result, setResult] = useState(null);
  const [isReacting, setIsReacting] = useState(false);

  const handleAddChemical = (chem) => {
    if (reagents.find(r => r.id === chem.id)) return; // already added
    const newReagent = { 
      ...chem, 
      amount: 1.0, 
      concentration: chem.state === 'aq' ? 1.0 : undefined 
    };
    setReagents([...reagents, newReagent]);
    setResult(null);
  };

  const handleUpdateReagent = (id, updates) => {
    setReagents(reagents.map(r => r.id === id ? { ...r, ...updates } : r));
    setResult(null);
  };

  const handleRemoveReagent = (id) => {
    setReagents(reagents.filter(r => r.id !== id));
    setResult(null);
  };

  const handleReact = () => {
    setIsReacting(true);
    setResult(null);
    
    // Simulate reaction delay
    setTimeout(() => {
      const predicted = predictReaction(reagents.map(r => r.id), conditions);
      setResult(predicted);
      setIsReacting(false);
    }, 1500);
  };

  const handleClear = () => {
    setReagents([]);
    setResult(null);
    setIsReacting(false);
  };

  return (
    <div className="virtual-lab">
      {/* Conditions Bar */}
      <div className="conditions-bar">
        <label>
          Temp (°C):
          <input 
            type="number" 
            value={conditions.T} 
            onChange={e => setConditions({ ...conditions, T: parseInt(e.target.value) || 25 })} 
          />
        </label>
      </div>

      <div className="lab-workspace">
        {/* Bench Panel (Left) */}
        <div className="bench-panel">
          <h3>Reagent Bench</h3>
          <ChemicalSearch onAdd={handleAddChemical} />
          
          <div className="reagents-list">
            {reagents.map(r => (
              <ReagentSlot 
                key={r.id} 
                reagent={r} 
                onUpdate={handleUpdateReagent} 
                onRemove={handleRemoveReagent} 
              />
            ))}
            {reagents.length === 0 && (
              <p className="empty-state">Search and add chemicals to begin.</p>
            )}
          </div>
          
          <div className="bench-actions">
            <button 
              className="btn-react" 
              onClick={handleReact}
              disabled={reagents.length === 0 || isReacting}
            >
              {isReacting ? 'Reacting...' : '▶ React!'}
            </button>
            <button className="btn-clear" onClick={handleClear}>Clear All</button>
          </div>
        </div>

        {/* Flask Panel (Center) */}
        <div className="flask-panel">
          <FlaskCanvas reagents={reagents} result={result} isReacting={isReacting} />
        </div>

        {/* Results Panel (Right) */}
        <div className="results-panel">
          <h3>Results</h3>
          <ReactionOutput result={result} />
        </div>
      </div>
    </div>
  );
}
