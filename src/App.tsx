import React from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Features } from './components/Features';
import { Architecture } from './components/Architecture';
import { Benchmarks } from './components/Benchmarks';
import { Faq } from './components/Faq';
import { Footer } from './components/Footer';

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#19191D] font-sans antialiased overflow-x-clip selection:bg-[#497EE9]/20 selection:text-[#19191D]">
        <Navbar />
        <main>
          <Hero />
          <Features />
          <Architecture />
          <Benchmarks />
          <Faq />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
};

export default App;
