"use client";
import { useEffect, useState } from "react";

export default function History({ username }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchHistory() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/getDataHistory`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
        });

        const data = await res.json();

        if (res.ok && data.success) {
          setHistory(data.data);
        } else {
          setError(data.error || "Failed to fetch history");
        }
      } catch (err) {
        setError("Server error while fetching history");
      } finally {
        setLoading(false);
      }
    }

    if (username) {
      fetchHistory();
    }
  }, [username]);

  if (loading) {
    return <div style={styles.centerText}>Loading history...</div>;
  }

  if (error) {
    return <div style={{ ...styles.centerText, color: "red" }}>{error}</div>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>📜 Data History</h1>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Username</th>
              <th style={styles.th}>Camera ID</th>
              <th style={styles.th}>Objects</th>
              <th style={styles.th}>Confidence</th>
              <th style={styles.th}>Timestamp</th>
              <th style={styles.th}>Image</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan="7" style={styles.noData}>
                  No history found
                </td>
              </tr>
            ) : (
              history.map((item) => (
                <tr key={item.id} style={styles.tr}>
                  <td style={styles.td}>{item.id}</td>
                  <td style={styles.td}>{item.username || "—"}</td>
                  <td style={styles.td}>{item.cameraId || "—"}</td>
                  <td style={styles.td}>{item.objects || "—"}</td>
                  <td style={styles.td}>{item.confidence || "—"}</td>
                  <td style={styles.td}>
                    {new Date(item.timestamp).toLocaleString()}
                  </td>
                  <td style={styles.td}>
                    {item.image ? (
                      <a
                        href={item.image}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={item.image}
                          alt="snapshot"
                          style={styles.image}
                        />
                      </a>
                    ) : (
                      <span style={styles.noImage}>No image</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p style={styles.scrollHint}>Scroll → to view full table</p>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: "#f9fafb",
    height: "80vh",
    padding: "2rem",
    fontFamily: "Inter, sans-serif",
    marginBottom: "4rem",
  },
  title: {
    fontSize: "2rem",
    fontWeight: 600,
    marginBottom: "1.5rem",
    textAlign: "center",
    color: "#1f2937",
  },
  tableWrapper: {
    overflowX: "auto",
    backgroundColor: "#fff",
    borderRadius: "16px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "0.9rem",
    color: "#374151",
  },
  th: {
    textTransform: "uppercase",
    backgroundColor: "#f3f4f6",
    color: "#6b7280",
    fontWeight: 600,
    padding: "12px 16px",
    textAlign: "left",
    position: "sticky",
    top: 0,
  },
  td: {
    padding: "10px 16px",
    borderBottom: "1px solid #e5e7eb",
    verticalAlign: "middle",
  },
  tr: {
    transition: "background-color 0.2s ease",
  },
  noData: {
    textAlign: "center",
    padding: "20px",
    color: "#9ca3af",
    fontStyle: "italic",
  },
  image: {
    width: "48px",
    height: "48px",
    objectFit: "cover",
    borderRadius: "8px",
    border: "1px solid #e5e7eb",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    transition: "transform 0.2s ease",
  },
  noImage: {
    color: "#9ca3af",
    fontStyle: "italic",
  },
  scrollHint: {
    fontSize: "0.75rem",
    color: "#9ca3af",
    marginTop: "0.75rem",
    textAlign: "center",
  },
  centerText: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    color: "#6b7280",
    fontSize: "1rem",
  },
};
