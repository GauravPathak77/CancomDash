"use client";
import { useEffect, useState, useRef } from "react";
import styles from "../ShowOutput.module.css";

export default function ShowOutput({ username, device_id }) {
  const [output, setOutput] = useState(null);
  const [loading, setLoading] = useState(true);
  const canvasRef = useRef(null);

  useEffect(() => {
    const fetchOutput = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/getOutput`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, device_id }),
        });
        const data = await res.json();
        setOutput(data);
      } catch (err) {
        console.error("Error fetching output:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOutput();
  }, [username, device_id]);

  useEffect(() => {
    if (output?.image && output?.ROI && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        ctx.drawImage(img, 0, 0);

        let roi = output.ROI;
        if (typeof roi === "string") {
          try { roi = JSON.parse(roi); } catch { roi = []; }
        }

        if (Array.isArray(roi) && roi.length > 0) {
          ctx.beginPath();
          ctx.moveTo(roi[0][0], roi[0][1]);
          for (let i = 1; i < roi.length; i++) {
            ctx.lineTo(roi[i][0], roi[i][1]);
          }
          ctx.closePath();
          ctx.lineWidth = 3;
          ctx.strokeStyle = "red";
          ctx.stroke();
          ctx.fillStyle = "rgba(255, 0, 0, 0.2)";
          ctx.fill();
        }
      };

      img.src = output.image;
    }
  }, [output]);

  if (loading) return <p className={styles.loading}>Loading output...</p>;
  if (!output) return <p className={styles.error}>No data found.</p>;

  return (
    <div className={styles.card}>
      <h2 className={styles.heading}>Output for {username}</h2>

      <div className={styles.infoGrid}>
        <p><strong>Camera ID:</strong> {Array.isArray(output.cameraId) ? output.cameraId.join(", ") : output.cameraId}</p>
        <p><strong>RTSP:</strong> {Array.isArray(output.RTSP) ? output.RTSP.join(", ") : output.RTSP}</p>
        <p><strong>Confidence:</strong> {Array.isArray(output.confidence) ? output.confidence.join(", ") : output.confidence}</p>
        <p><strong>Objects:</strong> {Array.isArray(output.objects) ? output.objects.join(", ") : output.objects}</p>
        <p><strong>State:</strong> {output.state ? "Running" : "Stopped"}</p>
        <p><strong>Gemini Result:</strong> {output.gemini_result}</p>
      </div>

      {output.image && (
        <div className={styles.imageContainer}>
          <canvas ref={canvasRef} className={styles.canvas}></canvas>
        </div>
      )}
    </div>
  );
}
