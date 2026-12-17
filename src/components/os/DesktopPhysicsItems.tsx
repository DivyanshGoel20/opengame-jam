import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../../utils/sound';

interface DesktopPhysicsItemsProps {
  cookieSpawnCount: number;
}

interface VecState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const TASKBAR_HEIGHT = 48;
const COOKIE_SIZE = 38;
const KEY_SIZE = 44;

export const DesktopPhysicsItems: React.FC<DesktopPhysicsItemsProps> = ({
  cookieSpawnCount,
}) => {
  const [crowHasKey, setCrowHasKey] = useState(true);
  const [crowHappy, setCrowHappy] = useState(false);
  const [cookieVisible, setCookieVisible] = useState(false);
  const [keyVisible, setKeyVisible] = useState(false);

  // Render positions synced from animation loop
  const [cookiePos, setCookiePos] = useState<VecState>({ x: 400, y: 120, vx: 0, vy: 0 });
  const [keyPos, setKeyPos] = useState<VecState & { angle: number }>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
  });

  // Slingshot aim state for Red Key
  const [aimState, setAimState] = useState<{
    active: boolean;
    anchorX: number;
    anchorY: number;
    pullX: number;
    pullY: number;
  }>({ active: false, anchorX: 0, anchorY: 0, pullX: 0, pullY: 0 });

  const cookieRef = useRef<VecState & { dragging: boolean; lastX: number; lastY: number }>({
    x: 400,
    y: 120,
    vx: 0,
    vy: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const keyRef = useRef<VecState & { angle: number; aiming: boolean }>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    aiming: false,
  });

  const crowHasKeyRef = useRef(true);
  const cookieVisibleRef = useRef(false);
  const keyVisibleRef = useRef(false);

  const getCrowPos = () => ({
    x: window.innerWidth - 78,
    y: 58,
  });

  // Spawn cookie when Accept Cookies is clicked
  useEffect(() => {
    if (cookieSpawnCount === 0) return;
    const startX = Math.max(80, window.innerWidth / 2 - 18);
    const startY = 90;
    cookieRef.current = {
      x: startX,
      y: startY,
      vx: (Math.random() - 0.5) * 3,
      vy: 1,
      dragging: false,
      lastX: startX,
      lastY: startY,
    };
    cookieVisibleRef.current = true;
    setCookieVisible(true);
    setCookiePos({ x: startX, y: startY, vx: 0, vy: 1 });
  }, [cookieSpawnCount]);

  // 60fps physics loop for Cookie + Red Key
  useEffect(() => {
    let rafId = 0;

    const step = () => {
      const floorY = window.innerHeight - TASKBAR_HEIGHT;

      // 1. Cookie physics
      if (cookieVisibleRef.current) {
        const c = cookieRef.current;
        if (!c.dragging) {
          c.vy += 0.55;
          c.x += c.vx;
          c.y += c.vy;

          // Walls
          if (c.x < 0) {
            c.x = 0;
            c.vx *= -0.5;
          } else if (c.x > window.innerWidth - COOKIE_SIZE) {
            c.x = window.innerWidth - COOKIE_SIZE;
            c.vx *= -0.5;
          }

          // Taskbar floor
          if (c.y >= floorY - COOKIE_SIZE) {
            c.y = floorY - COOKIE_SIZE;
            c.vy = Math.abs(c.vy) > 1.5 ? -c.vy * 0.35 : 0;
            c.vx *= 0.88;
          }
        }

        // Check collision with Crow's beak
        if (crowHasKeyRef.current) {
          const crow = getCrowPos();
          const cx = c.x + COOKIE_SIZE / 2;
          const cy = c.y + COOKIE_SIZE / 2;
          const dist = Math.hypot(cx - crow.x, cy - crow.y);
          if (dist < 62) {
            // Crow eats cookie and drops the Red Key!
            sound.playUnlock();
            crowHasKeyRef.current = false;
            setCrowHasKey(false);
            setCrowHappy(true);
            window.setTimeout(() => setCrowHappy(false), 900);

            cookieVisibleRef.current = false;
            c.dragging = false;
            setCookieVisible(false);

            keyRef.current = {
              x: crow.x - 24,
              y: crow.y + 10,
              vx: -2.2,
              vy: -1.5,
              angle: 15,
              aiming: false,
            };
            keyVisibleRef.current = true;
            setKeyVisible(true);
          }
        }

        setCookiePos({ x: c.x, y: c.y, vx: c.vx, vy: c.vy });
      }

      // 2. Red Key physics
      if (keyVisibleRef.current) {
        const k = keyRef.current;
        if (!k.aiming) {
          k.vy += 0.5;
          k.x += k.vx;
          k.y += k.vy;
          k.angle += k.vx * 2.2;

          // Walls
          if (k.x < 0) {
            k.x = 0;
            k.vx = -k.vx * 0.68;
          } else if (k.x > window.innerWidth - KEY_SIZE) {
            k.x = window.innerWidth - KEY_SIZE;
            k.vx = -k.vx * 0.68;
          }

          // Ceiling
          if (k.y < 0) {
            k.y = 0;
            k.vy = -k.vy * 0.65;
          }

          // Taskbar floor
          if (k.y >= floorY - KEY_SIZE) {
            k.y = floorY - KEY_SIZE;
            k.vy = Math.abs(k.vy) > 1.8 ? -k.vy * 0.55 : 0;
            k.vx *= 0.94;
            if (Math.abs(k.vx) < 0.08) k.vx = 0;
          }
        }
        setKeyPos({ x: k.x, y: k.y, vx: k.vx, vy: k.vy, angle: k.angle });
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Cookie Drag Handlers
  const handleCookiePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    sound.playClick();
    const c = cookieRef.current;
    c.dragging = true;
    c.vx = 0;
    c.vy = 0;
    const offsetX = e.clientX - c.x;
    const offsetY = e.clientY - c.y;
    c.lastX = e.clientX;
    c.lastY = e.clientY;

    const onMove = (ev: PointerEvent) => {
      c.vx = (ev.clientX - c.lastX) * 0.6;
      c.vy = (ev.clientY - c.lastY) * 0.6;
      c.lastX = ev.clientX;
      c.lastY = ev.clientY;
      c.x = Math.max(0, Math.min(window.innerWidth - COOKIE_SIZE, ev.clientX - offsetX));
      c.y = Math.max(
        0,
        Math.min(window.innerHeight - TASKBAR_HEIGHT - COOKIE_SIZE, ev.clientY - offsetY)
      );
    };

    const onUp = () => {
      c.dragging = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Red Key Angry Birds Slingshot Handlers
  const handleKeyPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    sound.playClick();
    const k = keyRef.current;
    k.aiming = true;
    k.vx = 0;
    k.vy = 0;

    const anchorX = k.x + KEY_SIZE / 2;
    const anchorY = k.y + KEY_SIZE / 2;

    setAimState({
      active: true,
      anchorX,
      anchorY,
      pullX: e.clientX,
      pullY: e.clientY,
    });

    const onMove = (ev: PointerEvent) => {
      setAimState((prev) => ({
        ...prev,
        pullX: ev.clientX,
        pullY: ev.clientY,
      }));
    };

    const onUp = (ev: PointerEvent) => {
      const dx = anchorX - ev.clientX;
      const dy = anchorY - ev.clientY;
      const maxSpeed = 28;
      const rawVx = dx * 0.24;
      const rawVy = dy * 0.24;
      const mag = Math.hypot(rawVx, rawVy);
      const scale = mag > maxSpeed ? maxSpeed / mag : 1;

      k.vx = rawVx * scale;
      k.vy = rawVy * scale;
      k.aiming = false;
      if (mag > 1.5) sound.playWindowOpen();

      setAimState({ active: false, anchorX: 0, anchorY: 0, pullX: 0, pullY: 0 });
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Compute dotted trajectory preview points when aiming Red Key
  const trajectoryDots: { x: number; y: number }[] = [];
  if (aimState.active) {
    const dx = aimState.anchorX - aimState.pullX;
    const dy = aimState.anchorY - aimState.pullY;
    const maxSpeed = 28;
    const rawVx = dx * 0.24;
    const rawVy = dy * 0.24;
    const mag = Math.hypot(rawVx, rawVy);
    const scale = mag > maxSpeed ? maxSpeed / mag : 1;
    const vx = rawVx * scale;
    const vy = rawVy * scale;

    for (let t = 2; t <= 22; t += 3) {
      trajectoryDots.push({
        x: aimState.anchorX + vx * t,
        y: aimState.anchorY + vy * t + 0.5 * 0.5 * t * t,
      });
    }
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-[9996] overflow-hidden">
      {/* Slingshot Elastic Band & Trajectory Arc */}
      {aimState.active && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <line
            x1={aimState.anchorX}
            y1={aimState.anchorY}
            x2={aimState.pullX}
            y2={aimState.pullY}
            stroke="#ef4444"
            strokeWidth="3"
            strokeDasharray="5 4"
          />
          <circle cx={aimState.anchorX} cy={aimState.anchorY} r="5" fill="#fca5a5" />
          {trajectoryDots.map((pt, i) => (
            <circle
              key={i}
              cx={pt.x}
              cy={pt.y}
              r={Math.max(2, 4.5 - i * 0.35)}
              fill="rgba(255,255,255,0.75)"
            />
          ))}
        </svg>
      )}

      {/* Crow sitting in the top-right corner */}
      <div
        className={`absolute top-4 right-5 pointer-events-auto transition-transform duration-300 ${
          crowHappy ? '-translate-y-2 scale-110' : ''
        }`}
        title={crowHasKey ? 'Crow holding a Red Key' : 'Happy Crow'}
      >
        <svg viewBox="0 0 110 95" className="w-24 h-20 drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]">
          {/* Perch / branch */}
          <path d="M18 82 Q60 76 105 84" stroke="#475569" strokeWidth="5" strokeLinecap="round" fill="none" />
          {/* Feet */}
          <path d="M52 72 L50 80 M64 72 L65 80" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          {/* Tail */}
          <path d="M68 56 L98 70 L92 77 L64 64 Z" fill="#0f172a" />
          {/* Body */}
          <ellipse cx="56" cy="52" rx="22" ry="19" fill="#1e293b" />
          {/* Wing */}
          <path d="M46 42 Q72 40 76 62 Q54 66 44 54 Z" fill="#0f172a" />
          {/* Head */}
          <circle cx="40" cy="32" r="13" fill="#1e293b" />
          {/* Eye */}
          <circle cx="36" cy="30" r="2.6" fill="#f8fafc" />
          <circle cx="35.5" cy="30" r="1.2" fill="#020617" />
          {/* Beak */}
          <path d="M28 31 L14 36 L28 39 Z" fill="#64748b" />

          {/* Red Key held in beak */}
          {crowHasKey && (
            <g transform="translate(2, 34) rotate(-18)">
              <circle cx="8" cy="8" r="5" fill="none" stroke="#ef4444" strokeWidth="2.8" />
              <path d="M13 8 L26 8 M21 8 L21 13 M25 8 L25 12" stroke="#ef4444" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          )}
        </svg>
      </div>

      {/* Physical Cookie */}
      {cookieVisible && (
        <div
          onPointerDown={handleCookiePointerDown}
          style={{
            transform: `translate3d(${cookiePos.x}px, ${cookiePos.y}px, 0)`,
            width: COOKIE_SIZE,
            height: COOKIE_SIZE,
          }}
          className="absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]"
          title="Drag Cookie"
        >
          <svg viewBox="0 0 40 40" className="w-full h-full">
            <circle cx="20" cy="20" r="17" fill="#d97706" stroke="#92400e" strokeWidth="2" />
            <circle cx="13" cy="14" r="2.4" fill="#451a03" />
            <circle cx="25" cy="13" r="2.1" fill="#451a03" />
            <circle cx="20" cy="22" r="2.6" fill="#451a03" />
            <circle cx="13" cy="26" r="2" fill="#451a03" />
            <circle cx="27" cy="25" r="2.3" fill="#451a03" />
          </svg>
        </div>
      )}

      {/* Dropped Red Key (Angry Birds Slingshot!) */}
      {keyVisible && (
        <div
          onPointerDown={handleKeyPointerDown}
          style={{
            transform: `translate3d(${keyPos.x}px, ${keyPos.y}px, 0) rotate(${keyPos.angle}deg)`,
            width: KEY_SIZE,
            height: KEY_SIZE,
          }}
          className="absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing select-none drop-shadow-[0_6px_12px_rgba(239,68,68,0.45)]"
          title="Pull back and release to shoot the Red Key!"
        >
          <svg viewBox="0 0 44 44" className="w-full h-full">
            <circle cx="13" cy="22" r="8" fill="#991b1b" stroke="#ef4444" strokeWidth="3" />
            <circle cx="13" cy="22" r="3" fill="#1e293b" />
            <path
              d="M21 22 L40 22 M32 22 L32 30 M38 22 L38 28"
              stroke="#ef4444"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
