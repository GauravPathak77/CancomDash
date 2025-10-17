'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './homeStyle.module.css';
import Sidebar from './components/Sidebar';
import MainSection from './components/MainSection';

export default function DashboardPage() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedComponent, setSelectedComponent] = useState('');
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [selectedRTSP, setSelectedRTSP] = useState('');
  const [selectedConf, setSelectedConf] = useState('');
  const [selectedObj, setSelectedObj] = useState('');
  const [selectedROI, setSelectedROI] = useState('');
  const [showOutput, setShowOutput] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [firstLoad, setFirstLoad] = useState(true);

  const router = useRouter();

  // 🔹 Validate login
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const validate = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/validate-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      const data = await res.json();
      if (!data.valid) {
        localStorage.removeItem('token');
        router.push('/login');
      } else {
        setUsername(data.username);
        localStorage.setItem('username', data.username);
        setLoading(false);
      }
    };

    validate();
  }, [router]);

  // 🔹 Save user data when running state changes
  useEffect(() => {
    if (firstLoad) {
      setFirstLoad(false);
      return;
    }

    if (username) {
      const saveUserData = async () => {
        await fetch(`${process.env.NEXT_PUBLIC_URL}/setUserData`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username,
            selectedCameraId,
            selectedRTSP,
            selectedConf,
            selectedObj,
            selectedROI,
            state: isRunning,
          }),
        });
      };
      saveUserData();
    }
  }, [isRunning]);

  if (loading) return <p>Checking authentication...</p>;

  return (
    <div className={styles.dashboard}>
      <Sidebar
        username={username}
        onLogout={() => {
          localStorage.removeItem('token');
          localStorage.removeItem('username');
          router.push('/login');
        }}
        onSelect={setSelectedComponent}
      />

      <MainSection
        selectedComponent={selectedComponent}
        username={username}
        selectedCameraId={selectedCameraId}
        setSelectedCameraId={setSelectedCameraId}
        selectedRTSP={selectedRTSP}
        setSelectedRTSP={setSelectedRTSP}
        selectedConf={selectedConf}
        setSelectedConf={setSelectedConf}
        selectedObj={selectedObj}
        setSelectedObj={setSelectedObj}
        selectedROI={selectedROI}
        setSelectedROI={setSelectedROI}
        showOutput={showOutput}
        setShowOutput={setShowOutput}
        isRunning={isRunning}
        setIsRunning={setIsRunning}
      />
    </div>
  );
}
