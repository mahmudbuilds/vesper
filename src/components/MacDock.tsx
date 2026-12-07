import React, { useRef, useState, useEffect, useCallback, memo } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence, MotionValue } from 'framer-motion';
import { VesperLogo } from './BrandIcons';

interface MacDockProps {
  isBoxVisible: boolean;
  onToggleVesper: () => void;
}

interface DockItemData {
  id: string;
  name: string;
  isOpen?: boolean;
  isVesper?: boolean;
  renderIcon: (isBoxVisible?: boolean) => React.ReactNode;
}

const DockIconItem = memo<{
  mouseX: MotionValue<number>;
  centerX: number;
  item: DockItemData;
  isBoxVisible: boolean;
  isMobile: boolean;
  registerRef: (id: string, el: HTMLDivElement | null) => void;
  onClick: () => void;
}>(({ mouseX, centerX, item, isBoxVisible, isMobile, registerRef, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [bounceKey, setBounceKey] = useState(0);

  // Pure math against cached centerX (zero getBoundingClientRect calls on pointer move)
  const distance = useTransform(mouseX, (val: number) => {
    if (!Number.isFinite(val) || centerX === 0) return 999;
    return val - centerX;
  });

  // GPU-only scale & y elevation (zero width/height layout thrashing)
  const peakScale = isMobile ? 1.2 : 1.38;
  const peakY = isMobile ? -4 : -9;

  const scaleTransform = useTransform(distance, [-95, 0, 95], [1, peakScale, 1], { clamp: true });
  const scale = useSpring(scaleTransform, { mass: 0.12, stiffness: 320, damping: 22 });

  const yTransform = useTransform(distance, [-95, 0, 95], [0, peakY, 0], { clamp: true });
  const y = useSpring(yTransform, { mass: 0.12, stiffness: 320, damping: 22 });

  const handleClick = () => {
    setBounceKey((k) => k + 1);
    onClick();
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.96 }}
            transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="absolute -top-9 z-50 pointer-events-none px-2.5 py-0.5 rounded-md bg-[#18181c]/95 border border-white/15 text-white text-[10px] font-sans font-medium shadow-md whitespace-nowrap flex flex-col items-center"
          >
            <span>{item.name}</span>
            <div className="absolute -bottom-1 w-2 h-1 overflow-hidden">
              <div className="w-1.5 h-1.5 bg-[#18181c] border-r border-b border-white/15 rotate-45 transform origin-top mx-auto" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed-layout slot; GPU scale + y spring only */}
      <motion.div
        ref={(el) => registerRef(item.id, el)}
        style={{ scale, y }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleClick}
        className="size-7 sm:size-9 cursor-pointer select-none origin-bottom"
      >
        <motion.div
          key={bounceKey}
          initial={false}
          animate={bounceKey > 0 ? { y: [0, -10, 0, -5, 0] } : undefined}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full active:scale-95 transition-transform duration-100"
        >
          {item.renderIcon(isBoxVisible)}
        </motion.div>
      </motion.div>

      {/* Active Application Dot */}
      <div className="h-1.5 flex items-center justify-center mt-1">
        {item.isOpen ? (
          <span
            className={`size-1 rounded-full transition-colors duration-200 ${
              item.isVesper
                ? isBoxVisible
                  ? 'bg-blue-400'
                  : 'bg-emerald-400'
                : 'bg-white/75'
            }`}
          />
        ) : (
          <span className="size-1 opacity-0" />
        )}
      </div>
    </div>
  );
});

DockIconItem.displayName = 'DockIconItem';

