import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal,
  MessageSquareCode,
  FileCode2,
  PlaySquare,
  Users,
  CalendarClock,
  Plus,
  User,
  Hash,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router';
import { createRoomApi, joinChatApi } from '../services/RoomService';
import useChatContext from '../context/ChatContext';

const THEMES = {
  cyan: {
    label: 'Slate + Cyan',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.16)',
    btnGradient: 'linear-gradient(90deg, #334155 0%, #0284C7 55%, #38BDF8 100%)',
    shadow: '0 8px 24px -4px rgba(56, 189, 248, 0.38)',
    stroke: '#38BDF8',
  },
  violet: {
    label: 'Slate + Violet',
    accent: '#e18deb',
    accentSoft: 'rgba(167, 139, 250, 0.16)',
    btnGradient: 'linear-gradient(90deg, #374151 0%, #6D28D9 55%, #A78BFA 100%)',
    shadow: '0 8px 24px -4px rgba(167, 139, 250, 0.38)',
    stroke: '#A78BFA',
  },
  mono: {
    label: 'Pure Gray',
    accent: '#E5E7EB',
    accentSoft: 'rgba(229, 231, 235, 0.12)',
    btnGradient: 'linear-gradient(90deg, #1F2937 0%, #4B5563 55%, #9CA3AF 100%)',
    shadow: '0 8px 24px -4px rgba(255, 255, 255, 0.15)',
    stroke: '#D1D5DB',
  },
};

const DOCK_ITEMS = [
  { id: 'chat', label: 'Chat', icon: MessageSquareCode, desc: 'Real-time dev rooms & pair-debugging channels.' },
  { id: 'devlogs', label: 'DevLogs', icon: FileCode2, desc: 'Markdown architecture notes & post-mortems.' },
  { id: 'clips', label: 'Clips', icon: PlaySquare, desc: '60-second UI demos, terminal tricks & anime edits.' },
  { id: 'guilds', label: 'Guilds', icon: Users, desc: 'Squads for Java, React, Rust, AI & Open Source.' },
  { id: 'hackathons', label: 'Events', icon: CalendarClock, desc: 'Weekend game jams, CTFs & code sprints.' },
  { id: 'more', label: '+ More', icon: Plus, desc: 'Dotfiles showcase, API playground & job board.' },
];

