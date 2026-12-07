export type ScenarioIconName = 'gauge' | 'gitBranch' | 'checkCircle' | 'hardDrive';

export interface ScenarioChip {
  id: string;
  label: string;
  icon: ScenarioIconName;
  hiddenOnMobile?: boolean;
}

export const SCENARIOS: Record<string, string> = {
  optimal:
    'O(1) Cache Design: Pair a hash map with a doubly linked list. The map gives constant-time key lookup, while the list tracks recency with O(1) node splicing at the head and eviction from the tail.',
  refactor:
    'Refactor Pattern: Extract sentinel head and tail nodes into a typed DoublyLinkedList<K, V> helper so pointer mutations stay isolated, null-safe, and straightforward to unit test.',
  edge:
    'Test Checklist: 1) Capacity of 0 or 1. 2) Updating an existing key refreshes recency without incrementing size. 3) Sentinel boundary safety on head and tail. 4) Deterministic eviction order under repeated writes.',
  state:
    'Local-First State: Active editor buffers, selected command tabs, and HUD visibility sync directly to localStorage so your session restores synchronously on load.',
};

export const SCENARIO_CHIPS: ScenarioChip[] = [
  { id: 'optimal', label: 'O(1) Complexity', icon: 'gauge' },
  { id: 'refactor', label: 'Refactor Pattern', icon: 'gitBranch' },
  { id: 'edge', label: 'Test Cases', icon: 'checkCircle', hiddenOnMobile: true },
  { id: 'state', label: 'Local-First State', icon: 'hardDrive', hiddenOnMobile: true },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How does Vesper keep interactions smooth without dropped frames?',
    answer:
      'Interactive transitions animate compositor-only properties (transform, opacity, and clip-path) instead of layout-triggering width, height, or top/left rules. Heavy blur layers and continuous mouse-tracking re-renders are avoided so input stays immediate.',
  },
  {
    id: 'faq-2',
    question: 'How does local-first state persistence work?',
    answer:
      'Active code buffers, selected command palette tabs, and HUD visibility are written to localStorage and hydrated synchronously on initial render with no network roundtrips.',
  },
  {
    id: 'faq-3',
    question: 'Which keyboard shortcuts work inside the workspace?',
    answer:
      'Press Esc or Cmd/Ctrl + H to toggle the floating command palette, click or focus the spatial controller to reposition the preview HUD with arrow keys, and press Cmd/Ctrl + Enter to dispatch a command from the keycap section.',
  },
  {
    id: 'faq-4',
    question: 'What stack powers Vesper?',
    answer:
      'Vesper is built with React 19, TypeScript, Tailwind CSS, Vite 6, and Motion (framer-motion). It is a focused frontend engineering study of keyboard-driven workflows and desktop-grade web interactions.',
  },
];

export const WORKSPACE_INTEGRATIONS = [
  { name: 'VS Code', detail: 'Editor buffers & split views' },
  { name: 'Neovim', detail: 'Modal & keyboard navigation' },
  { name: 'Zed', detail: 'Sub-frame compositor budgets' },
  { name: 'Raycast', detail: 'Instant command palettes' },
  { name: 'Linear', detail: 'Shortcut-first triage flows' },
  { name: 'GitHub', detail: 'Diffs & issue context' },
  { name: 'Warp', detail: 'Block-based terminal output' },
];

export const CORE_STACK = [
  { name: 'React 19', role: 'Component model & state' },
  { name: 'TypeScript', role: 'Strict static contracts' },
  { name: 'Tailwind CSS', role: 'Design tokens & layout' },
  { name: 'Motion', role: 'Spring-damped physics' },
  { name: 'Vite 6', role: 'Fast ESM bundling' },
  { name: 'Web Storage', role: 'Synchronous local hydration' },
];
