"use client";
import { useRef, useState, useEffect } from "react";

export default function PolygonAnnotation({ imageUrl, onClose, onConfirm }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [points, setPoints] = useState([]);
  const [isClosed, setIsClosed] = useState(false);
  const [cursorPos, setCursorPos] = useState(null);

  // Load image
  useEffect(() => {
    const img = new Image();
    img.src = imageUrl;
    img.onload = () => {
      imgRef.current = img;
      drawCanvas();
    };
  }, [imageUrl, points, isClosed, cursorPos]);

  const getCanvasClickPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx || !imgRef.current) return;

    // clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // draw image
    ctx.drawImage(imgRef.current, 0, 0, canvas.width, canvas.height);

    // draw polygon lines
    if (points.length > 0) {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      points.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      if (isClosed) ctx.closePath();
      else if (cursorPos) ctx.lineTo(cursorPos.x, cursorPos.y);

      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 2;
      ctx.stroke();

      if (isClosed) {
        ctx.fillStyle = "rgba(37, 99, 235, 0.2)";
        ctx.fill();
      }

      // draw points
      points.forEach((p, idx) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#111827";
        ctx.fill();
        ctx.fillText(idx + 1, p.x + 8, p.y - 6);
      });

      // highlight first point if polygon can close
      if (points.length >= 3 && !isClosed) {
        ctx.beginPath();
        ctx.arc(points[0].x, points[0].y, 8, 0, Math.PI * 2);
        ctx.strokeStyle = "#10b981";
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  };

  const handleClick = (e) => {
    if (isClosed) return;
    const pos = getCanvasClickPos(e);

    // check if near first point to close polygon
    if (points.length >= 3) {
      const dx = pos.x - points[0].x;
      const dy = pos.y - points[0].y;
      if (Math.sqrt(dx * dx + dy * dy) < 10) {
        setIsClosed(true);
        setCursorPos(null);
        return;
      }
    }

    setPoints([...points, pos]);
  };

  const handleMouseMove = (e) => {
    if (!isClosed && points.length > 0) {
      const pos = getCanvasClickPos(e);
      setCursorPos(pos);
    }
  };

  const handleUndo = () => {
    if (isClosed) setIsClosed(false);
    setPoints(points.slice(0, -1));
  };

  const handleClear = () => {
    setPoints([]);
    setIsClosed(false);
    setCursorPos(null);
  };

  const handleConfirm = () => {
    if (points.length < 3) return;
    const roiString = points
      .map((p) => `(${Math.round(p.x)},${Math.round(p.y)})`)
      .join(" ");

    console.log("Selected ROI Coordinates:", roiString);
    onConfirm(roiString);
    onClose(); // close modal after confirm
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Draw ROI Polygon</h2>
        <canvas
          ref={canvasRef}
          width={800}
          height={500}
          style={{ border: "1px solid #ccc", cursor: "crosshair" }}
          onClick={handleClick}
          onMouseMove={handleMouseMove}
        />
        <div style={{ marginTop: 10 }}>
          <button className="polygon-btn-undo" onClick={handleUndo} disabled={points.length === 0 && !isClosed}>
            Undo
          </button>
          <button className="polygon-btn-clear" onClick={handleClear}>Clear</button>
          <button className="polygon-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="polygon-btn-confirm" onClick={handleConfirm} disabled={points.length < 3}>
            Confirm ROI
          </button>
        </div>
      </div>
    </div>
  );
}
