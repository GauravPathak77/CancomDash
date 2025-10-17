"use client";

import { useRef, useEffect, useState } from "react";
import styles from "../VideoPlayer.module.css";

export default function VideoPlayer({ url, onClose }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const togglePlay = () => {
    if (!videoRef.current) return;

    if (playing) {
      videoRef.current.pause();
      setPlaying(false);
    } else {
      videoRef.current.play();
      setPlaying(true);
    }
  };

  useEffect(() => {
    return () => {
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    };
  }, []);

  return (
    <div className={styles.videoContainer}>
      <h4>Camera Feed</h4>
      <video
        ref={videoRef}
        src={url}
        controls
        className={styles.videoPlayer}
        autoPlay
      />
      <div className={styles.videoControls}>
        <button onClick={togglePlay}>{playing ? "Pause" : "Play"}</button>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
