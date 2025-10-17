'use client';
import styles from '../homeStyle.module.css';

export default function Sidebar({ username, onLogout, onSelect }) {
  return (
    <aside className={styles.sidebar}>
      <h2 className={styles.sidebarTitle}>PI Controller</h2>
      <p className={styles.welcome}>Welcome, {username}!</p>

      <nav className={styles.navMenu}>
        <button onClick={() => onSelect('camera')}>Camera Settings</button>
        <button onClick={() => onSelect('rtsp')}>RTSP Settings</button>
        <button onClick={() => onSelect('conf')}>Conf Settings</button>
        <button onClick={() => onSelect('object')}>Object Settings</button>
        <button onClick={() => onSelect('hard')}>Hard Settings</button>
        <button onClick={() => onSelect('output')}>Show Output</button>
        <button onClick={() => onSelect('chat')}>Chat Page</button>
        <button onClick={() => onSelect('history')}>History</button>
      </nav>

      <button className={styles.logoutButton} onClick={onLogout}>
        Logout
      </button>
    </aside>
  );
}
