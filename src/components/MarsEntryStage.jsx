import { useState, useEffect } from "react";
import "./MarsEntryStage.css";
import Mars3DEntry from "./mars3d/Mars3DEntry.jsx";

export default function MarsEntryStage({ onStart, lastResult }) {
  const [beacon, setBeacon] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setBeacon((b) => (b + 1) % 4), 600);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="mars-entry">
      <Mars3DEntry />

      <header className="mars-entry-header">
        <p className="mars-eyebrow">MISSION MARS · STAGE 1 / 3</p>
        <h1 className="mars-entry-title">火星近邻·准备降落</h1>
        <p className="mars-entry-tag">
          你的着陆舱现在正在 <strong>火星轨道</strong> 上。NASA 资料显示下一个适合建基的平原是
          <strong> 乔伊亚平原</strong>。按下下方按钮启动降落序列。
        </p>
      </header>

      <div className="mars-entry-actions">
        <button className="mars-entry-play" onClick={onStart}>
          <span className="mars-entry-play-circle" />
          <span className="mars-entry-play-label">
            <strong>PLAY</strong>
            <small>启动降落序列</small>
          </span>
        </button>
      </div>

      {lastResult === "crashed" && (
        <div className="mars-entry-banner mars-entry-banner--bad">上一次降落在高速下坠毁。再试一次？</div>
      )}
      {lastResult === "success" && (
        <div className="mars-entry-banner mars-entry-banner--good">降落成功，可进入基地建设。</div>
      )}
    </div>
  );
}
