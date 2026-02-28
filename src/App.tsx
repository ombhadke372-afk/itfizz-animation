import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const carRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  const dragState = useRef({
    isDragging: false,
    startX: 0,
    currentProgress: 0,
  });
  const [isMobile, setIsMobile] = useState(false);
  const [dragProgress, setDragProgress] = useState(0);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const car = carRef.current;
    const trail = trailRef.current;
    const container = containerRef.current;

    if (!car || !trail || !container) return;

    const vw = window.innerWidth;
    const isMob = vw < 768;

    const letters = gsap.utils.toArray<HTMLElement>('.letter');
    const dataBoxes = gsap.utils.toArray<HTMLElement>('.data-box');

    const carW = Math.min(420, Math.max(160, vw * 0.28));
    const carStartLeft = 16;
    const carEndLeft = vw - carW - 16; 

    const trailStartW = carStartLeft + carW;
    const trailEndW   = carEndLeft   + carW;

    gsap.set(letters,  { opacity: 0 });
    gsap.set(dataBoxes,{ opacity: 0, y: 50 });
    gsap.set(car,      { left: carStartLeft });
    gsap.set(trail,    { width: trailStartW });

    const tl = gsap.timeline({ paused: true });
    tlRef.current = tl;

    tl.to(car,   { left: carEndLeft, ease: 'none', duration: 1 }, 0)
      .to(trail, { width: trailEndW,  ease: 'none', duration: 1 }, 0);

    letters.forEach((letter, index) => {
      const at = (index / (letters.length - 1)) * 0.7;
      tl.to(letter, { opacity: 1, duration: 0.001, ease: 'none' }, at);
    });

    const boxSlots = [0.15, 0.35, 0.55, 0.72];
    dataBoxes.forEach((box, index) => {
      tl.fromTo(
        box,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.08, ease: 'power2.out' },
        boxSlots[index]
      );
    });

    if (!isMob) {
      ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1,
        onUpdate: (self) => {
          tl.progress(self.progress);
        },
      });
    }

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [isMobile]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.innerWidth >= 768) return;
    dragState.current.isDragging = true;
    dragState.current.startX = e.touches[0].clientX;
    dragState.current.currentProgress = dragProgress;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!dragState.current.isDragging || window.innerWidth >= 768) return;
    const dx = e.touches[0].clientX - dragState.current.startX;
    const totalWidth = window.innerWidth;
    const delta = dx / totalWidth;
    const newProgress = Math.min(1, Math.max(0, dragState.current.currentProgress + delta));
    setDragProgress(newProgress);
    tlRef.current?.progress(newProgress);
  };

  const handleTouchEnd = () => {
    dragState.current.isDragging = false;
    dragState.current.currentProgress = dragProgress;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (window.innerWidth >= 768) return;
    dragState.current.isDragging = true;
    dragState.current.startX = e.clientX;
    dragState.current.currentProgress = dragProgress;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragState.current.isDragging || window.innerWidth >= 768) return;
    const dx = e.clientX - dragState.current.startX;
    const totalWidth = window.innerWidth;
    const delta = dx / totalWidth;
    const newProgress = Math.min(1, Math.max(0, dragState.current.currentProgress + delta));
    setDragProgress(newProgress);
    tlRef.current?.progress(newProgress);
  };

  const handleMouseUp = () => {
    if (dragState.current.isDragging) {
      dragState.current.isDragging = false;
      dragState.current.currentProgress = dragProgress;
    }
  };

  const mobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div className="bg-[#121212] min-h-screen">
      <div
        ref={containerRef}
        className="relative md:h-[300vh] h-screen"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ touchAction: 'pan-y' }}
      >
        <div
          ref={stickyRef}
          className="md:sticky top-0 h-screen overflow-hidden relative"
        >
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage:
                'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)',
              backgroundSize: '80px 80px',
            }}
          />

  
          <div className="absolute left-0 right-0 px-4 flex justify-center" style={{bottom: 'calc(38% + clamp(80px, 16vw, 210px) + 16px)'}}>
            <h1
              className="text-white font-black select-none pointer-events-none text-center leading-none whitespace-nowrap"
              style={{
                fontSize: 'clamp(1.2rem, 4.5vw, 5rem)',
                letterSpacing: 'clamp(0.05em, 0.25em, 0.35em)',
                fontFamily: "'Impact', 'Arial Black', sans-serif",
              }}
            >
              {'WELCOME ITZFIZZ'.split('').map((letter, index) => (
                <span
                  key={index}
                  className="letter inline-block opacity-0"
                  style={{
                    minWidth: letter === ' ' ? '0.5em' : undefined,
                  }}
                >
                  {letter === ' ' ? '\u00A0' : letter}
                </span>
              ))}
            </h1>
          </div>

          <div
            className="data-box absolute opacity-0"
            style={{
              top: 'clamp(16px, 5vh, 80px)',
              left: 'clamp(12px, 4vw, 80px)',
              width: 'clamp(140px, 28vw, 320px)',
            }}
          >
            <div className="bg-[#def54f] p-4 md:p-6 rounded-lg shadow-xl">
              <div
                className="font-bold text-gray-900 leading-none"
                style={{ fontSize: 'clamp(2rem, 6vw, 3.75rem)' }}
              >
                58%
              </div>
              <div
                className="text-gray-800 mt-1"
                style={{ fontSize: 'clamp(0.7rem, 1.5vw, 1.1rem)' }}
              >
                Increase in pick up point use
              </div>
            </div>
          </div>

          <div
            className="data-box absolute opacity-0"
            style={{
              top: 'clamp(60px, 10vh, 160px)',
              right: 'clamp(12px, 6vw, 128px)',
              width: 'clamp(140px, 28vw, 320px)',
            }}
          >
            <div className="bg-[#6ac9ff] p-4 md:p-6 rounded-lg shadow-xl">
              <div
                className="font-bold text-gray-900 leading-none"
                style={{ fontSize: 'clamp(2rem, 6vw, 3.75rem)' }}
              >
                23%
              </div>
              <div
                className="text-gray-800 mt-1"
                style={{ fontSize: 'clamp(0.7rem, 1.5vw, 1.1rem)' }}
              >
                Decrease in customer phone calls
              </div>
            </div>
          </div>

          <div
            className="data-box absolute opacity-0"
            style={{
              bottom: 'clamp(100px, 20vh, 256px)',
              left: 'clamp(12px, 8vw, 160px)',
              width: 'clamp(140px, 28vw, 320px)',
            }}
          >
            <div className="bg-[#1e1e1e] border border-[#333] p-4 md:p-6 rounded-lg shadow-xl">
              <div
                className="font-bold text-white leading-none"
                style={{ fontSize: 'clamp(2rem, 6vw, 3.75rem)' }}
              >
                27%
              </div>
              <div
                className="text-gray-300 mt-1"
                style={{ fontSize: 'clamp(0.7rem, 1.5vw, 1.1rem)' }}
              >
                Increase in pick up point use
              </div>
            </div>
          </div>

          <div
            className="data-box absolute opacity-0"
            style={{
              bottom: 'clamp(80px, 16vh, 192px)',
              right: 'clamp(12px, 4vw, 80px)',
              width: 'clamp(140px, 28vw, 320px)',
            }}
          >
            <div className="bg-[#fa7328] p-4 md:p-6 rounded-lg shadow-xl">
              <div
                className="font-bold text-white leading-none"
                style={{ fontSize: 'clamp(2rem, 6vw, 3.75rem)' }}
              >
                40%
              </div>
              <div
                className="text-white mt-1"
                style={{ fontSize: 'clamp(0.7rem, 1.5vw, 1.1rem)' }}
              >
                Decrease in customer phone calls
              </div>
            </div>
          </div>


          <div
            className="absolute left-0 w-full bg-[#2a2a2a]"
            style={{
              top: '62%',
              height: '6px',
              transform: 'translateY(-50%)',
            }}
          >
            <div
              ref={trailRef}
              className="absolute left-0 top-0 h-full bg-[#45db7d] w-0"
              style={{ boxShadow: '0 0 16px #45db7daa' }}
            />
          </div>

          <div
            ref={carRef}
            className="absolute"
            style={{
              bottom: 'calc(38% - 3px)',
              left: '16px',
              width: 'clamp(160px, 28vw, 420px)',
              height: 'clamp(80px, 16vw, 210px)',
              willChange: 'left',
            }}
          >
            <img
              src="/car.png"
              alt="Car"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                objectPosition: 'center bottom',
                display: 'block',
              }}
              className="drop-shadow-2xl"
            />
          </div>

  
          <div
            className="md:hidden absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 text-white/40 select-none pointer-events-none"
            style={{ fontSize: '0.7rem', letterSpacing: '0.1em' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
            DRAG CAR TO ANIMATE
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>

      
          <div className="md:hidden absolute top-0 left-0 w-full h-[2px] bg-white/10">
            <div
              className="h-full bg-[#45db7d] transition-none"
              style={{ width: `${dragProgress * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;