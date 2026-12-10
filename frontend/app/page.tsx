'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { Preloader } from '@/components/landing/Preloader';
import { CustomCursor } from '@/components/landing/CustomCursor';
import { ReportBook3D } from '@/components/landing/ReportBook3D';
import { ChapterRail } from '@/components/landing/ChapterRail';
import { CommandPalette } from '@/components/landing/CommandPalette';
import { Navbar } from '@/components/landing/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { SignalSection } from '@/components/landing/SignalSection';
import { EnrichmentSection } from '@/components/landing/EnrichmentSection';
import { RedactionSection } from '@/components/landing/RedactionSection';
import { FormatsSection } from '@/components/landing/FormatsSection';
import { SignedFooterSection } from '@/components/landing/SignedFooterSection';
import { SampleReportModal } from '@/components/landing/SampleReportModal';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = [
  'hero',
  'signal',
  'enrichment',
  'redaction',
  'formats',
  'signed',
];

export default function LandingPage() {
  const [preloaded, setPreloaded] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [showCmd, setShowCmd] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCmd((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let rafCallback: ((time: number) => void) | null = null;

    if (!prefersReducedMotion) {
      const lenis = new Lenis({
        lerp: 0.085,
        wheelMultiplier: 1,
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', () => {
        ScrollTrigger.update();
      });

      rafCallback = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(window.scrollY / docHeight);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.01 }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
      if (rafCallback) gsap.ticker.remove(rafCallback);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -20 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="rs-grain relative min-h-screen w-full overflow-x-hidden bg-[#f2ede4] text-[#141413] md:cursor-none">
      <Preloader onComplete={() => setPreloaded(true)} />
      <ReportBook3D />
      <CustomCursor />
      <ChapterRail
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onNavigate={scrollToSection}
      />

      <Navbar
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onNavigate={scrollToSection}
        onOpenSample={() => setShowSampleModal(true)}
        onOpenCommand={() => setShowCmd(true)}
      />

      <main className="relative z-10">
        <HeroSection
          ready={preloaded}
          onOpenSample={() => setShowSampleModal(true)}
          onScrollNext={() => scrollToSection('signal')}
        />
        <SignalSection />
        <EnrichmentSection />
        <RedactionSection />
        <FormatsSection onOpenSample={() => setShowSampleModal(true)} />
        <SignedFooterSection
          onOpenSample={() => setShowSampleModal(true)}
          onScrollTop={scrollToTop}
        />
      </main>

      <SampleReportModal
        open={showSampleModal}
        onClose={() => setShowSampleModal(false)}
      />
      <CommandPalette
        open={showCmd}
        onClose={() => setShowCmd(false)}
        onNavigate={scrollToSection}
        onOpenSample={() => setShowSampleModal(true)}
      />
    </div>
  );
}
