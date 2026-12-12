import { useEffect } from 'react';
import { LayoutShell } from './components/LayoutShell';
import { HardwareLibraryScreen } from './screens/HardwareLibraryScreen';
import { ModelScreen } from './screens/ModelScreen';
import { ProposedSystemScreen } from './screens/ProposedSystemScreen';
import { SafetyMonitoringScreen } from './screens/SafetyMonitoringScreen';
import { TestingLabScreen } from './screens/TestingLabScreen';
import { useSimulationStore } from './store/useSimulationStore';

export function App() {
  const activeScreen = useSimulationStore((s) => s.activeScreen);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const tick = useSimulationStore((s) => s.tick);

  // Delta-time simulation loop via requestAnimationFrame (clamped <= 50ms)
  useEffect(() => {
    tick(0.016);
  }, [tick]);

  useEffect(() => {
    if (!isRunning) return;
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      tick(dtSec);
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [isRunning, tick]);

  const renderScreen = () => {
    switch (activeScreen) {
      case 'model':
        return <ModelScreen />;
      case 'proposed':
        return <ProposedSystemScreen />;
      case 'safety':
        return <SafetyMonitoringScreen />;
      case 'hardware':
        return <HardwareLibraryScreen />;
      case 'testing':
        return <TestingLabScreen />;
      default:
        return <ModelScreen />;
    }
  };

  return <LayoutShell>{renderScreen()}</LayoutShell>;
}

export default App;
