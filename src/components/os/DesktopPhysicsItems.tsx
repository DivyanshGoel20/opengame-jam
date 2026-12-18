import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../../utils/sound';

interface DesktopPhysicsItemsProps {
  cookieSpawnCount: number;
  crowHasKey: boolean;
  diaryUnlocked: boolean;
  onCrowDropKey: () => void;
  onUnlockDiary: () => void;
}

interface VecState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Crumb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

const TASKBAR_HEIGHT = 48;
const COOKIE_SIZE = 42;
const KEY_SIZE = 48;
const KEY_GRAVITY = 0.48;
const MAX_PULL = 140;

/**
 * How far the pointer can pull from the anchor towards (dx, dy) before it meets
 * the edge of the game. In fullscreen the pointer stops at that edge, and the key
 * rests right beside it, so this distance has to count as a full-strength pull.
 */
const pullReach = (anchorX: number, anchorY: number, dx: number, dy: number) => {
  const dist = Math.hypot(dx, dy);
  if (dist === 0) return MAX_PULL;
  const roomX = dx > 0 ? window.innerWidth - 2 - anchorX : anchorX - 2;
  const roomY = dy > 0 ? window.innerHeight - 2 - anchorY : anchorY - 2;
  const toEdge = Math.min(
    dx === 0 ? Infinity : (roomX * dist) / Math.abs(dx),
    dy === 0 ? Infinity : (roomY * dist) / Math.abs(dy)
  );
  return Math.max(20, Math.min(MAX_PULL, toEdge));
};

/** Launch velocity for a pull. Full strength always clears the top of the screen. */
const launchVelocity = (anchorX: number, anchorY: number, pullX: number, pullY: number) => {
  const dx = anchorX - pullX;
  const dy = anchorY - pullY;
  const maxSpeed = Math.max(28, Math.sqrt(2 * KEY_GRAVITY * window.innerHeight) * 1.08);
  const scale = maxSpeed / pullReach(anchorX, anchorY, -dx, -dy);
  return { vx: dx * scale, vy: dy * scale };
};

