'use client';
import { useState, useEffect } from 'react';

export default function CameraSettings({ username, selectedCameraId, setSelectedCameraId}) {
  const [cameraId, setCameraId] = useState('');
  const [cameraList, setCameraList] = useState([]);
  // const [selectedCameraId, setSelectedCameraId] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState('select'); // 'select' or 'add'

  // Fetch camera IDs
  useEffect(() => {
    async function fetchCameraIDs() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/getCamID`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username }),
        });
        const data = await res.json();
        if (res.ok) {
          setCameraList(data.cameraIDs || []);
          setSelectedCameraId(data.cameraIDs?.[0] || '');
        } else {
          setError(data.error || 'Failed to fetch camera IDs');
        }
      } catch (err) {
        setError('Server error');
      }
    }

    if (username) fetchCameraIDs();
  }, [username]);

  // Add new camera ID
  async function handleAddCamera() {
    if (!cameraId.trim()) return setError('Camera ID cannot be empty');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/addCamID`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, cameraId }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedList = [...cameraList, cameraId];
        setCameraList(updatedList);
        setSelectedCameraId(cameraId);
        setCameraId('');
        setError('');
        setMode('select');
      } else {
        setError(data.error || 'Failed to add camera ID');
      }
    } catch (err) {
      setError('Server error');
    }
  }

  // Delete camera ID
  async function handleDeleteCamera() {
    if (!selectedCameraId) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/deleteCamID`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, cameraId: selectedCameraId }),
      });
      const data = await res.json();
      if (res.ok) {
        const updatedList = cameraList.filter((id) => id !== selectedCameraId);
        setCameraList(updatedList);
        setSelectedCameraId(updatedList[0] || '');
        setError('');
      } else {
        setError(data.error || 'Failed to delete camera ID');
      }
    } catch (err) {
      setError('Server error');
    }
  }

  return (
    <div className="card-settings">
      <h3>Camera Settings</h3>

      {mode === 'select' && (
        <>
          <div className="control-group">
            <label>Select Camera ID:</label>
            <select
              value={selectedCameraId}
              onChange={(e) => setSelectedCameraId(e.target.value)}
              className="dropdown"
            >
              {cameraList.length > 0 ? (
                cameraList.map((id, index) => (
                  <option key={index} value={id}>
                    {id}
                  </option>
                ))
              ) : (
                <option disabled>No cameras available</option>
              )}
            </select>
          </div>

          <div className="button-group">
            <button onClick={() => setMode('add')} className="primary">
              + Add New
            </button>
            <button
              onClick={handleDeleteCamera}
              className="danger"
              disabled={!selectedCameraId}
            >
              Delete
            </button>
          </div>

          {selectedCameraId && (
            <p className="selected-info">
              <strong>Selected:</strong> {selectedCameraId}
            </p>
          )}
        </>
      )}

      {mode === 'add' && (
        <div className="add-form">
          <label>New Camera ID:</label>
          <input
            type="text"
            value={cameraId}
            onChange={(e) => setCameraId(e.target.value)}
            placeholder="e.g. CAM123"
          />
          <div className="button-group">
            <button onClick={handleAddCamera} className="primary">
              Save
            </button>
            <button onClick={() => { setMode('select'); setCameraId(''); }} className="secondary">
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}
