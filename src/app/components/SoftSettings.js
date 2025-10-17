'use client';
import { useState } from 'react';

export default function SoftSettings() {
  const [rtsp, setRtsp] = useState('rtsp');
  const [objects, setObjects] = useState('person');
  const [confidence, setConfidence] = useState('0.5');

  return (
    <div className="soft-settings">
      <div>
        <label>Confidence Threshold:</label>
        <input
          type="text"
          value={confidence}
          onChange={(e) => setConfidence(e.target.value)}
        />
        <button>ADD</button>
      </div>
    </div>
  );
}