export const DesktopPhysicsItems: React.FC<DesktopPhysicsItemsProps> = ({
  cookieSpawnCount,
  crowHasKey,
  diaryUnlocked,
  onCrowDropKey,
  onUnlockDiary,
}) => {
  const [eatingStage, setEatingStage] = useState<number>(0); // 0 = not eating, 1..4 = bites
  const [flapPhase, setFlapPhase] = useState<number>(0); // 0 = idle, 1..4 = wing flaps
  const [cookieVisible, setCookieVisible] = useState(false);
  const [keyVisible, setKeyVisible] = useState(() => !crowHasKey && !diaryUnlocked);
  const [crumbs, setCrumbs] = useState<Crumb[]>([]);

  const [cookiePos, setCookiePos] = useState<VecState>({ x: 400, y: 120, vx: 0, vy: 0 });
  const [keyPos, setKeyPos] = useState<VecState & { angle: number }>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
  });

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
    x: typeof window !== 'undefined' ? window.innerWidth - 110 : 500,
    y: typeof window !== 'undefined' ? window.innerHeight - TASKBAR_HEIGHT - KEY_SIZE : 400,
    vx: 0,
    vy: 0,
    angle: 0,
    aiming: false,
  });

  const crumbsRef = useRef<Crumb[]>([]);
  const crowHasKeyRef = useRef(crowHasKey);
  const cookieVisibleRef = useRef(false);
  const keyVisibleRef = useRef(!crowHasKey && !diaryUnlocked);
  const diaryUnlockedRef = useRef(diaryUnlocked);
  const onCrowDropKeyRef = useRef(onCrowDropKey);
  const onUnlockDiaryRef = useRef(onUnlockDiary);

  useEffect(() => {
    crowHasKeyRef.current = crowHasKey;
    if (!crowHasKey && !diaryUnlocked && !keyVisibleRef.current) {
      keyRef.current = {
        x: window.innerWidth - 110,
        y: window.innerHeight - TASKBAR_HEIGHT - KEY_SIZE,
        vx: 0,
        vy: 0,
        angle: 0,
        aiming: false,
      };
      keyVisibleRef.current = true;
      setKeyVisible(true);
    } else if (crowHasKey) {
      keyVisibleRef.current = false;
      setKeyVisible(false);
    }
  }, [crowHasKey, diaryUnlocked]);

  useEffect(() => {
    diaryUnlockedRef.current = diaryUnlocked;
    if (diaryUnlocked) {
      keyVisibleRef.current = false;
      setKeyVisible(false);
    }
  }, [diaryUnlocked]);

  useEffect(() => {
    onCrowDropKeyRef.current = onCrowDropKey;
  }, [onCrowDropKey]);

  useEffect(() => {
    onUnlockDiaryRef.current = onUnlockDiary;
  }, [onUnlockDiary]);

  const getCrowBeakPos = () => ({
    x: window.innerWidth - 96,
    y: 56,
  });

  useEffect(() => {
    if (cookieSpawnCount === 0) return;
    const startX = Math.max(80, window.innerWidth / 2 - COOKIE_SIZE / 2);
    const startY = 84;
    cookieRef.current = {
      x: startX,
      y: startY,
      vx: (Math.random() - 0.5) * 2.5,
      vy: 1,
      dragging: false,
      lastX: startX,
      lastY: startY,
    };
    cookieVisibleRef.current = true;
    setCookieVisible(true);
    setCookiePos({ x: startX, y: startY, vx: 0, vy: 1 });
  }, [cookieSpawnCount]);

  useEffect(() => {
    let rafId = 0;

    const spawnCrumbs = (bx: number, by: number, count: number) => {
      for (let i = 0; i < count; i++) {
        crumbsRef.current.push({
          id: Date.now() + Math.random() + i,
          x: bx + (Math.random() - 0.5) * 10,
          y: by + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 3,
          vy: -Math.random() * 2,
          life: 1,
        });
      }
    };

    const step = () => {
      const floorY = window.innerHeight - TASKBAR_HEIGHT;

      // 1. Cookie physics
      if (cookieVisibleRef.current) {
        const c = cookieRef.current;
        if (!c.dragging) {
          c.vy += 0.55;
          c.x += c.vx;
          c.y += c.vy;

          if (c.x < 0) {
            c.x = 0;
            c.vx *= -0.45;
          } else if (c.x > window.innerWidth - COOKIE_SIZE) {
            c.x = window.innerWidth - COOKIE_SIZE;
            c.vx *= -0.45;
          }

          if (c.y >= floorY - COOKIE_SIZE) {
            c.y = floorY - COOKIE_SIZE;
            c.vy = Math.abs(c.vy) > 1.4 ? -c.vy * 0.3 : 0;
            c.vx *= 0.86;
          }
        }

        // Check collision with Crow's beak
        if (crowHasKeyRef.current) {
          const beak = getCrowBeakPos();
          const cx = c.x + COOKIE_SIZE / 2;
          const cy = c.y + COOKIE_SIZE / 2;
          const dist = Math.hypot(cx - beak.x, cy - beak.y);
          if (dist < 64) {
            // Crow grabs cookie & drops Red Key, then eats cookie slowly in 4 bites
            crowHasKeyRef.current = false;
            onCrowDropKeyRef.current();
            cookieVisibleRef.current = false;
            c.dragging = false;
            setCookieVisible(false);

            // Drop key from beak
            keyRef.current = {
              x: beak.x - 16,
              y: beak.y + 8,
              vx: -2.0,
              vy: -1.0,
              angle: 0,
              aiming: false,
            };
            keyVisibleRef.current = true;
            setKeyVisible(true);
            sound.playUnlock();

            // Slow 4-bite eating sequence (~1.8s total)
            setEatingStage(1);
            spawnCrumbs(beak.x, beak.y + 6, 4);
            window.setTimeout(() => {
              sound.playKeyTick();
              setEatingStage(2);
              spawnCrumbs(beak.x, beak.y + 6, 4);
            }, 450);
            window.setTimeout(() => {
              sound.playKeyTick();
              setEatingStage(3);
              spawnCrumbs(beak.x, beak.y + 6, 3);
            }, 900);
            window.setTimeout(() => {
              sound.playKeyTick();
              setEatingStage(4);
              spawnCrumbs(beak.x, beak.y + 6, 3);
            }, 1350);
            window.setTimeout(() => {
              setEatingStage(0);
            }, 1800);
          }
        }

        setCookiePos({ x: c.x, y: c.y, vx: c.vx, vy: c.vy });
      }

      // 2. Crumb particles
      if (crumbsRef.current.length > 0) {
        crumbsRef.current = crumbsRef.current
          .map((cr) => ({
            ...cr,
            x: cr.x + cr.vx,
            y: cr.y + cr.vy,
            vy: cr.vy + 0.25,
            life: cr.life - 0.025,
          }))
          .filter((cr) => cr.life > 0 && cr.y < floorY);
        setCrumbs([...crumbsRef.current]);
      }

      // 3. Smooth, non-janky Red Key physics
      if (keyVisibleRef.current) {
        const k = keyRef.current;
        if (!k.aiming) {
          k.vy += KEY_GRAVITY;
          k.vx *= 0.994; // subtle air drag
          k.x += k.vx;
          k.y += k.vy;

          // Smooth velocity-aligned tilt instead of wild ragdoll spinning
          const speed = Math.hypot(k.vx, k.vy);
          if (speed > 0.6) {
            const targetAngle = Math.max(-35, Math.min(35, k.vx * 1.8));
            k.angle += (targetAngle - k.angle) * 0.2;
          } else {
            k.angle += (0 - k.angle) * 0.25;
          }

          if (k.x < 4) {
            k.x = 4;
            k.vx = Math.abs(k.vx) * 0.62;
          } else if (k.x > window.innerWidth - KEY_SIZE - 4) {
            k.x = window.innerWidth - KEY_SIZE - 4;
            k.vx = -Math.abs(k.vx) * 0.62;
          }

          if (k.y < 4) {
            k.y = 4;
            k.vy = Math.abs(k.vy) * 0.6;
          }

          if (k.y >= floorY - KEY_SIZE) {
            k.y = floorY - KEY_SIZE;
            if (Math.abs(k.vy) > 2.2) {
              k.vy = -k.vy * 0.45;
            } else {
              k.vy = 0;
            }
            k.vx *= 0.88;
            if (Math.abs(k.vx) < 0.12) k.vx = 0;
          }

          // Check collision with Personal Diary Red Padlock
          if (!diaryUnlockedRef.current) {
            const lockEl = document.querySelector('[data-diary-lock="true"]');
            if (lockEl) {
              const rect = lockEl.getBoundingClientRect();
              const kx = k.x + KEY_SIZE / 2;
              const ky = k.y + KEY_SIZE / 2;
              if (
                kx >= rect.left - 16 &&
                kx <= rect.right + 16 &&
                ky >= rect.top - 16 &&
                ky <= rect.bottom + 16
              ) {
                sound.playUnlock();
                keyVisibleRef.current = false;
                setKeyVisible(false);
                onUnlockDiaryRef.current();
              }
            }
          }
        }
        setKeyPos({ x: k.x, y: k.y, vx: k.vx, vy: k.vy, angle: k.angle });
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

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
      c.vx = Math.max(-18, Math.min(18, (ev.clientX - c.lastX) * 0.55));
      c.vy = Math.max(-18, Math.min(18, (ev.clientY - c.lastY) * 0.55));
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

  const handleKeyPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    sound.playClick();
    const k = keyRef.current;
    k.aiming = true;
    k.vx = 0;
    k.vy = 0;

    const anchorX = k.x + KEY_SIZE / 2;
    const anchorY = k.y + KEY_SIZE / 2;

    const clampPull = (px: number, py: number) => {
      const dx = px - anchorX;
      const dy = py - anchorY;
      const dist = Math.hypot(dx, dy);
      const maxPull = pullReach(anchorX, anchorY, dx, dy);
      if (dist <= maxPull) return { x: px, y: py };
      return {
        x: anchorX + (dx / dist) * maxPull,
        y: anchorY + (dy / dist) * maxPull,
      };
    };

    const initial = clampPull(e.clientX, e.clientY);
    setAimState({
      active: true,
      anchorX,
      anchorY,
      pullX: initial.x,
      pullY: initial.y,
    });

    const onMove = (ev: PointerEvent) => {
      const clamped = clampPull(ev.clientX, ev.clientY);
      // Slight visual pullback on the key itself
      k.x = anchorX - KEY_SIZE / 2 + (clamped.x - anchorX) * 0.25;
      k.y = anchorY - KEY_SIZE / 2 + (clamped.y - anchorY) * 0.25;
      k.angle = Math.atan2(anchorY - clamped.y, anchorX - clamped.x) * (180 / Math.PI) * 0.25;

      setAimState((prev) => ({
        ...prev,
        pullX: clamped.x,
        pullY: clamped.y,
      }));
    };

    const onUp = (ev: PointerEvent) => {
      const clamped = clampPull(ev.clientX, ev.clientY);
      const dx = anchorX - clamped.x;
      const dy = anchorY - clamped.y;
      const dist = Math.hypot(dx, dy);

      k.x = anchorX - KEY_SIZE / 2;
      k.y = anchorY - KEY_SIZE / 2;

      if (dist > 10) {
        const launch = launchVelocity(anchorX, anchorY, clamped.x, clamped.y);
        k.vx = launch.vx;
        k.vy = launch.vy;
        sound.playWindowOpen();
      }
      k.aiming = false;

      setAimState({ active: false, anchorX: 0, anchorY: 0, pullX: 0, pullY: 0 });
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Trajectory preview dots
  const trajectoryDots: { x: number; y: number }[] = [];
  if (aimState.active) {
    const { vx, vy } = launchVelocity(
      aimState.anchorX,
      aimState.anchorY,
      aimState.pullX,
      aimState.pullY
    );
    for (let t = 2; t <= 20; t += 3) {
      trajectoryDots.push({
        x: aimState.anchorX + vx * t,
        y: aimState.anchorY + vy * t + 0.5 * KEY_GRAVITY * t * t,
      });
    }
  }

  const handleCrowClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playCrowCaw();
    setFlapPhase(1);
    window.setTimeout(() => setFlapPhase(2), 140);
    window.setTimeout(() => setFlapPhase(3), 280);
    window.setTimeout(() => setFlapPhase(4), 420);
    window.setTimeout(() => setFlapPhase(0), 580);
  };

  return (
    <>
      {/* Crow perched on Desktop ONLY (sits behind open app windows) */}
      <div className="fixed inset-0 pointer-events-none z-[5] overflow-hidden">
        {/* Subtle moonlight halo so the dark crow stands out cleanly against the dark corner */}
        <div
          className="absolute -top-6 -right-6 w-48 h-44 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(148,163,184,0.22) 0%, rgba(56,189,248,0.10) 45%, transparent 72%)',
          }}
        />

        <div
          onClick={handleCrowClick}
          className={`absolute top-3 right-5 pointer-events-auto cursor-pointer transition-transform duration-150 ${
            eatingStage % 2 === 1 ? 'rotate-[-4deg] translate-y-0.5' : ''
          } ${flapPhase === 1 || flapPhase === 3 ? '-translate-y-1.5' : ''}`}
        >
          <svg viewBox="0 0 130 110" className="w-28 h-24 drop-shadow-[0_4px_14px_rgba(148,163,184,0.3)]">
            <defs>
              <linearGradient id="crowBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="35%" stopColor="#273244" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="crowWing" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="50%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#090d16" />
              </linearGradient>
            </defs>

            <path d="M22 92 Q72 86 126 95" stroke="#5c4433" strokeWidth="6" strokeLinecap="round" fill="none" />
            <path d="M22 90 Q72 84 126 93" stroke="#8c6d53" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M62 81 L59 90 M66 81 L64 90 M74 80 L73 90 M78 80 L78 90" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M78 62 L116 78 L112 83 L74 68 Z" fill="#1e293b" stroke="#475569" strokeWidth="0.6" />
            <path d="M76 66 L111 85 L105 88 L72 70 Z" fill="#0f172a" stroke="#334155" strokeWidth="0.6" />

            {/* Body with crisp rim highlight */}
            <path
              d="M40 44 C42 28, 72 32, 86 58 C90 68, 78 82, 60 81 C44 80, 38 62, 40 44 Z"
              fill="url(#crowBody)"
              stroke="#64748b"
              strokeWidth="0.9"
            />

            {/* Animated Flapping Wing */}
            <g
              style={{
                transformOrigin: '54px 48px',
                transform:
                  flapPhase === 1 || flapPhase === 3
                    ? 'rotate(-34deg) translateY(-6px)'
                    : flapPhase === 2 || flapPhase === 4
                    ? 'rotate(10deg)'
                    : 'rotate(0deg)',
                transition: 'transform 120ms ease-out',
              }}
            >
              <path
                d="M52 44 C70 40, 88 52, 92 72 C74 75, 56 68, 50 56 Z"
                fill="url(#crowWing)"
                stroke="#94a3b8"
                strokeWidth="0.9"
              />
              <path d="M58 52 L84 64 M56 58 L80 69" stroke="#64748b" strokeWidth="1" opacity="0.65" />
            </g>

            {/* Head */}
            <circle cx="44" cy="32" r="14" fill="url(#crowBody)" stroke="#64748b" strokeWidth="0.8" />
            <circle cx="39" cy="29.5" r="3" fill="#020617" />
            <circle cx="38" cy="28.5" r="1.2" fill="#ffffff" />
            <path
              d={eatingStage % 2 === 1 || flapPhase > 0 ? 'M31 27 L11 31 L31 34 Z' : 'M31 29 L12 34 L31 36 Z'}
              fill="#64748b"
            />
            <path
              d={eatingStage % 2 === 1 || flapPhase > 0 ? 'M31 36 L14 40 L31 41 Z' : 'M31 35 L15 36 L31 39 Z'}
              fill="#475569"
            />

            {crowHasKey && (
              <g transform="translate(0, 34) rotate(-14)">
                <circle cx="9" cy="8" r="5.5" fill="#7f1d1d" stroke="#ef4444" strokeWidth="2.5" />
                <path d="M14.5 8 L28 8 M22 8 L22 13 M26 8 L26 12" stroke="#ef4444" strokeWidth="2.6" strokeLinecap="round" />
              </g>
            )}

            {eatingStage > 0 && (
              <g transform={`translate(4, 24) scale(${1 - (eatingStage - 1) * 0.22})`}>
                <circle cx="12" cy="12" r="10" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
                <circle cx="9" cy="9" r="1.8" fill="#451a03" />
                <circle cx="15" cy="13" r="1.6" fill="#451a03" />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Interactive Cookie, Crumbs & Red Key layer */}
      <div className="fixed inset-0 pointer-events-none z-[9996] overflow-hidden">
      {/* Slingshot Line & Arc */}
      {aimState.active && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <line
            x1={aimState.anchorX}
            y1={aimState.anchorY}
            x2={aimState.pullX}
            y2={aimState.pullY}
            stroke="#ef4444"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx={aimState.anchorX} cy={aimState.anchorY} r="4" fill="#fca5a5" />
          {trajectoryDots.map((pt, i) => (
            <circle
              key={i}
              cx={pt.x}
              cy={pt.y}
              r={Math.max(1.8, 4 - i * 0.35)}
              fill="rgba(255,255,255,0.8)"
            />
          ))}
        </svg>
      )}

      {/* Falling Cookie Crumbs */}
      {crumbs.map((cr) => (
        <div
          key={cr.id}
          style={{
            transform: `translate3d(${cr.x}px, ${cr.y}px, 0)`,
            opacity: cr.life,
          }}
          className="absolute top-0 left-0 w-1.5 h-1.5 rounded-full bg-amber-600 pointer-events-none"
        />
      ))}

      {/* Realistic Chocolate-Chip Cookie */}
      {cookieVisible && (
        <div
          onPointerDown={handleCookiePointerDown}
          style={{
            transform: `translate3d(${cookiePos.x}px, ${cookiePos.y}px, 0)`,
            width: COOKIE_SIZE,
            height: COOKIE_SIZE,
          }}
          className="absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing select-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
        >
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <defs>
              <radialGradient id="cookieBase" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#eab308" />
                <stop offset="55%" stopColor="#b45309" />
                <stop offset="100%" stopColor="#78350f" />
              </radialGradient>
            </defs>
            <path
              d="M24 3 C35 3, 44 11, 45 23 C45 35, 36 44, 24 45 C12 45, 4 36, 3 24 C3 12, 12 4, 24 3 Z"
              fill="url(#cookieBase)"
              stroke="#713f12"
              strokeWidth="1.5"
            />
            <circle cx="16" cy="16" r="3" fill="#3b1806" />
            <circle cx="30" cy="14" r="2.6" fill="#3b1806" />
            <circle cx="24" cy="25" r="3.2" fill="#3b1806" />
            <circle cx="14" cy="30" r="2.5" fill="#3b1806" />
            <circle cx="33" cy="31" r="2.9" fill="#3b1806" />
            <circle cx="22" cy="37" r="2" fill="#3b1806" />
            <circle cx="20" cy="12" r="1.2" fill="#fef08a" opacity="0.35" />
          </svg>
        </div>
      )}

      {/* Dropped Red Key */}
      {keyVisible && (
        <div
          onPointerDown={handleKeyPointerDown}
          style={{
            transform: `translate3d(${keyPos.x}px, ${keyPos.y}px, 0) rotate(${keyPos.angle}deg)`,
            width: KEY_SIZE,
            height: KEY_SIZE,
          }}
          className="absolute top-0 left-0 pointer-events-auto cursor-grab active:cursor-grabbing select-none drop-shadow-[0_6px_12px_rgba(239,68,68,0.45)]"
        >
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <defs>
              <linearGradient id="redKeyGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f87171" />
                <stop offset="60%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#7f1d1d" />
              </linearGradient>
            </defs>
            <circle cx="14" cy="24" r="9" fill="#450a0a" stroke="url(#redKeyGrad)" strokeWidth="3.5" />
            <circle cx="14" cy="24" r="3" fill="#0f172a" />
            <path
              d="M23 24 L43 24 M34 24 L34 32 M40 24 L40 30"
              stroke="url(#redKeyGrad)"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}
      </div>
    </>
  );
};