export default function RialzLoginPage() {
  const [themeKey, setThemeKey] = useState('cyan');
  const [isCreateMode, setIsCreateMode] = useState(false);
  const [detail, setDetail] = useState({ groupId: '', userName: '' });
  const [errors, setErrors] = useState({ groupId: '', userName: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeDock, setActiveDock] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  const canvasRef = useRef(null);
  const theme = THEMES[themeKey];
  const navigate = useNavigate();
  const { setGroupId, setCurrentUser, setConnected } = useChatContext();

  const triggerToast = (message) => {
    setToastMsg(message);
    setTimeout(() => {
      setToastMsg((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const handleFormInputChange = (event) => {
    const { name, value } = event.target;
    setDetail((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const newErrors = {
      groupId: detail.groupId.trim() === '' ? 'Team ID is required' : '',
      userName: detail.userName.trim() === '' ? 'Name is required' : '',
    };
    setErrors(newErrors);
    if (newErrors.groupId || newErrors.userName) {
      const msg = 'Please fill all required fields.';
      toast.error(msg);
      triggerToast(msg);
      return false;
    }
    return true;
  };

  const joinChat = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const group = await joinChatApi(detail);
      const successMsg = 'Joined team successfully';
      toast.success(successMsg);
      triggerToast(successMsg);
      setCurrentUser(detail.userName);
      setGroupId(group.groupId);
      setConnected(true);
      navigate('/chat');
    } catch (error) {
      const errMsg =
        error?.status === 400
          ? error.response?.data || 'Bad Request'
          : 'Error joining team';
      toast.error(errMsg);
      triggerToast(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const createGroup = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      const response = await createRoomApi(detail);
      const successMsg = 'Team created successfully';
      toast.success(successMsg);
      triggerToast(successMsg);
      setCurrentUser(detail.userName);
      setGroupId(response.groupId);
      setConnected(true);
      navigate('/chat');
    } catch (error) {
      const errMsg =
        error?.status === 400 ? 'Team already exists!' : 'Error creating team';
      toast.error(errMsg);
      triggerToast(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isCreateMode) {
      await createGroup();
    } else {
      await joinChat();
    }
  };

  // Procedural Monochrome Anime Floating Citadel Background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let time = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.5,
      speedY: -(Math.random() * 0.25 + 0.08),
      alpha: Math.random() * 0.45 + 0.1,
    }));

    const drawCitadel = (t) => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.48;
      const cy = h * 0.53 + Math.sin(t * 0.8) * 6;

      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#161B24');
      skyGrad.addColorStop(0.42, '#262F3F');
      skyGrad.addColorStop(0.72, '#3B475C');
      skyGrad.addColorStop(1, '#181E29');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      const aura = ctx.createRadialGradient(cx, cy - 20, 15, cx, cy - 20, w * 0.42);
      aura.addColorStop(0, 'rgba(226, 232, 240, 0.28)');
      aura.addColorStop(0.45, theme.accentSoft);
      aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy - 60);
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(i * 140 - 45, -h * 0.6);
        ctx.lineTo(i * 140 + 45, -h * 0.6);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const drawCloudLayer = (baseY, amp, color, speed) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w + 40; x += 35) {
          const wave =
            Math.sin(x * 0.005 + t * speed) * amp +
            Math.cos(x * 0.012 - t * speed) * (amp * 0.45);
          ctx.lineTo(x, baseY + wave);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      };
      drawCloudLayer(h * 0.68, 24, 'rgba(51, 65, 85, 0.55)', 0.15);
      drawCloudLayer(h * 0.78, 18, 'rgba(30, 41, 59, 0.78)', -0.1);
      drawCloudLayer(h * 0.88, 14, 'rgba(15, 23, 42, 0.92)', 0.08);

      const drawIsland = (ix, iy, iw, ih) => {
        ctx.save();
        ctx.translate(ix, iy);

        const rockGrad = ctx.createLinearGradient(0, 0, 0, ih);
        rockGrad.addColorStop(0, '#475569');
        rockGrad.addColorStop(0.45, '#273142');
        rockGrad.addColorStop(1, '#111622');
        ctx.fillStyle = rockGrad;

        ctx.beginPath();
        ctx.moveTo(-iw * 0.5, 0);
        ctx.lineTo(iw * 0.5, 0);
        ctx.lineTo(iw * 0.36, ih * 0.45);
        ctx.lineTo(iw * 0.14, ih * 0.78);
        ctx.lineTo(0, ih);
        ctx.lineTo(-iw * 0.18, ih * 0.72);
        ctx.lineTo(-iw * 0.38, ih * 0.42);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(-iw * 0.5, -3, iw, 4);
        ctx.restore();
      };

      const leftY = cy - 135 + Math.cos(t * 0.9) * 6;
      drawIsland(cx - 185, leftY, 85, 62);
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - 202, leftY - 40, 16, 37);
      ctx.fillRect(cx - 180, leftY - 26, 14, 23);

      const topY = cy - 210 + Math.sin(t * 0.7 + 1) * 7;
      drawIsland(cx + 25, topY, 140, 82);
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - 12, topY - 52, 24, 49);
      ctx.fillRect(cx + 18, topY - 36, 20, 33);

      drawIsland(cx, cy + 48, 320, 175);

      const towers = [
        { dx: -112, w: 34, h: 86, col: '#293345' },
        { dx: -72, w: 42, h: 132, col: '#334155' },
        { dx: -24, w: 48, h: 196, col: '#3E4E66' },
        { dx: 28, w: 40, h: 142, col: '#313E52' },
        { dx: 74, w: 34, h: 92, col: '#263040' },
      ];

      towers.forEach((tw) => {
        const tx = cx + tw.dx;
        const ty = cy + 45 - tw.h;

        ctx.fillStyle = tw.col;
        ctx.fillRect(tx, ty, tw.w, tw.h);

        ctx.fillStyle = 'rgba(241, 245, 249, 0.28)';
        ctx.fillRect(tx, ty, 2.5, tw.h);

        ctx.fillStyle = theme.accent;
        for (let wy = ty + 14; wy < cy + 34; wy += 14) {
          ctx.globalAlpha = 0.72;
          ctx.fillRect(tx + 8, wy, tw.w - 16, 2.5);
        }
        ctx.globalAlpha = 1;
      });

      const spireX = cx;
      const spireTop = cy + 45 - 245;
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(spireX, cy + 45 - 196);
      ctx.lineTo(spireX, spireTop);
      ctx.stroke();

      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(spireX, spireTop, 4 + pulse * 2, 0, Math.PI * 2);
      ctx.fill();

      particles.forEach((p) => {
        p.y += p.speedY;
        if (p.y < 0) p.y = h;
        ctx.fillStyle = `rgba(241, 245, 249, ${p.alpha + 0.2})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const render = () => {
      time += 0.016;
      drawCitadel(time);
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [theme.accent, theme.accentSoft]);

  return (
    // <div className="relative min-h-screen w-full overflow-hidden bg-[#0e1014] text-gray-100 select-none flex flex-col justify-between">
     <div>
      {/* <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 h-full w-full z-0"
      /> */}

      <div
        className="pointer-events-none fixed inset-0 z-0"
        // style={{
        //   background:
        //     'radial-gradient(circle at 50% 50%, transparent 35%, rgba(10, 12, 16, 0.72) 100%)',
        // }}
        style={{
  backgroundImage: "url('/public/martians.png')",
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
  backgroundAttachment: 'fixed',
}}
      />

      {/* TOP BAR */}
      <header className="relative z-20 flex items-center justify-between px-6 sm:px-12 pt-6 pb-2">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 backdrop-blur-md shadow-lg"
            style={{ boxShadow: `0 0 20px ${theme.accentSoft}` }}
          >
            <Terminal className="h-5 w-5" style={{ color: theme.accent }} />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-hero text-2xl font-extrabold tracking-tight text-white">
              Rialz
            </span>
            <span className="font-mono-code text-[11px] uppercase tracking-widest text-gray-400">
              {/* .alien */}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <nav className="hidden lg:flex items-center gap-3 text-sm font-medium text-gray-300" style={{ color: theme.accent }}>
            <a href="#channels" onClick={(e) => e.preventDefault()} className="hover:text-white transition">
              Channels
            </a>
            <span className="text-gray-600">•</span>
            <a href="#snippets" onClick={(e) => e.preventDefault()} className="hover:text-white transition">
              Snippets
            </a>
            <span className="text-gray-600">•</span>
            <a href="#streams" onClick={(e) => e.preventDefault()} className="hover:text-white transition">
              Streams
            </a>
            <span className="text-gray-600">•</span>
            <a href="#explore" onClick={(e) => e.preventDefault()} className="hover:text-white transition">
              Explore
            </a>
          </nav>

          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-2.5 py-1.5 backdrop-blur-md">
            {Object.entries(THEMES).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => setThemeKey(key)}
                title={item.label}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                  themeKey === key
                    ? 'bg-white/15 text-white shadow-sm'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: item.accent }}
                />
                <span className="hidden sm:inline">{item.label.split(' ')[2] || 'Gray'}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* MAIN SIDE-BY-SIDE SPLIT CONTENT */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col sm:flex-row items-center justify-between gap-8 px-6 sm:px-12 py-6">
        {/* LEFT SIDE */}
        <div className="flex flex-col justify-between self-stretch py-4 sm:py-8 max-w-md lg:max-w-lg">
          <div className="my-auto">
            <div className="relative inline-block -rotate-3 transform">
              <Sparkles
                className="absolute -right-8 -top-5 h-7 w-7 animate-pulse"
                style={{ color: theme.accent }}
              />

              <h1 className="font-hero text-5xl sm:text-6xl lg:text-[68px] font-extrabold leading-[1.03] tracking-tight text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
                Create.
                <br />
                Connect.
                <br />
                Belong.
              </h1>

              <svg
                className="mt-2 w-48 sm:w-56"
                viewBox="0 0 220 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3 10.5C58 4.2 152 2.8 217 8.5"
                  stroke={theme.stroke}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <p className="mt-6 text-base sm:text-lg font-medium leading-relaxed text-gray-300/95">
              Martian? Beyond Earth.
              <br />
              <span className="text-gray-400">It’s your developer guild.</span>
            </p>

            {activeDock && (
              <div className="mt-5 inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-xs text-gray-300 backdrop-blur-md">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
                <span>
                  <strong className="text-white">{activeDock.label}:</strong>{' '}
                  {activeDock.desc}
                </span>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            {DOCK_ITEMS.map((item) => {
              const Icon = item.icon;
              const isSelected = activeDock?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveDock(isSelected ? null : item)}
                  className="group flex flex-col items-center gap-1.5 text-center transition"
                >
                  <div
                    className={`glass-dock-btn flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-200 group-hover:-translate-y-1 ${
                      isSelected ? 'ring-2' : ''
                    }`}
                    style={{
                      borderColor: isSelected ? theme.accent : undefined,
                      boxShadow: isSelected ? theme.shadow : undefined,
                    }}
                  >
                    <Icon
                      className="h-5 w-5 text-gray-200 transition group-hover:text-white"
                      style={{ color: isSelected ? theme.accent : undefined }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-gray-300 group-hover:text-white">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT SIDE: Frosted Dark-Slate Login Card */}
        <div className="w-full max-w-[390px] sm:ml-auto shrink-0">
          <div className="glass-card rounded-[28px] p-7 sm:p-8">
            <div className="text-center">
              <h2 className="font-hero text-2xl sm:text-[26px] font-bold tracking-tight text-white">
                {isCreateMode ? 'Create a Group' : 'Welcome Back!'}
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-gray-400">
                {isCreateMode
                  ? 'Spin up a new team room in seconds.'
                  : 'Enter your name and group ID to join.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {/* Username / Name Input */}
              <div>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    id="userName"
                    name="userName"
                    value={detail.userName}
                    onChange={handleFormInputChange}
                    placeholder="Your name"
                    aria-invalid={Boolean(errors.userName)}
                    className={`w-full rounded-xl border bg-[#11141a]/80 py-3 pl-10 pr-4 text-sm text-gray-100 placeholder-gray-500 transition focus:outline-none focus:ring-2 ${
                      errors.userName
                        ? 'border-red-400/80 focus:border-red-400 focus:ring-red-400/20'
                        : 'border-white/10 focus:border-sky-400/70 focus:ring-sky-400/20'
                    }`}
                  />
                </div>
                {errors.userName && (
                  <p className="mt-1 text-xs text-red-400">{errors.userName}</p>
                )}
              </div>

              {/* Group ID Input */}
              <div>
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    id="groupId"
                    name="groupId"
                    value={detail.groupId}
                    onChange={handleFormInputChange}
                    placeholder="Group ID"
                    aria-invalid={Boolean(errors.groupId)}
                    className={`w-full rounded-xl border bg-[#11141a]/80 py-3 pl-10 pr-4 text-sm text-gray-100 placeholder-gray-500 transition focus:outline-none focus:ring-2 ${
                      errors.groupId
                        ? 'border-red-400/80 focus:border-red-400 focus:ring-red-400/20'
                        : 'border-white/10 focus:border-sky-400/70 focus:ring-sky-400/20'
                    }`}
                  />
                </div>
                {errors.groupId && (
                  <p className="mt-1 text-xs text-red-400">{errors.groupId}</p>
                )}
              </div>

              {/* Primary Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  background: theme.btnGradient,
                  boxShadow: theme.shadow,
                }}
                className="mt-2 w-full rounded-full py-3 text-sm font-semibold tracking-wide text-white transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting
                  ? isCreateMode
                    ? 'Creating Group...'
                    : 'Joining Group...'
                  : isCreateMode
                  ? 'Create Group'
                  : 'Join Group'}
              </button>

              {/* Secondary Action Button */}
              <button
                type="button"
                disabled={isSubmitting}
                onClick={isCreateMode ? joinChat : createGroup}
                className="w-full rounded-full border border-white/15 bg-white/5 py-2.5 text-xs font-semibold tracking-wide text-gray-200 transition hover:bg-white/10 hover:text-white disabled:opacity-60 cursor-pointer"
              >
                {isCreateMode ? 'Join Existing Group Instead' : 'Create New Group'}
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs uppercase tracking-wider text-gray-500">or</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            {/* OAuth Circular Buttons */}
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => triggerToast('Connecting via GitHub OAuth...')}
                title="Continue with GitHub"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#12151c] text-gray-200 transition hover:-translate-y-0.5 hover:border-white/25 hover:text-white"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => triggerToast('Connecting via Google OAuth...')}
                title="Continue with Google"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#12151c] transition hover:-translate-y-0.5 hover:border-white/25"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.7-2.8z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23z"
                  />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => triggerToast('Connecting via Discord OAuth...')}
                title="Continue with Discord"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#12151c] text-[#818CF8] transition hover:-translate-y-0.5 hover:border-white/25 hover:text-[#A5B4FC]"
              >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                </svg>
              </button>
            </div>

            {/* Toggle Join / Create Mode */}
            <p className="mt-6 text-center text-xs text-gray-400">
              {isCreateMode ? 'Already have a group ID?' : 'Want to start a new team?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setIsCreateMode(!isCreateMode);
                  setErrors({ groupId: '', userName: '' });
                }}
                style={{ color: theme.accent }}
                className="font-semibold hover:underline cursor-pointer"
              >
                {isCreateMode ? 'Join Group' : 'Create Group'}
              </button>
            </p>
          </div>
        </div>
      </main>

      {/* Subtle Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/15 bg-[#181c24]/95 px-4 py-2.5 text-xs font-medium text-gray-100 shadow-2xl backdrop-blur-md">
          <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}