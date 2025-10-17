"use client";

import { useState, useEffect } from "react";
import ROIState from "./ROIState";

export default function HardSettings({ username, isRunning, setIsRunning, selectedROI, setSelectedROI }) {
  const [error, setError] = useState("");

  // Fetch system state
  useEffect(() => {
    async function fetchState() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/getUserState`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
        });
        const data = await res.json();
        if (res.ok) {
          setIsRunning(data.state);
          setShowOutput(data.showOutput);
        } else {
          setError(data.error || "Failed to fetch settings");
        }
      } catch {
        setError("Server error while fetching state");
      }
    }

    if (username) fetchState();
  }, [username]);

  const toggleState = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/setState`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, state: !isRunning }),
      });
      const data = await res.json();
      if (res.ok) {
        setIsRunning(!isRunning);
        setError("");
      } else {
        setError(data.error || "Failed to update state");
      }
    } catch {
      setError("Server error while setting state");
    }
  };

  return (
    <div className="hard-settings">
      <h3>Run</h3>

      <div className="toggle-group">
        <label className="toggle-label">
          <span>Start/Stop</span>
          <label className="switch">
            <input type="checkbox" checked={isRunning} onChange={toggleState} />
            <span className="slider"></span>
          </label>
        </label>
      </div>

      {/* ROI Management */}
      <ROIState
        username={username}
        selectedROI={selectedROI}
        setSelectedROI={setSelectedROI}
      />
      {error && <p className="error">{error}</p>}
    </div>
  );
}
