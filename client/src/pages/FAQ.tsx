import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import type { FAQ as FAQType } from '../types';

export default function FAQ() {
  const [faqs, setFaqs] = useState<FAQType[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const params = search ? `/faqs/search?q=${search}` : `/faqs${category ? `?category=${category}` : ''}`;
    api.get(params).then(r => { if (r.data.success) setFaqs(r.data.data || []); }).catch(() => {});
  }, [search, category]);

  const categories = ['', 'GENERAL', 'BOOKING', 'DARSHAN', 'VISIT', 'DONATION'];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-temple-maroon">Frequently Asked Questions</h1>
        <p className="text-gray-500 mt-2">Find answers to common questions about the temple</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input type="text" placeholder="Search questions..." value={search} onChange={e => { setSearch(e.target.value); setCategory(''); }}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-temple-gold focus:border-temple-gold outline-none" />
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map(cat => (
          <button key={cat} onClick={() => { setCategory(cat); setSearch(''); }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${category === cat ? 'bg-temple-maroon text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {cat || 'All'}
          </button>
        ))}
      </div>

      {/* FAQ Accordion */}
      <div className="space-y-3">
        {faqs.map(faq => (
          <div key={faq.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <button onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
              className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-gray-50 transition">
              <span className="font-medium text-temple-maroon">{faq.question}</span>
              <span className={`text-gray-400 transition-transform ${openId === faq.id ? 'rotate-180' : ''}`}>▼</span>
            </button>
            {openId === faq.id && (
              <div className="px-5 pb-5 pt-0">
                <div className="border-t border-gray-100 pt-3">
                  <p className="text-gray-600 text-sm leading-relaxed">{faq.answer}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {faqs.length === 0 && (
        <div className="text-center py-12">
          <span className="text-3xl mb-3 block">❓</span>
          <p className="text-gray-500">{search ? 'No questions match your search.' : 'FAQs will be added soon.'}</p>
        </div>
      )}
    </div>
  );
}