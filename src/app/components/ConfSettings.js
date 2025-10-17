'use client';
import { useState, useEffect } from 'react';

export default function RTSPSettings({ username, selectedConf, setSelectedConf }) {
  const [conf, setConf] = useState('');
  const [confList, setConfList] = useState([]);
  // const [selectedConf, setSelectedConf] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState('select'); // 'select' or 'add'

  // Fetch RTSPs
  useEffect(() => {
    async function fetchConfs() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/getConf`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username }),
        });
        const data = await res.json();
        if (res.ok) {
          setConfList(data.confidences || []);
          setSelectedConf(data.confidences?.[0] || '');
        } else {
          setError(data.error || 'Failed to fetch conf URLs');
        }
      } catch (err) {
        setError('Server error');
      }
    }

    if (username) fetchConfs();
  }, [username]);

  // Add conf
  async function handleAddConf() {
    if (!conf.trim()) return setError('conf NEXT_PUBLIC_URL cannot be empty');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/addConf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, conf }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedList = [...confList, conf];
        setConfList(updatedList);
        setSelectedConf(conf);
        setConf('');
        setError('');
        setMode('select');
      } else {
        setError(data.error || 'Failed to add conf');
      }
    } catch (err) {
      setError('Server error');
    }
  }

  // Delete conf
  async function handleDeleteConf() {
    if (!selectedConf) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/deleteConf`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, conf: selectedConf }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedList = confList.filter((item) => item !== selectedConf);
        setConfList(updatedList);
        setSelectedConf(updatedList[0] || '');
        setError('');
      } else {
        setError(data.error || 'Failed to delete conf');
      }
    } catch (err) {
      setError('Server error');
    }
  }

  return (
    <div className="card-settings">
      <h3>Confidence Settings</h3>

      {mode === 'select' && (
        <>
          <div className="control-group">
            <label>Select confidence:</label>
            <select
              value={selectedConf}
              onChange={(e) => setSelectedConf(e.target.value)}
              className="dropdown"
            >
              {confList.length > 0 ? (
                confList.map((url, index) => (
                  <option key={index} value={url}>
                    {url}
                  </option>
                ))
              ) : (
                <option disabled>No Confidence available</option>
              )}
            </select>
          </div>

          <div className="button-group">
            <button onClick={() => setMode('add')} className="primary">
              + Add New
            </button>
            <button
              onClick={handleDeleteConf}
              className="danger"
              disabled={!selectedConf}
            >
              Delete
            </button>
          </div>

          {selectedConf && (
            <p className="selected-info">
              <strong>Selected:</strong> {selectedConf}
            </p>
          )}
        </>
      )}

      {mode === 'add' && (
        <div className="add-form">
          <label>New confidence:</label>
          <input
            type="text"
            value={conf}
            onChange={(e) => setConf(e.target.value)}
            placeholder="e.g. 1.0"
          />
          <div className="button-group">
            <button onClick={handleAddConf} className="primary">
              Save
            </button>
            <button
              onClick={() => {
                setMode('select');
                setConf('');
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
