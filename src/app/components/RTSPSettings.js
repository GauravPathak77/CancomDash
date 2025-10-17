'use client';
import { useState, useEffect } from 'react';

export default function RTSPSettings({ username, selectedRTSP, setSelectedRTSP }) {
  const [rtsp, setRTSP] = useState('');
  const [rtspList, setRTSPList] = useState([]);
  // const [selectedRTSP, setSelectedRTSP] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState('select'); // 'select' or 'add'

  // Fetch RTSPs
  useEffect(() => {
    async function fetchRTSPs() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/getRTSP`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username }),
        });
        const data = await res.json();
        if (res.ok) {
          setRTSPList(data.RTSPs || []);
          setSelectedRTSP(data.RTSPs?.[0] || '');
        } else {
          setError(data.error || 'Failed to fetch RTSP URLs');
        }
      } catch (err) {
        setError('Server error');
      }
    }

    if (username) fetchRTSPs();
  }, [username]);

  // Add RTSP
  async function handleAddRTSP() {
    if (!rtsp.trim()) return setError('RTSP URL cannot be empty');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/addRTSP`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, rtsp }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedList = [...rtspList, rtsp];
        setRTSPList(updatedList);
        setSelectedRTSP(rtsp);
        setRTSP('');
        setError('');
        setMode('select');
      } else {
        setError(data.error || 'Failed to add RTSP');
      }
    } catch (err) {
      setError('Server error');
    }
  }

  // Delete RTSP
  async function handleDeleteRTSP() {
    if (!selectedRTSP) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/deleteRTSP`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, rtsp: selectedRTSP }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedList = rtspList.filter((item) => item !== selectedRTSP);
        setRTSPList(updatedList);
        setSelectedRTSP(updatedList[0] || '');
        setError('');
      } else {
        setError(data.error || 'Failed to delete RTSP');
      }
    } catch (err) {
      setError('Server error');
    }
  }

  return (
    <div className="card-settings">
      <h3>RTSP Settings</h3>

      {mode === 'select' && (
        <>
          <div className="control-group">
            <label>Select RTSP:</label>
            <select
              value={selectedRTSP}
              onChange={(e) => setSelectedRTSP(e.target.value)}
              className="dropdown"
            >
              {rtspList.length > 0 ? (
                rtspList.map((url, index) => (
                  <option key={index} value={url}>
                    {url}
                  </option>
                ))
              ) : (
                <option disabled>No RTSPs available</option>
              )}
            </select>
          </div>

          <div className="button-group">
            <button onClick={() => setMode('add')} className="primary">
              + Add New
            </button>
            <button
              onClick={handleDeleteRTSP}
              className="danger"
              disabled={!selectedRTSP}
            >
              Delete
            </button>
          </div>

          {selectedRTSP && (
            <p className="selected-info">
              <strong>Selected:</strong> {selectedRTSP}
            </p>
          )}
        </>
      )}

      {mode === 'add' && (
        <div className="add-form">
          <label>New RTSP URL:</label>
          <input
            type="text"
            value={rtsp}
            onChange={(e) => setRTSP(e.target.value)}
            placeholder="e.g. rtsp://..."
          />
          <div className="button-group">
            <button onClick={handleAddRTSP} className="primary">
              Save
            </button>
            <button
              onClick={() => {
                setMode('select');
                setRTSP('');
              }}
              className="secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}
