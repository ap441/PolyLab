'use client';
import { useEffect, useRef } from 'react';
import { LabScene3D } from './LabScene';

export default function LabCanvas({ onStateUpdate, labSceneRef }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const labScene = new LabScene3D(containerRef.current, onStateUpdate);
    if (labSceneRef) {
      labSceneRef.current = labScene;
    }

    return () => {
      labScene.dispose();
      if (labSceneRef) {
        labSceneRef.current = null;
      }
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="lab-3d-canvas-container"
      style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}
    />
  );
}
