import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ArrowUp, MousePointer, Volume2, VolumeX } from 'lucide-react';

gsap.registerPlugin(ScrollToPlugin);

const TOTAL_FRAMES = 240;
const ZOOM_FACTOR = 1.0;

// Define story beats that overlay on specific frame ranges
const STORY_BEATS = [
  {
    start: 20,
    end: 70,
    title: "Cinematic Depth",
    description: "Every frame rendered dynamically to capture pure artistic emotion."
  },
  {
    start: 90,
    end: 140,
    title: "Unrivaled Performance",
    description: "HTML5 canvas buffering yields buttery smooth scrollytelling at 60 FPS."
  },
  {
    start: 160,
    end: 210,
    title: "Interactive Parallax",
    description: "GSAP-driven displacement translates cursor coordinates into 3D volume."
  },
  {
    start: 220,
    end: 238,
    title: "Welcome to Prisma",
    description: "Where visual storytelling meets cutting edge digital execution."
  }
];

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const requestRef = useRef<number | null>(null);
  const currentFrameRef = useRef<number>(0);

  const [loaded, setLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  // Preload frames on mount
  useEffect(() => {
    let loadedCount = 0;
    const preloadedImages: HTMLImageElement[] = [];

    // Pre-create all images
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      const frameNum = String(i).padStart(3, '0');
      img.src = `/frames/ezgif-frame-${frameNum}.jpg`;
      
      const handleLoad = () => {
        loadedCount++;
        const progress = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        setLoadingProgress(progress);
        
        if (loadedCount === TOTAL_FRAMES) {
          // Delay transition slightly for clean loading feel
          setTimeout(() => setLoaded(true), 600);
        }
      };

      const handleError = () => {
        console.warn(`Failed to load frame ${frameNum}`);
        // Count as loaded to prevent lockup
        handleLoad();
      };

      img.onload = handleLoad;
      img.onerror = handleError;
      preloadedImages.push(img);
    }

    imagesRef.current = preloadedImages;

    return () => {
      // Cleanup
      preloadedImages.forEach(img => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, []);

  // Main canvas drawing function
  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = imagesRef.current[index];
    if (!ctx || !img || !img.complete) return;

    // Enable high-quality image smoothing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const imgWidth = img.naturalWidth || img.width;
    const imgHeight = img.naturalHeight || img.height;

    // Clear with matte cinematic black
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth = canvasWidth;
    let drawHeight = canvasHeight;
    let offsetX = 0;
    let offsetY = 0;

    // Simulate object-fit: cover
    if (canvasRatio > imgRatio) {
      drawHeight = canvasWidth / imgRatio;
      offsetY = (canvasHeight - drawHeight) / 2;
    } else {
      drawWidth = canvasHeight * imgRatio;
      offsetX = (canvasWidth - drawWidth) / 2;
    }

    // Apply ZOOM_FACTOR to crop potential letterboxes or black bars in frames
    const zoomedWidth = drawWidth * ZOOM_FACTOR;
    const zoomedHeight = drawHeight * ZOOM_FACTOR;
    const zoomedOffsetX = offsetX - (zoomedWidth - drawWidth) / 2;
    const zoomedOffsetY = offsetY - (zoomedHeight - drawHeight) / 2;

    ctx.drawImage(img, zoomedOffsetX, zoomedOffsetY, zoomedWidth, zoomedHeight);
  };

  // Scroll event mapping
  useEffect(() => {
    const handleScroll = () => {
      if (!loaded) return;

      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) return;

      const scrollFraction = Math.min(1, Math.max(0, scrollTop / maxScroll));
      const frameIndex = Math.min(
        TOTAL_FRAMES - 1,
        Math.floor(scrollFraction * TOTAL_FRAMES)
      );

      currentFrameRef.current = frameIndex;

      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }

      requestRef.current = requestAnimationFrame(() => {
        drawFrame(frameIndex);
        setCurrentFrame(frameIndex);
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Initial draw
    if (loaded) {
      handleScroll();
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [loaded]);

  // Window resizing handler
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      // Force redraw
      drawFrame(currentFrameRef.current);
    };

    window.addEventListener('resize', handleResize);
    
    if (loaded) {
      handleResize();
    }

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [loaded]);

  // Interactive mouse parallax via GSAP
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas || !loaded) return;

      // Displacement logic (move opposite to cursor)
      const normX = (e.clientX / window.innerWidth) - 0.5;
      const normY = (e.clientY / window.innerHeight) - 0.5;

      const maxDisplacement = 35; // Maximum offset in pixels
      const targetX = -normX * maxDisplacement;
      const targetY = -normY * maxDisplacement;

      gsap.to(canvas, {
        x: targetX,
        y: targetY,
        scale: 1.03, // Reduced scale padding to avoid pixelation
        duration: 0.8,
        ease: 'power2.out',
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [loaded]);

  // Programmatic smooth scroll to top
  const scrollToTop = () => {
    gsap.to(window, {
      duration: 1.8,
      scrollTo: 0,
      ease: 'power3.inOut',
    });
  };


  return (
    <div className="relative w-full bg-black text-white font-sans selection:bg-[#DEDBC8] selection:text-black">
      
      {/* Loading Overlay */}
      <div
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black transition-opacity duration-1000 ${
          loaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="flex flex-col items-center gap-6 max-w-sm px-6 text-center">
          <div className="relative w-24 h-24 flex items-center justify-center">
            {/* Ambient loading spinner ring */}
            <div className="absolute inset-0 rounded-full border-2 border-white/10" />
            <svg className="absolute w-24 h-24 transform -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="44"
                stroke="currentColor"
                strokeWidth="2"
                fill="transparent"
                className="text-[#DEDBC8] transition-all duration-300"
                strokeDasharray={2 * Math.PI * 44}
                strokeDashoffset={2 * Math.PI * 44 * (1 - loadingProgress / 100)}
              />
            </svg>
            <span className="text-xl font-medium tracking-wider text-[#E1E0CC]">
              {loadingProgress}%
            </span>
          </div>
          <div>
            <h2 className="text-sm uppercase tracking-[0.25em] text-[#DEDBC8] font-bold">
              Prisma Cinematic
            </h2>
            <p className="text-xs text-gray-500 mt-2 tracking-wide">
              Buffering high-fidelity image sequence for scrollytelling...
            </p>
          </div>
        </div>
      </div>

      {/* Main Container set to 500vh to construct the scroll speed */}
      <div className="relative w-full h-[500vh] bg-black">
        
        {/* Fullscreen Fixed Canvas wrapper */}
        <div className="fixed inset-0 w-full h-full overflow-hidden bg-black select-none pointer-events-none">
          <canvas
            ref={canvasRef}
            className="w-full h-full transform origin-center"
            style={{ willChange: 'transform' }}
          />
          {/* Subtle vignette layer to add cinematic atmosphere */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.8)_100%)] pointer-events-none" />
        </div>

        {/* Global Cinematic Header */}
        <header className="fixed top-0 left-0 right-0 z-40 p-6 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent pointer-events-none">
          <div className="flex flex-col pointer-events-auto">
            <span className="text-xs uppercase tracking-[0.3em] font-bold text-[#DEDBC8]">
              Prisma Studio
            </span>
            <span className="text-[10px] text-gray-400 tracking-wider">
              Scrollytelling Lab v1.0
            </span>
          </div>
          <div className="flex gap-4 items-center pointer-events-auto">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2.5 rounded-full border border-white/10 bg-black/40 hover:bg-white/10 transition-colors"
              aria-label="Toggle sound"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-gray-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#DEDBC8]" />
              )}
            </button>
          </div>
        </header>

        {/* Interactive Story beats text layers */}
        <div className="fixed inset-0 z-20 flex items-center justify-center p-6 pointer-events-none select-none">
          <div className="relative w-full max-w-2xl text-center flex flex-col items-center justify-center min-h-[200px]">
            {STORY_BEATS.map((beat, index) => {
              const isActive = currentFrame >= beat.start && currentFrame <= beat.end;
              return (
                <div
                  key={index}
                  className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-700 transform ${
                    isActive
                      ? 'opacity-100 translate-y-0 scale-100'
                      : 'opacity-0 translate-y-8 scale-95 pointer-events-none'
                  }`}
                >
                  <h3 className="text-2xl sm:text-4xl font-light tracking-[0.15em] text-[#E1E0CC] uppercase mb-4 leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
                    {beat.title}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-400/90 max-w-md leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] font-light">
                    {beat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scroll Helper / Indicators */}
        <div
          className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 transition-all duration-700 pointer-events-none ${
            currentFrame > 5 ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0 animate-bounce'
          }`}
        >
          <span className="text-[10px] uppercase tracking-[0.2em] text-gray-400 font-medium">
            Scroll to begin
          </span>
          <MousePointer className="w-4 h-4 text-[#DEDBC8]" />
        </div>

        {/* Timeline Progress bar */}
        <div className="fixed bottom-6 left-6 right-6 z-30 flex items-center gap-4 bg-black/40 backdrop-blur-sm p-3 rounded-full border border-white/5 max-w-sm ml-auto">
          <span className="text-[10px] font-mono text-gray-400 shrink-0 select-none">
            {String(currentFrame + 1).padStart(3, '0')} / {String(TOTAL_FRAMES).padStart(3, '0')}
          </span>
          <div className="relative h-1 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-[#DEDBC8] transition-all duration-75"
              style={{ width: `${((currentFrame + 1) / TOTAL_FRAMES) * 100}%` }}
            />
          </div>
        </div>

        {/* Scroll To Top Button */}
        <button
          onClick={scrollToTop}
          className={`fixed bottom-6 left-6 z-30 flex items-center justify-center p-3 rounded-full border border-white/10 bg-black/50 backdrop-blur-sm transition-all duration-500 hover:bg-white hover:text-black ${
            currentFrame > 40 ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-90 pointer-events-none'
          }`}
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>

      </div>
    </div>
  );
}

export default App;
