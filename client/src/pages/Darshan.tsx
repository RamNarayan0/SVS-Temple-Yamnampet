import React from 'react';
import { Link } from 'react-router-dom';

export default function Darshan() {
  const categories = [
    { title: 'General Darshan', title_te: 'సాధారణ దర్శనం', desc: 'Regular darshan available for all devotees during temple hours.', icon: '🙏' },
    { title: 'Special Darshan', title_te: 'ప్రత్యేక దర్శనం', desc: 'Special darshan with priority access.', icon: '✨' },
    { title: 'Senior Citizen Darshan', title_te: 'వృద్ధుల దర్శనం', desc: 'Dedicated darshan for senior citizens.', icon: '👴' },
    { title: 'Divyang Darshan', title_te: 'దివ్యాంగుల దర్శనం', desc: 'Accessible darshan for differently-abled devotees.', icon: '♿' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <span className="text-temple-gold text-sm font-semibold tracking-widest uppercase">Divine Blessings</span>
        <h1 className="text-3xl font-bold text-temple-maroon mt-2">Darshan Information</h1>
        <p className="text-gray-500 mt-2 text-sm italic">Darshan categories and timings pending verification by temple administration.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {categories.map(cat => (
          <div key={cat.title} className="bg-white rounded-xl p-6 border border-temple-gold/10 shadow-sm">
            <span className="text-4xl">{cat.icon}</span>
            <h3 className="font-bold text-temple-maroon text-lg mt-3">{cat.title}</h3>
            <p className="text-sm text-gray-400">{cat.title_te}</p>
            <p className="text-gray-600 mt-3 text-sm">{cat.desc}</p>
            <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
              <p className="text-xs text-yellow-700 font-medium">⏰ Timings: Pending verification by temple administration.</p>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mt-10 bg-white rounded-xl p-8 max-w-2xl mx-auto border border-gray-100">
        <h3 className="text-lg font-semibold text-temple-maroon mb-2">Want to know more?</h3>
        <p className="text-gray-500 text-sm mb-4">Visit the temple or contact administration for the latest darshan information.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/visit" className="px-6 py-2.5 bg-temple-maroon text-white rounded-lg hover:bg-temple-maroon/90 transition">Visit Info</Link>
          <Link to="/contact" className="px-6 py-2.5 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition">Contact</Link>
        </div>
      </div>
    </div>
  );
}