const DOCK_APPS: DockItemData[] = [
  {
    id: 'finder',
    name: 'Finder',
    isOpen: true,
    renderIcon: () => (
      <div className="w-full h-full rounded-[22%] bg-gradient-to-b from-[#60c4ff] to-[#126fe8] p-[1.5px] shadow-[0_3px_8px_rgba(0,0,0,0.3)] border border-white/25 overflow-hidden relative flex items-center justify-center">
        <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent pointer-events-none rounded-t-[22%]" />
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <path d="M5 10 C5 6 7 4 11 4 L24 4 L24 44 L11 44 C7 44 5 42 5 38 Z" fill="#6bd0ff" />
          <path d="M24 4 L37 4 C41 4 43 6 43 10 L43 38 C43 42 41 44 37 44 L24 44 Z" fill="#1b6eeb" />
          <path d="M24 7 L24 28 C23 33 21 34 16 34" stroke="#003580" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M11 31 C14 36 34 36 37 31" stroke="#003580" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx="16" cy="18" r="2.2" fill="#003580" />
          <circle cx="32" cy="18" r="2.2" fill="#003580" />
        </svg>
      </div>
    ),
  },
  {
    id: 'terminal',
    name: 'Terminal',
    isOpen: true,
    renderIcon: () => (
      <div className="w-full h-full rounded-[22%] bg-gradient-to-b from-[#34363b] via-[#1c1d22] to-[#0d0e11] p-1 shadow-[0_3px_8px_rgba(0,0,0,0.35)] border border-white/20 overflow-hidden relative flex flex-col justify-between">
        <div className="flex items-center gap-0.5 pt-0.5 px-0.5 opacity-80">
          <span className="size-1 rounded-full bg-red-400/90" />
          <span className="size-1 rounded-full bg-yellow-400/90" />
          <span className="size-1 rounded-full bg-green-400/90" />
        </div>
        <div className="flex-1 flex items-center pl-1 font-mono font-bold text-emerald-400 text-[10px] sm:text-[11px] tracking-tight">
          <span>&gt;_</span>
        </div>
      </div>
    ),
  },
  {
    id: 'vscode',
    name: 'VS Code',
    isOpen: true,
    renderIcon: () => (
      <div className="w-full h-full rounded-[22%] bg-gradient-to-b from-[#2274c9] to-[#0c478a] p-1 shadow-[0_3px_8px_rgba(0,0,0,0.3)] border border-white/25 overflow-hidden relative flex items-center justify-center">
        <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
        <svg viewBox="0 0 32 32" className="w-[75%] h-[75%]">
          <path d="M23.5 3L8 15.5L3 11.5L1 12.5L7 18L1 23.5L3 24.5L8 20.5L23.5 33L29 29.5V6.5L23.5 3Z" fill="white" fillOpacity="0.95" />
          <path d="M23.5 7.5L11.5 18L23.5 28.5V7.5Z" fill="#78c2ff" />
        </svg>
      </div>
    ),
  },
  {
    id: 'safari',
    name: 'Safari',
    isOpen: true,
    renderIcon: () => (
      <div className="w-full h-full rounded-[22%] bg-gradient-to-b from-white to-[#d9dce3] p-[2px] shadow-[0_3px_8px_rgba(0,0,0,0.3)] border border-white/50 overflow-hidden relative flex items-center justify-center">
        <div className="w-[92%] h-[92%] rounded-full bg-gradient-to-b from-[#1c84ff] to-[#0250be] relative flex items-center justify-center overflow-hidden">
          <div className="relative w-full h-full flex items-center justify-center rotate-45">
            <svg viewBox="0 0 24 24" className="w-[78%] h-[78%]">
              <polygon points="12,2 14.5,12 12,12" fill="#ff3b30" />
              <polygon points="12,2 9.5,12 12,12" fill="#e02820" />
              <polygon points="12,22 14.5,12 12,12" fill="#f5f5f7" />
              <polygon points="12,22 9.5,12 12,12" fill="#d2d2d7" />
              <circle cx="12" cy="12" r="1.3" fill="#ffffff" stroke="#999" strokeWidth="0.5" />
            </svg>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'vesper',
    name: 'Vesper',
    isOpen: true,
    isVesper: true,
    renderIcon: (boxActive?: boolean) => (
      <div
        className={`w-full h-full rounded-[22%] bg-gradient-to-b from-[#3a68ff] via-[#1d42d4] to-[#0b1b68] p-1.5 shadow-[0_4px_10px_rgba(37,99,235,0.35)] border border-white/30 overflow-hidden relative flex items-center justify-center transition-colors ${
          boxActive ? 'ring-1 ring-blue-300/70' : 'ring-1 ring-emerald-400/60'
        }`}
      >
        <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent pointer-events-none rounded-t-[22%]" />
        <VesperLogo className="w-[72%] h-[72%] fill-white" />
      </div>
    ),
  },
  {
    id: 'slack',
    name: 'Slack',
    isOpen: true,
    renderIcon: () => (
      <div className="w-full h-full rounded-[22%] bg-white p-1.5 shadow-[0_3px_8px_rgba(0,0,0,0.25)] border border-black/10 overflow-hidden relative flex items-center justify-center">
        <svg viewBox="0 0 127 127" className="w-[82%] h-[82%]">
          <path d="M27.2 80c0 7.3-5.9 13.2-13.2 13.2C6.7 93.2.8 87.3.8 80c0-7.3 5.9-13.2 13.2-13.2h13.2V80zm6.6 0c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2v33c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V80z" fill="#E01E5A" />
          <path d="M47 27.2c-7.3 0-13.2-5.9-13.2-13.2C33.8 6.7 39.7.8 47 .8c7.3 0 13.2 5.9 13.2 13.2v13.2H47zm0 6.6c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H14C6.7 60.2.8 54.3.8 47c0-7.3 5.9-13.2 13.2-13.2H47z" fill="#36C5F0" />
          <path d="M99.8 47c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H99.8V47zm-6.6 0c0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V14c0-7.3 5.9-13.2 13.2-13.2 7.3 0 13.2 5.9 13.2 13.2V47z" fill="#2EB67D" />
          <path d="M80 99.8c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2-7.3 0-13.2-5.9-13.2-13.2V99.8H80zm0-6.6c-7.3 0-13.2-5.9-13.2-13.2 0-7.3 5.9-13.2 13.2-13.2h33c7.3 0 13.2 5.9 13.2 13.2 0 7.3-5.9 13.2-13.2 13.2H80z" fill="#ECB22E" />
        </svg>
      </div>
    ),
  },
  {
    id: 'notes',
    name: 'Notes',
    isOpen: false,
    renderIcon: () => (
      <div className="w-full h-full rounded-[22%] bg-[#faf9f5] shadow-[0_3px_8px_rgba(0,0,0,0.25)] border border-black/10 overflow-hidden relative flex flex-col">
        <div className="h-[30%] bg-gradient-to-b from-[#ffd333] to-[#e8b900] border-b border-[#cfa500]/50 flex items-center px-1">
          <div className="size-1 rounded-full border border-black/20" />
        </div>
        <div className="flex-1 p-1 flex flex-col justify-around">
          <div className="h-[1px] bg-zinc-300 w-[85%]" />
          <div className="h-[1px] bg-zinc-300 w-[95%]" />
          <div className="h-[1px] bg-zinc-300 w-[70%]" />
        </div>
      </div>
    ),
  },
];

const UTILITY_APPS: DockItemData[] = [
  {
    id: 'trash',
    name: 'Trash',
    isOpen: false,
    renderIcon: () => (
      <div className="w-full h-full rounded-[22%] bg-white/10 shadow-[0_3px_8px_rgba(0,0,0,0.25)] border border-white/20 overflow-hidden relative flex items-center justify-center">
        <svg viewBox="0 0 24 24" className="w-[70%] h-[70%] text-zinc-300" fill="none" stroke="currentColor" strokeWidth="1.5">
          <ellipse cx="12" cy="6" rx="7" ry="2.5" stroke="currentColor" fill="rgba(255,255,255,0.18)" />
          <path d="M5 6 L7 20 C7.2 21 8.5 21.5 12 21.5 C15.5 21.5 16.8 21 17 20 L19 6" stroke="currentColor" fill="rgba(255,255,255,0.04)" />
          <line x1="9" y1="8" x2="9.5" y2="19" stroke="currentColor" strokeOpacity="0.4" />
          <line x1="12" y1="8.5" x2="12" y2="19.5" stroke="currentColor" strokeOpacity="0.4" />
          <line x1="15" y1="8" x2="14.5" y2="19" stroke="currentColor" strokeOpacity="0.4" />
        </svg>
      </div>
    ),
  },
];

export const MacDock: React.FC<MacDockProps> = memo(({ isBoxVisible, onToggleVesper }) => {
  const mouseX = useMotionValue(Infinity);
  const [isMobile, setIsMobile] = useState(false);
  const [centers, setCenters] = useState<Record<string, number>>({});
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const registerRef = useCallback((id: string, el: HTMLDivElement | null) => {
    itemRefs.current[id] = el;
  }, []);

  const measureCenters = useCallback(() => {
    const next: Record<string, number> = {};
    for (const [id, el] of Object.entries(itemRefs.current)) {
      if (el) {
        const rect = el.getBoundingClientRect();
        next[id] = rect.left + rect.width / 2;
      }
    }
    setCenters(next);
  }, []);

  useEffect(() => {
    const updateLayout = () => {
      setIsMobile(window.innerWidth < 640);
      measureCenters();
    };
    updateLayout();
    window.addEventListener('resize', updateLayout);
    return () => window.removeEventListener('resize', updateLayout);
  }, [measureCenters]);

  return (
    <div className="relative mx-auto w-fit max-w-full flex items-end justify-center px-1">
      <div
        onMouseEnter={measureCenters}
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className="flex items-end gap-2 sm:gap-2.5 px-2.5 sm:px-3.5 pt-2 pb-1 rounded-[18px] sm:rounded-[20px] bg-white/[0.11] backdrop-blur-md border border-white/[0.18] shadow-[0_14px_30px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] relative max-w-full"
      >
        {DOCK_APPS.map((item) => (
          <DockIconItem
            key={item.id}
            mouseX={mouseX}
            centerX={centers[item.id] ?? 0}
            item={item}
            isBoxVisible={isBoxVisible}
            isMobile={isMobile}
            registerRef={registerRef}
            onClick={() => {
              if (item.isVesper) onToggleVesper();
            }}
          />
        ))}

        <div className="w-[1px] h-5 sm:h-6 bg-white/20 mx-0.5 self-center rounded-full" />

        {UTILITY_APPS.map((item) => (
          <DockIconItem
            key={item.id}
            mouseX={mouseX}
            centerX={centers[item.id] ?? 0}
            item={item}
            isBoxVisible={isBoxVisible}
            isMobile={isMobile}
            registerRef={registerRef}
            onClick={() => {}}
          />
        ))}
      </div>
    </div>
  );
});

MacDock.displayName = 'MacDock';
