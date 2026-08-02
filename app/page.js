'use client';
import { useState, useRef } from 'react';
import LabCanvas from '../components/3D/LabCanvas';
import LabHUD from '../components/UI/LabHUD';
import { evaluate3DReaction } from '../lib/lab3DEngine';

export default function Home() {
  const labSceneRef = useRef(null);
  const [labState, setLabState] = useState({
    beakerContents: [],
    reactionResult: evaluate3DReaction([])
  });

  const handleStateUpdate = (newState) => {
    setLabState(newState);
  };

  const handlePour = (reagentId) => {
    if (labSceneRef.current) {
      labSceneRef.current.pourReagent(reagentId);
    }
  };

  const handleClear = () => {
    if (labSceneRef.current) {
      labSceneRef.current.clearBeaker();
    }
  };

  const handlePreset = (reagentIds) => {
    if (!labSceneRef.current) return;
    labSceneRef.current.clearBeaker();

    // Sequence pour calls with delay
    reagentIds.forEach((id, idx) => {
      setTimeout(() => {
        if (labSceneRef.current) {
          labSceneRef.current.pourReagent(id);
        }
      }, idx * 1400);
    });
  };

  return (
    <div className="app-3d-root">
      <LabCanvas onStateUpdate={handleStateUpdate} labSceneRef={labSceneRef} />
      <LabHUD 
        state={labState} 
        onPour={handlePour} 
        onClear={handleClear} 
        onPreset={handlePreset} 
      />
    </div>
  );
}
