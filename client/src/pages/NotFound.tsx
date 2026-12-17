import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <span className="text-6xl mb-4 block">🙏</span>
        <h1 className="text-4xl font-bold text-temple-maroon mb-3">Page Not Found</h1>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="px-8 py-3 bg-temple-maroon text-white font-semibold rounded-xl hover:bg-temple-maroon/90 transition">Go Home</Link>
          <Link to="/sevas" className="px-8 py-3 border border-gray-300 text-gray-600 rounded-xl hover:bg-gray-50 transition">Browse Sevas</Link>
          <Link to="/contact" className="px-8 py-3 border border-gray-300 text-gray-600 rounded-xl hover:bg-gray-50 transition">Contact Us</Link>
        </div>
      </div>
    </div>
  );
}