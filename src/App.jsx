import { useEffect, useRef, useState } from 'react';
import './App.css';

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

const MODES = {
  work: { label: '专注', seconds: WORK_SECONDS, color: '#f38ba8' },
  break: { label: '休息', seconds: BREAK_SECONDS, color: '#a6e3a1' }
};

function format(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function App() {
  const [mode, setMode] = useState('work');
  const [remaining, setRemaining] = useState(MODES.work.seconds);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => r - 1);
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  useEffect(() => {
    if (remaining > 0) return;
    setRunning(false);
    const nextMode = mode === 'work' ? 'break' : 'work';
    const justFinished = MODES[mode].label;
    if (mode === 'work') setCompleted((c) => c + 1);
    setMode(nextMode);
    setRemaining(MODES[nextMode].seconds);
    if (window.pomodoro) {
      window.pomodoro.notify(
        `${justFinished}结束`,
        nextMode === 'work' ? '休息结束,开始下一个番茄!' : '专注完成,放松一下。'
      );
    }
  }, [remaining, mode]);

  const config = MODES[mode];
  const progress = 1 - remaining / config.seconds;

  const toggle = () => setRunning((r) => !r);
  const reset = () => {
    setRunning(false);
    setRemaining(config.seconds);
  };
  const switchMode = (next) => {
    setRunning(false);
    setMode(next);
    setRemaining(MODES[next].seconds);
  };

  return (
    <div className="app" style={{ '--accent': config.color }}>
      <div className="tabs">
        <button
          className={mode === 'work' ? 'active' : ''}
          onClick={() => switchMode('work')}
        >
          专注
        </button>
        <button
          className={mode === 'break' ? 'active' : ''}
          onClick={() => switchMode('break')}
        >
          休息
        </button>
      </div>

      <div className="ring">
        <svg viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="90" className="ring-bg" />
          <circle
            cx="100"
            cy="100"
            r="90"
            className="ring-fg"
            style={{
              strokeDasharray: 2 * Math.PI * 90,
              strokeDashoffset: 2 * Math.PI * 90 * (1 - progress)
            }}
          />
        </svg>
        <div className="time">
          <div className="digits">{format(remaining)}</div>
          <div className="label">{config.label}中</div>
        </div>
      </div>

      <div className="controls">
        <button className="primary" onClick={toggle}>
          {running ? '暂停' : '开始'}
        </button>
        <button className="ghost" onClick={reset}>
          重置
        </button>
      </div>

      <div className="footer">今日完成 {completed} 个番茄</div>
    </div>
  );
}
