import React from 'react';
import { WORKSPACE_INTEGRATIONS, CORE_STACK } from '../data/content';

export const Benchmarks: React.FC = () => {
  return (
    <section
      id="benchmarks"
      className="py-20 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 border-t border-gray-100"
    >
      <div className="max-w-2xl mb-10 sm:mb-12">
        <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#19191D] text-balance">
          Built to sit naturally alongside modern developer tools
        </h2>
        <p className="mt-3 text-base text-[#525B70] leading-relaxed">
          Interaction patterns inspired by native editors and launchers, implemented on a lean web stack.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10">
        {/* Workflow Ecosystem */}
        <div className="lg:col-span-7">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#525B70] mb-4">
            Familiar Workflows
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {WORKSPACE_INTEGRATIONS.map((tool) => (
              <div
                key={tool.name}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#F8F9FC] border border-gray-200/80"
              >
                <span className="font-medium text-sm text-[#19191D]">{tool.name}</span>
                <span className="text-xs text-[#525B70] text-right">{tool.detail}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Core Stack */}
        <div className="lg:col-span-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#525B70] mb-4">
            Core Stack
          </h3>
          <div className="divide-y divide-gray-200/80 rounded-xl border border-gray-200/80 bg-white overflow-hidden">
            {CORE_STACK.map((item) => (
              <div key={item.name} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="font-mono text-xs font-medium text-[#19191D]">{item.name}</span>
                <span className="text-xs text-[#525B70]">{item.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
