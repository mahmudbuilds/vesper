export interface Scenario {
  id: string;
  label: string;
  iconName: 'sparkles' | 'wand' | 'messageSquare' | 'refresh';
  text: string;
  hiddenOnMobile?: boolean;
}

export const SCENARIOS: Record<string, string> = {
  optimal: `"O(1) Cache Design: Pair a Hash Map with a Doubly Linked List. The hash map provides constant-time key lookups, while the doubly linked list maintains access recency with O(1) node splicing at the head and tail eviction."`,
  refactor: `"Refactor Pattern: Extract sentinel head and tail nodes into a typed DoublyLinkedList<K, V> helper so pointer mutations stay isolated, null-safe, and straightforward to unit test."`,
  edge: `"Test Case Checklist: 1) Capacity = 0 or 1. 2) Updating an existing key refreshes recency without incrementing size. 3) Boundary hits on head/tail sentinels. 4) Deterministic eviction order under repeated writes."`,
  state: `"Local-First State Persistence: Active tabs, command palette selections, and workspace HUD positions sync immediately to browser storage so your session restores with zero network roundtrips."`,
};

export const SCENARIO_CHIPS: Array<{ id: string; label: string; icon: string; hiddenOnMobile?: boolean }> = [
  { id: 'optimal', label: '⚡ O(1) Complexity', icon: 'sparkles' },
  { id: 'refactor', label: '✨ Refactor Pattern', icon: 'wand' },
  { id: 'edge', label: '🧪 Test Cases', icon: 'messageSquare', hiddenOnMobile: true },
  { id: 'state', label: '📐 Local-First State', icon: 'refresh', hiddenOnMobile: true },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How does Vesper maintain 60 FPS GPU-composited animations?',
    answer: 'Every motion transition in Vesper animates strictly compositor-friendly properties (transform and opacity) driven by spring physics in Motion. Avoiding layout-thrashing CSS properties keeps frame times well inside the 16.6ms 60 FPS budget.',
  },
  {
    id: 'faq-2',
    question: 'How does local-first state persistence work?',
    answer: 'Workspace preferences—including active code buffers, selected command palette tabs, and HUD visibility—are persisted locally in the browser via localStorage and hydrated synchronously on load with zero backend latency.',
  },
  {
    id: 'faq-3',
    question: 'What keyboard shortcuts are supported in the workspace UI?',
    answer: 'Press Esc or Cmd/Ctrl + H to toggle the floating command palette, use the Arrow keys to reposition the spatial HUD preview, and press Cmd/Ctrl + Enter to trigger quick command dispatch from the interactive footer.',
  },
  {
    id: 'faq-4',
    question: 'What technologies power Vesper?',
    answer: 'Vesper is built with React 19, TypeScript, Tailwind CSS, Vite 6, and Motion (framer-motion). It is designed as a focused UI engineering exploration of keyboard-first workflows and desktop-grade web micro-interactions.',
  },
];

export const WORKSPACE_INTEGRATIONS = [
  { name: 'VS Code', color: 'bg-sky-500' },
  { name: 'Neovim', color: 'bg-emerald-500' },
  { name: 'Zed', color: 'bg-blue-500' },
  { name: 'Raycast', color: 'bg-rose-500' },
  { name: 'Linear', color: 'bg-indigo-500' },
  { name: 'GitHub', color: 'bg-zinc-700' },
  { name: 'Warp Terminal', color: 'bg-cyan-500' },
];
