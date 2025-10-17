'use client';
import { useState, useEffect } from 'react';

export default function RTSPSettings({ username, selectedObj, setSelectedObj }) {
  const [obj, setObj] = useState('');
  const [objList, setObjList] = useState([]);
  // const [selectedObj, setSelectedObj] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState('select');

  // Fetch RTSPs
  useEffect(() => {
    async function fetchObjs() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/getObj`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username }),
        });
        const data = await res.json();
        if (res.ok) {
          setObjList(data.objects || []);
          setSelectedObj(data.objects?.[0] || '');
        } else {
          setError(data.error || 'Failed to fetch obj URLs');
        }
      } catch (err) {
        setError('Server error');
      }
    }

    if (username) fetchObjs();
  }, [username]);

  // Add obj
  async function handleAddObj() {
    if (!obj.trim()) return setError('obj NEXT_PUBLIC_URL cannot be empty');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/addObj`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, obj }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedList = [...objList, obj];
        setObjList(updatedList);
        setSelectedObj(obj);
        setObj('');
        setError('');
        setMode('select');
      } else {
        setError(data.error || 'Failed to add obj');
      }
    } catch (err) {
      setError('Server error');
    }
  }

  // Delete obj
  async function handleDeleteObj() {
    if (!selectedObj) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/deleteObj`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, obj: selectedObj }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedList = objList.filter((item) => item !== selectedObj);
        setObjList(updatedList);
        setSelectedObj(updatedList[0] || '');
        setError('');
      } else {
        setError(data.error || 'Failed to delete obj');
      }
    } catch (err) {
      setError('Server error');
    }
  }

  return (
    <div className="card-settings">
      <h3>Objets Settings</h3>

      {mode === 'select' && (
        <>
          <div className="control-group">
            <label>Select obj:</label>
            <select
              value={selectedObj}
              onChange={(e) => setSelectedObj(e.target.value)}
              className="dropdown"
            >
              {objList.length > 0 ? (
                objList.map((url, index) => (
                  <option key={index} value={url}>
                    {url}
                  </option>
                ))
              ) : (
                <option disabled>No objects available</option>
              )}
            </select>
          </div>

          <div className="button-group">
            <button onClick={() => setMode('add')} className="primary">
              + Add New
            </button>
            <button
              onClick={handleDeleteObj}
              className="danger"
              disabled={!selectedObj}
            >
              Delete
            </button>
          </div>

          {selectedObj && (
            <p className="selected-info">
              <strong>Selected:</strong> {selectedObj}
            </p>
          )}
        </>
      )}

      {mode === 'add' && (
        <div className="add-form">
          <label>New obj:</label>
          <input
            type="text"
            value={obj}
            onChange={(e) => setObj(e.target.value)}
            placeholder="e.g. person"
          />
          <div className="button-group">
            <button onClick={handleAddObj} className="primary">
              Save
            </button>
            <button
              onClick={() => {
                setMode('select');
                setObj('');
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
