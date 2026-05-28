"use client";

import { useEffect, useRef, useState, memo } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { ArrowRight, Mail, MapPin, Phone, ArrowUpRight, ShieldCheck, Waves, Globe, Volume2, VolumeX } from "lucide-react";
import Preloader from "@/components/Preloader";
import BackgroundCanvas from "@/components/BackgroundCanvas";

const AraratVideo = memo(function AraratVideo() {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
      <video
        src="/ararat-loop.mp4"
        autoPlay
        muted
        loop
        playsInline
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/25 mix-blend-color hover:bg-transparent transition-all duration-500" />
    </div>
  );
});

const LegacyVideo = memo(function LegacyVideo() {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
      <video
        src="/zenith04-loop.mp4"
        autoPlay
        muted
        loop
        playsInline
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/25 mix-blend-color hover:bg-transparent transition-all duration-500" />
    </div>
  );
});

export default function Home() {
  const [images, setImages] = useState<HTMLImageElement[] | null>(null);
  const [isDesktop, setIsDesktop] = useState(true);
  const [currentFrame, setCurrentFrame] = useState(1);
  const [activeSection, setActiveSection] = useState(0);

  // Form State
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  // Audio State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const { scrollYProgress } = useScroll();

  // Map overall scroll progress linearly to the 250 frames
  // Section 1 (Home) starts at Frame 1
  // Section 2 (Expertise) is centered around Frame 120 (approx 35% scroll)
  // Section 3 (Brands) is centered around Frame 200 (approx 70% scroll)
  // Section 4 (Contacts) is reached at Frame 250 (100% scroll)
  const frameIndex = useTransform(
    scrollYProgress,
    [0, 0.35, 0.7, 1],
    [1, 120, 200, 250]
  );

  // Update current frame state on scroll
  useMotionValueEvent(frameIndex, "change", (latest) => {
    setCurrentFrame(Math.round(latest));
  });

  // Calculate section text opacities and slide-up Y offsets based on the frameIndex

  // Section 1 (Home): Visible at start, fades out slowly as we move to Section 2
  const opacity1 = useTransform(frameIndex, [1, 15, 65], [1, 1, 0]);
  const y1 = useTransform(frameIndex, [1, 45, 65], [0, 0, -20]);

  // Section 2 (Expertise): Fades in between 55-70, fully visible around scroll target ~82, fades out slowly between 125-145 (90 frame span, 55 active)
  const opacity2 = useTransform(frameIndex, [55, 70, 125, 145], [0, 1, 1, 0]);
  const y2 = useTransform(frameIndex, [55, 70, 125, 145], [20, 0, 0, -20]);

  // Section 3 (Brands): Fades in between 130-145, fully visible around scroll target ~157, fades out slowly between 200-220 (90 frame span, 55 active, matches Section 2 proportions)
  const opacity3 = useTransform(frameIndex, [130, 140, 215, 220], [0, 1, 1, 0]);
  const y3 = useTransform(frameIndex, [130, 140, 215, 220], [20, 0, 0, -20]);

  // Section 4 (Contacts): Fades in between 205-220, fully visible around scroll target ~212, stays fully visible
  const opacity4 = useTransform(frameIndex, [205, 220, 250], [0, 1, 1]);
  const y4 = useTransform(frameIndex, [205, 220, 250], [20, 0, 0]);

  // Determine active section for nav highlighting, perfectly aligned with fade-in points and scroll targets
  useEffect(() => {
    if (currentFrame < 60) {
      setActiveSection(0);
    } else if (currentFrame >= 60 && currentFrame < 140) {
      setActiveSection(1);
    } else if (currentFrame >= 140 && currentFrame < 210) {
      setActiveSection(2);
    } else {
      setActiveSection(3);
    }
  }, [currentFrame]);

  // Audio initialization and interaction autoplay hook
  useEffect(() => {
    // Instantiate Audio on browser mount
    const audio = new Audio("/ZenithAqua.mp3");
    audio.loop = true;
    audioRef.current = audio;

    const playAudio = async () => {
      try {
        await audio.play();
        setIsPlaying(true);
        cleanup();
      } catch (err) {
        console.warn("Autoplay blocked by browser policy. Awaiting valid user interaction.", err);
      }
    };

    const handleGesture = () => {
      playAudio();
    };

    const cleanup = () => {
      window.removeEventListener("click", handleGesture);
      window.removeEventListener("mousedown", handleGesture);
      window.removeEventListener("keydown", handleGesture);
      window.removeEventListener("touchstart", handleGesture);
    };

    // Try playing immediately
    playAudio();

    // Register active user gesture listeners
    window.addEventListener("click", handleGesture);
    window.addEventListener("mousedown", handleGesture);
    window.addEventListener("keydown", handleGesture);
    window.addEventListener("touchstart", handleGesture);

    return () => {
      audio.pause();
      audioRef.current = null;
      cleanup();
    };
  }, []);

  // Smooth scroll handler to target section zones
  const scrollToSection = (sectionIdx: number) => {
    const vh = window.innerHeight;
    let targetScroll = 0;
    if (sectionIdx === 1) targetScroll = vh * 1.05; // Expertise
    else if (sectionIdx === 2) targetScroll = vh * 2.25; // Brands
    else if (sectionIdx === 3) targetScroll = vh * 3.4; // Contacts

    window.scrollTo({
      top: targetScroll,
      behavior: "smooth",
    });
  };

  // Toggle audio playback
  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((err) => {
          console.error("Audio play request failed:", err);
        });
    }
  };

  // Inquiry Submission Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, email, message } = formData;

    // Construct and fire mailto URL to zenithaquauae@gmail.com
    const mailtoUrl = `mailto:zenithaquauae@gmail.com?subject=${encodeURIComponent(
      `Zenith Aqua Allocation Inquiry - ${name}`
    )}&body=${encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nInquiry:\n${message}\n\n---\nSent via Zenith Aqua landing portal.`
    )}`;

    window.location.href = mailtoUrl;
    setSubmitted(true);

    // Reset form after delay
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: "", email: "", message: "" });
    }, 6000);
  };

  const handlePreloadComplete = (loadedImages: HTMLImageElement[], desktop: boolean) => {
    setImages(loadedImages);
    setIsDesktop(desktop);
  };

  // Reset scroll to top on initial page load after preloader completes
  useEffect(() => {
    if (images) {
      if (typeof window !== "undefined") {
        if ('scrollRestoration' in window.history) {
          window.history.scrollRestoration = 'manual';
        }
        window.scrollTo(0, 0);
        setCurrentFrame(1);
      }
    }
  }, [images]);

  if (!images) {
    return <Preloader onComplete={handlePreloadComplete} />;
  }

  return (
    <div className="relative w-full min-h-screen bg-[#030303]">
      {/* Pinned background canvas */}
      <BackgroundCanvas images={images} currentFrame={currentFrame} />

      {/* Grid overlay for Brutalist styling (very light layout lines) */}
      <div className="fixed inset-0 grid grid-cols-1 md:grid-cols-3 pointer-events-none z-10">
        <div className="border-r border-white/[0.03] h-full" />
        <div className="border-r border-white/[0.03] h-full hidden md:block" />
        <div className="h-full hidden md:block" />
      </div>

      {/* Floating Header Navbar */}
      <header className="fixed top-6 left-6 right-6 z-40 max-w-7xl mx-auto pointer-events-none">
        <div className="w-full glass-panel py-4 px-6 md:px-8 flex items-center justify-between pointer-events-auto border border-white/5">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection(0)}>
            <span className="font-serif text-lg tracking-[0.3em] font-light text-neutral-100">
              ZENITH <span className="text-gold font-normal">AQUA</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {[
              { name: "Home", index: 0 },
              { name: "Expertise", index: 1 },
              { name: "Our Brands", index: 2 },
              { name: "Contact", index: 3 },
            ].map((item) => (
              <button
                key={item.index}
                onClick={() => scrollToSection(item.index)}
                className={`font-sans text-[10px] tracking-[0.3em] uppercase transition-all duration-300 cursor-pointer ${activeSection === item.index
                  ? "text-gold font-medium"
                  : "text-neutral-400 hover:text-neutral-100"
                  }`}
              >
                {item.name}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[9px] tracking-widest text-neutral-400 uppercase hidden sm:inline-block">
              {isDesktop ? "DESKTOP PIPELINE" : "MOBILE PIPELINE"}
            </span>
            <div className="w-1.5 h-1.5 bg-gold rounded-full animate-pulse" />
          </div>
        </div>
      </header>

      {/* Status HUD (Brutalist corner indicator) */}
      <div className="fixed bottom-6 left-6 z-40 pointer-events-none hidden sm:block">
        <div className="glass-panel py-3 px-4 font-mono text-[10px] tracking-widest text-neutral-400 border border-white/5">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-neutral-600">FRAME:</span> {currentFrame.toString().padStart(3, "0")} / 250
            </div>
            <div className="w-[1px] h-3 bg-neutral-800" />
            <div>
              <span className="text-neutral-600">INDEX:</span> {((currentFrame / 250) * 100).toFixed(0).padStart(3, "0")}%
            </div>
          </div>
        </div>
      </div>

      {/* Music play/stop toggle (Bottom right) */}
      <div className="fixed bottom-6 right-6 z-40 pointer-events-auto">
        <button
          onClick={togglePlay}
          className="glass-panel w-10 h-10 flex items-center justify-center border border-white/5 text-neutral-400 hover:text-gold hover:border-gold/30 transition-all duration-300 cursor-pointer rounded-full"
          title={isPlaying ? "Mute Music" : "Play Music"}
        >
          {isPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Scroll tracks representing the standard vertical document flow */}

      {/* Section 1: Home */}
      <div className="h-screen relative w-full">
        <div className="sticky top-0 h-screen w-full flex items-center px-8 md:px-16 pointer-events-none">
          <motion.div
            style={{ opacity: opacity1, y: y1 }}
            className="w-full max-w-7xl mx-auto pointer-events-auto"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 w-full items-center gap-8 md:gap-16">
              {/* Left Column */}
              <div className="flex flex-col items-start justify-center">
                <span className="font-mono text-[10px] tracking-[0.4em] text-neutral-500 uppercase mb-3">
                  Product Launch
                </span>
                <h1 className="font-serif text-4xl md:text-6xl font-light text-gold leading-none uppercase tracking-wide">
                  The Gold <br />
                  <span className="italic">Standard</span>
                </h1>
              </div>

              {/* Middle Column (Whitespace) */}
              <div className="hidden md:block" />

              {/* Right Column */}
              <div className="flex flex-col items-start border-l border-gold/15 pl-6 md:pl-8 py-2">
                <p className="font-serif text-lg md:text-xl font-light text-neutral-300 leading-relaxed max-w-sm italic">
                  "Purity extracted from the celestial heights, captured in the vessel of legacy."
                </p>
                <button
                  onClick={() => scrollToSection(1)}
                  className="mt-6 flex items-center gap-2 font-sans text-[10px] tracking-[0.3em] uppercase text-gold hover:text-white transition-colors duration-300 cursor-pointer"
                >
                  Explore Legacy <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Section 2: Our Expertise */}
      <div className="h-[120vh] relative w-full">
        <div className="sticky top-0 h-screen w-full flex items-center justify-center px-8 md:px-16 pointer-events-none">
          <motion.div
            style={{ opacity: opacity2, y: y2 }}
            className="w-full max-w-5xl mx-auto pointer-events-auto flex flex-col gap-8 md:gap-12"
          >
            {/* Aspect ratio 16:5 banner */}
            <div className="w-full aspect-[16/5] glass-panel relative overflow-hidden brutalist-border">
              {/* Luxury blending image */}
              <img
                src="/What we do.png"
                alt="Zenith Aqua - What We Do"
                className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-luminosity hover:mix-blend-normal hover:opacity-100 transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-black/30 pointer-events-none" />

              {/* Brutalist crosshair markings */}
              <div className="absolute top-2 left-2 w-1.5 h-1.5 border-t border-l border-gold/40" />
              <div className="absolute top-2 right-2 w-1.5 h-1.5 border-t border-r border-gold/40" />
              <div className="absolute bottom-2 left-2 w-1.5 h-1.5 border-b border-l border-gold/40" />
              <div className="absolute bottom-2 right-2 w-1.5 h-1.5 border-b border-r border-gold/40" />
            </div>

            {/* Editorial copy detailing operations */}
            <div className="flex flex-col items-start max-w-3xl">
              <span className="font-mono text-[9px] tracking-[0.4em] text-gold uppercase mb-3 flex items-center gap-2">
                <Globe className="w-3 h-3" /> Core Operations
              </span>
              <h2 className="font-serif text-2xl md:text-4xl font-light text-neutral-100 leading-snug uppercase tracking-wide">
                We actively acquire pristine springs and operate world-class water manufacturing across three key geographical regions: the <span className="text-gold font-normal">CIS</span>, <span className="text-gold font-normal">Middle East</span>, and <span className="text-gold font-normal">Europe</span>.
              </h2>
              <p className="font-sans text-xs md:text-sm text-neutral-400 font-light leading-relaxed mt-6">
                Our selective acquisition strategy targets high-altitude aquifers containing unique mineral compositions. By pairing natural spring purity with architectural manufacturing design, we deliver structured drinking assets to global collectors.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Section 3: Our Brands */}
      <div className="h-[120vh] relative w-full">
        <div className="sticky top-0 h-screen w-full flex items-center justify-center px-8 md:px-16 pointer-events-none">
          <motion.div
            style={{ opacity: opacity3, y: y3 }}
            className="w-full max-w-6xl mx-auto pointer-events-auto flex flex-col gap-4 sm:gap-6 md:gap-8"
          >
            <div>
              <span className="font-mono text-[9px] tracking-[0.4em] text-neutral-500 uppercase mb-2 block">
                Curation Index
              </span>
              <h2 className="font-serif text-2xl md:text-3xl font-light text-gold uppercase tracking-wider">
                Our Brands
              </h2>
            </div>

            {/* 4 Brand glassmorphism cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 w-full">
              {[
                {
                  name: "Ararat Springs",
                  origin: "ARMENIA",
                  desc: "Sourced directly from the volcanic fractures of the Armenian highlands, offering mineral richness and structural crispness.",
                  icon: "01",
                },
                {
                  name: "Beypazari Mineral Water",
                  origin: "TURKEY",
                  desc: "Beypazari Mineral Water 200 Ml X 6 Bottle – Premium Turkish Sparkling Mineral Water Naturally Carbonated And Rich In Minerals, Perfect For Refreshment Or Digestion",
                  icon: "02",
                },
                {
                  name: "Jermuk mineral water",
                  origin: "ARMENIA",
                  desc: "Jermuk mineral water is a prized Armenian treasure, celebrated for its unique volcanic origin and naturally balanced composition of essential minerals like calcium, magnesium, and bicarbonates.",
                  icon: "03",
                },
                {
                  name: "Zenith Legacy",
                  origin: "CIS / GLOBAL",
                  desc: "Our flagship limited reserve, filtered through gold filaments. Formulated for delicate palates and custom dining.",
                  icon: "04",
                },
              ].map((brand) => (
                <div
                  key={brand.name}
                  className="glass-panel p-3.5 sm:p-6 flex flex-col justify-between relative overflow-hidden group hover:border-gold/30 transition-all duration-500 aspect-auto sm:aspect-[3/4] min-h-[220px] sm:min-h-0"
                >
                  {/* Photo Placeholder / Video Embed */}
                  <div className="w-full h-20 sm:h-28 bg-[#09090a]/80 relative overflow-hidden border border-white/[0.04] mb-2 sm:mb-3 flex items-center justify-center">
                    {brand.icon === "01" ? (
                      <AraratVideo />
                    ) : brand.icon === "02" ? (
                      <>
                        <img
                          src="/1.jpg"
                          alt={brand.name}
                          className="absolute inset-0 w-full h-full object-cover opacity-85 mix-blend-luminosity group-hover:mix-blend-normal group-hover:opacity-100 transition-all duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#030303]/60 to-transparent pointer-events-none" />
                      </>
                    ) : brand.icon === "03" ? (
                      <>
                        <img
                          src="/2.jpg"
                          alt={brand.name}
                          className="absolute inset-0 w-full h-full object-cover opacity-85 mix-blend-luminosity group-hover:mix-blend-normal group-hover:opacity-100 transition-all duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#030303]/60 to-transparent pointer-events-none" />
                      </>
                    ) : brand.icon === "04" ? (
                      <LegacyVideo />
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(233,193,118,0.03),transparent)]" />
                        <Waves className="w-6 h-6 text-neutral-800 group-hover:text-gold/20 group-hover:scale-110 transition-all duration-700" />
                      </>
                    )}
                    <span className="absolute top-2 right-2 font-mono text-[9px] text-neutral-400 z-10 bg-black/60 px-1.5 py-0.5 border border-white/5">
                      {brand.icon}
                    </span>
                  </div>

                  {/* Title and details */}
                  <div className="flex-1 flex flex-col justify-start">
                    <h4 className="font-serif text-xs sm:text-base text-neutral-100 group-hover:text-gold transition-colors duration-300 uppercase tracking-wider">
                      {brand.name}
                    </h4>
                    <span className="font-mono text-[7px] sm:text-[8px] tracking-[0.2em] text-neutral-500 uppercase mt-0.5 sm:mt-1">
                      ORIGIN: {brand.origin}
                    </span>
                    <p className="font-sans text-[9px] sm:text-[11px] text-neutral-400 font-light mt-1.5 sm:mt-3 leading-relaxed line-clamp-3 sm:line-clamp-none">
                      {brand.desc}
                    </p>
                  </div>

                  {/* Versace-style ornamental geometric border pattern (Pure CSS/HTML) */}
                  <div className="absolute inset-0 pointer-events-none m-1.5 border border-gold/10 group-hover:border-gold/25 transition-colors duration-500">
                    <div className="absolute inset-0 border border-gold/5 m-0.5" />
                    {/* Corners */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-gold/40 group-hover:border-gold transition-colors duration-500" />
                    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-gold/40 group-hover:border-gold transition-colors duration-500" />
                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-gold/40 group-hover:border-gold transition-colors duration-500" />
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-gold/40 group-hover:border-gold transition-colors duration-500" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Section 4: Contacts */}
      <div className="h-screen relative w-full">
        <div className="sticky top-0 h-screen w-full flex items-center justify-center px-8 md:px-16 pointer-events-none">
          <motion.div
            style={{ opacity: opacity4, y: y4 }}
            className="w-full max-w-5xl mx-auto pointer-events-auto"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-16 items-start">
              {/* Left Column - Contact Form */}
              <div className="md:col-span-7 glass-panel p-5 sm:p-8 md:p-10 relative overflow-hidden group hover:border-gold/30 transition-all duration-500 w-full pointer-events-auto">
                {/* Versace-style ornamental geometric border pattern (Pure CSS/HTML) */}
                <div className="absolute inset-0 pointer-events-none m-1.5 border border-gold/10 group-hover:border-gold/25 transition-colors duration-500">
                  <div className="absolute inset-0 border border-gold/5 m-0.5" />
                  {/* Corners */}
                  <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-gold/40 group-hover:border-gold transition-colors duration-500" />
                  <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-gold/40 group-hover:border-gold transition-colors duration-500" />
                  <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-gold/40 group-hover:border-gold transition-colors duration-500" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-gold/40 group-hover:border-gold transition-colors duration-500" />
                </div>

                <div className="relative z-10 flex flex-col gap-5 sm:gap-6">
                  <div>
                    <span className="font-mono text-[9px] tracking-[0.4em] text-neutral-500 uppercase mb-2 block">
                      Inquire
                    </span>
                    <h2 className="font-serif text-2xl md:text-3xl font-light text-gold uppercase tracking-wider">
                      Secure Allocations
                    </h2>
                  </div>

                  {submitted ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-panel p-8 brutalist-border flex flex-col items-center justify-center text-center gap-4"
                    >
                      <div className="w-10 h-10 rounded-full border border-gold/30 flex items-center justify-center text-gold font-serif text-lg">
                        ✓
                      </div>
                      <div>
                        <h4 className="font-serif text-gold text-lg uppercase tracking-wider mb-2">Inquiry Prepared</h4>
                        <p className="font-sans text-xs text-neutral-400 leading-relaxed max-w-sm">
                          Your allocation request is prepared. Your default mail application has been prompted to send this to <span className="text-neutral-200 font-mono">a@avaev.com</span>. Please click send in your email client.
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <form className="flex flex-col gap-4 sm:gap-5 w-full" onSubmit={handleSubmit}>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="bg-transparent border-b border-neutral-800 focus:border-gold px-0 py-2.5 text-xs sm:text-sm font-sans tracking-wide outline-none text-neutral-200 transition-colors w-full"
                          required
                        />
                      </div>

                      <div className="relative">
                        <input
                          type="email"
                          placeholder="Email Address"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="bg-transparent border-b border-neutral-800 focus:border-gold px-0 py-2.5 text-xs sm:text-sm font-sans tracking-wide outline-none text-neutral-200 transition-colors w-full"
                          required
                        />
                      </div>

                      <div className="relative">
                        <textarea
                          placeholder="Message"
                          rows={3}
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          className="bg-transparent border-b border-neutral-800 focus:border-gold px-0 py-2.5 text-xs sm:text-sm font-sans tracking-wide outline-none text-neutral-200 transition-colors w-full resize-none"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        className="mt-3 w-full md:w-auto self-start px-6 sm:px-8 py-3 bg-neutral-900/60 backdrop-blur-sm border border-neutral-800 hover:border-gold hover:bg-[#E9C176] hover:text-[#030303] text-neutral-300 font-sans uppercase tracking-[0.2em] text-xs transition-all duration-300 cursor-pointer"
                      >
                        Submit Inquiries
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Right Column - Corporate Info */}
              <div className="md:col-span-5 glass-panel p-5 sm:p-8 md:p-10 relative overflow-hidden group hover:border-gold/30 transition-all duration-500 w-full pointer-events-auto">
                {/* Versace-style ornamental geometric border pattern (Pure CSS/HTML) */}
                <div className="absolute inset-0 pointer-events-none m-1.5 border border-gold/10 group-hover:border-gold/25 transition-colors duration-500">
                  <div className="absolute inset-0 border border-gold/5 m-0.5" />
                  {/* Corners */}
                  <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-gold/40 group-hover:border-gold transition-colors duration-500" />
                  <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-gold/40 group-hover:border-gold transition-colors duration-500" />
                  <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-gold/40 group-hover:border-gold transition-colors duration-500" />
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-gold/40 group-hover:border-gold transition-colors duration-500" />
                </div>

                <div className="relative z-10 flex flex-col gap-6 sm:gap-8">
                  <div>
                    <span className="font-mono text-[9px] tracking-[0.4em] text-gold uppercase mb-2 block">
                      Headquarters
                    </span>
                    <div className="font-serif text-lg sm:text-xl text-neutral-200 italic leading-loose flex flex-col gap-1">
                      <span className="font-bold">ZenithAqua L.L.C.</span>
                      <span className="font-bold">Dubai, Business Bay</span>
                      <span className="font-bold">Burlington Tower, Office 3504</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 font-mono text-[9px] sm:text-[10px] text-neutral-400 tracking-wider">
                    <a
                      href="tel:+971527468984"
                      className="flex items-center gap-3 hover:text-gold transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-neutral-600" />
                      +971 (52) 746-8984
                    </a>
                    <a
                      href="mailto:zenithaquauae@gmail.com"
                      className="flex items-center gap-3 hover:text-gold transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-neutral-600" />
                      zenithaquauae@gmail.com
                    </a>
                    <span className="flex items-center gap-3">
                      <ShieldCheck className="w-3.5 h-3.5 text-neutral-600" />
                      Certified Mineral Spring Operations
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
