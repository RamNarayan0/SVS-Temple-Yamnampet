import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Temple from './pages/Temple';
import Sevas from './pages/Sevas';
import SevaDetails from './pages/SevaDetails';
import Darshan from './pages/Darshan';
import Booking from './pages/Booking';
import Festivals from './pages/Festivals';
import FestivalDetails from './pages/FestivalDetails';
import Gallery from './pages/Gallery';
import Visit from './pages/Visit';
import Contact from './pages/Contact';
import Donate from './pages/Donate';
import FAQ from './pages/FAQ';
import Auth from './pages/Auth';
import Admin from './pages/Admin';
import MyBookings from './pages/MyBookings';
import BookingDetails from './pages/BookingDetails';
import Account from './pages/Account';
import NotFound from './pages/NotFound';

const GOOGLE_CLIENT_ID = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '1047648329482-demo-temple-client.apps.googleusercontent.com';

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/temple" element={<Temple />} />
              <Route path="/sevas" element={<Sevas />} />
              <Route path="/sevas/:slug" element={<SevaDetails />} />
              <Route path="/darshan" element={<Darshan />} />
              <Route path="/booking" element={<Booking />} />
              <Route path="/my-bookings" element={<MyBookings />} />
              <Route path="/my-bookings/:bookingId" element={<BookingDetails />} />
              <Route path="/bookings/my" element={<MyBookings />} />
              <Route path="/account" element={<Account />} />
              <Route path="/festivals" element={<Festivals />} />
              <Route path="/festivals/:slug" element={<FestivalDetails />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/visit" element={<Visit />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/donate" element={<Donate />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/register" element={<Auth />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            {/* Admin has its own layout */}
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}
