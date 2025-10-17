"use client";

import { useState, useEffect } from "react";
import PolygonAnnotation from "./PolygonAnnotation";

export default function ROIState({ username, selectedROI, setSelectedROI }) {
  const [roiList, setRoiList] = useState([]);
  const [error, setError] = useState("");
  const [showROIModal, setShowROIModal] = useState(false);
  const [imageUrl, setImageUrl] = useState(""); // dynamic image

  // Fetch saved ROIs
  useEffect(() => {
    async function fetchROIs() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/getROI`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
        });
        const data = await res.json();
        if (res.ok) {
          setRoiList(data.ROIs || []);
          setSelectedROI(data.ROIs?.[0]?.toString() || "");
        } else {
          setError(data.error || "Failed to fetch ROI");
        }
      } catch {
        setError("Server error while fetching ROI");
      }
    }

    if (username) {
      fetchROIs();
    }
  }, [username]);

  // Save ROI to backend
  const handleSetROI = async (roi) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/setROI`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, roi }),
      });
      const data = await res.json();
      if (res.ok) {
        if (!roiList.includes(roi)) {
          setRoiList((prev) => [...prev, roi]);
        }
        setSelectedROI(roi);
        setShowROIModal(false);
        setError("");
      } else {
        setError(data.error || "Failed to set ROI");
      }
    } catch {
      setError("Server error while setting ROI");
    }
  };

  // Fetch image from backend before showing modal
  const handleOpenROIModal = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/getImg`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      if (res.ok) {
        if (data.image) {
          setImageUrl(data.image);
          setShowROIModal(true);
        } else {
          setError("No image received");
        }
      } else {
        setError(data.error || "Failed to fetch image");
      }
    } catch {
      setError("Server error while fetching image");
    }
  };

  return (
    <div className="roi-section">
      <label>Select ROI:</label>
      <select
        value={selectedROI}
        onChange={(e) => handleSetROI(e.target.value)}
      >
        {roiList.length > 0 ? (
          roiList.map((roi, index) => (
            <option key={index} value={roi.toString()}>
              {roi.toString()}
            </option>
          ))
        ) : (
          <option disabled>No ROI available</option>
        )}
      </select>

      <button className="utility-ROI-btn" onClick={handleOpenROIModal}>
        Set ROI
      </button>

      {error && <p className="error">{error}</p>}

      {showROIModal && imageUrl && (
        <PolygonAnnotation
          imageUrl={imageUrl}
          onClose={() => setShowROIModal(false)}
          onConfirm={handleSetROI}
        />
      )}
    </div>
  );
}
