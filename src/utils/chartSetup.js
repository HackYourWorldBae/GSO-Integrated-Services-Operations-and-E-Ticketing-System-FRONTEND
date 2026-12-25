/**
 * chartSetup.js — Tree-shaken Chart.js registration containing ONLY the
 * controllers, elements, scales, and plugins actually used in GSO analytics.
 */

import {
  Chart,
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';

let _registered = false;
if (!_registered) {
  Chart.register(
    BarController,
    BarElement,
    DoughnutController,
    ArcElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend
  );
  _registered = true;
}

export { Chart };

/**
 * Lightweight animation config tuned for Intel i3 / integrated GPU and
 * honoring prefers-reduced-motion.
 */
export function getChartAnimationConfig() {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  return { duration: 250 };
}
