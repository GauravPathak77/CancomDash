'use client';
import styles from '../homeStyle.module.css';

import CameraSettings from './CameraSettings';
import RTSPSettings from './RTSPSettings';
import ConfSettings from './ConfSettings';
import ObjectSettings from './ObjectSettings';
import HardSettings from './HardSettings';
import ShowOutput from './ShowOutput';
import ChatPage from './ChatPage';
import History from './History';

export default function MainSection({
  selectedComponent,
  username,
  selectedCameraId,
  setSelectedCameraId,
  selectedRTSP,
  setSelectedRTSP,
  selectedConf,
  setSelectedConf,
  selectedObj,
  setSelectedObj,
  selectedROI,
  setSelectedROI,
  showOutput,
  setShowOutput,
  isRunning,
  setIsRunning,
}) {
  const renderComponent = () => {
    switch (selectedComponent) {
      case 'camera':
        return (
          <CameraSettings
            username={username}
            selectedCameraId={selectedCameraId}
            setSelectedCameraId={setSelectedCameraId}
          />
        );
      case 'rtsp':
        return (
          <RTSPSettings
            username={username}
            selectedRTSP={selectedRTSP}
            setSelectedRTSP={setSelectedRTSP}
          />
        );
      case 'conf':
        return (
          <ConfSettings
            username={username}
            selectedConf={selectedConf}
            setSelectedConf={setSelectedConf}
          />
        );
      case 'object':
        return (
          <ObjectSettings
            username={username}
            selectedObj={selectedObj}
            setSelectedObj={setSelectedObj}
          />
        );
      case 'hard':
        return (
          <HardSettings
            username={username}
            isRunning={isRunning}
            setIsRunning={setIsRunning}
            selectedROI={selectedROI}
            setSelectedROI={setSelectedROI}
            showOutput={showOutput}
            setShowOutput={setShowOutput}
          />
        );
      case 'output':
        return <ShowOutput username={username} device_id={'xyz'} />;
      case 'chat':
        return <ChatPage username={username} />;
      case 'history':
        return <History username={username} />;
      default:
        return <ChatPage username={username} />;
    }
  };

  return <main className={styles.mainSection}>{renderComponent()}</main>;
}
