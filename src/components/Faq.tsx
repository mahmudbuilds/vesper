import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/content';

export const Faq: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const toggleFaq = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section id="faq" className="py-20 sm:py-24 max-w-3xl mx-auto px-4 sm:px-6 border-t border-gray-100">
      <div className="text-center mb-10 sm:mb-12">
        <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#19191D]">
          Questions & implementation notes
        </h2>
      </div>

      <div className="space-y-3 font-sans text-sm">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          const panelId = `${item.id}-panel`;
          return (
            <div
              key={item.id}
              className={`rounded-xl border transition-colors duration-150 overflow-hidden ${
                isOpen ? 'border-blue-300/90 bg-blue-50/35' : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleFaq(item.id)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="faq-question w-full flex items-center justify-between p-4 sm:p-5 text-left font-medium text-sm sm:text-base text-[#19191D] hover:text-blue-700 transition-colors cursor-pointer gap-3"
              >
                <span>{item.question}</span>
                <span
                  className={`faq-chevron text-gray-500 shrink-0 size-6 rounded-full bg-gray-100 flex items-center justify-center transition-transform duration-200 ease-out ${
                    isOpen ? 'rotate-180 text-blue-600 bg-blue-100/70' : ''
                  }`}
                >
                  <ChevronDown className="size-4" />
                </span>
              </button>

              <div id={panelId} role="region" className={`accordion-wrapper ${isOpen ? 'open' : ''}`}>
                <div className="accordion-content">
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 text-[#525B70] text-xs sm:text-sm leading-relaxed border-t border-blue-100/70 pt-3">
                    {item.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
