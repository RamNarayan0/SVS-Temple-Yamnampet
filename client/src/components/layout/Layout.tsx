import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import TempleAudioPlayer from '../audio/TempleAudioPlayer';

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-temple-ivory">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <TempleAudioPlayer />
    </div>
  );
}


