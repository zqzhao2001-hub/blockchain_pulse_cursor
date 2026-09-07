import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from './store';
import { useBTCData } from './hooks/useBTCData';
import { useETHData } from './hooks/useETHData';
import { StatusBar } from './components/StatusBar';
import { ControlPanel } from './components/ControlPanel';
import { TransactionSidebar } from './components/TransactionSidebar';
import { BTCCanvas } from './components/BTCCanvas';
import { ETHCanvas } from './components/ETHCanvas';

function App() {
  const { chainMode, isLoading } = useStore();
  const [isConnected, setIsConnected] = useState(false);
  
  // Initialize data hooks
  useBTCData();
  useETHData();
  
  // Simulate connection status
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsConnected(true);
    }, 1500);
    
    return () => clearTimeout(timeout);
  }, []);
  
  return (
    <div className="h-screen w-screen flex flex-col bg-dark-900 overflow-hidden">
      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-50 bg-dark-900 flex items-center justify-center"
          >
            <div className="text-center">
              <motion.div
                className="w-16 h-16 border-4 border-cyber-teal-500 border-t-transparent rounded-full mx-auto mb-4"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
              <div className="font-display text-xl text-cyber-teal-400">
                Loading {chainMode.toUpperCase()} Data...
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Status Bar */}
      <StatusBar isConnected={isConnected} />
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Control Panel */}
        <ControlPanel />
        
        {/* Main Canvas */}
        <main className="flex-1 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {chainMode === 'btc' ? (
              <motion.div
                key="btc"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0"
              >
                <BTCCanvas />
              </motion.div>
            ) : (
              <motion.div
                key="eth"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0"
              >
                <ETHCanvas />
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Decorative corner elements */}
          <CornerDecoration position="top-left" />
          <CornerDecoration position="top-right" />
          <CornerDecoration position="bottom-left" />
          <CornerDecoration position="bottom-right" />
        </main>
        
        {/* Transaction Sidebar */}
        <TransactionSidebar />
      </div>
      
      {/* Scanlines overlay for cyberpunk effect */}
      <div 
        className="fixed inset-0 pointer-events-none z-40 opacity-[0.02]"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.3) 2px, rgba(0,0,0,0.3) 4px)',
        }}
      />
    </div>
  );
}

function CornerDecoration({ position }: { position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' }) {
  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4 rotate-90',
    'bottom-left': 'bottom-4 left-4 -rotate-90',
    'bottom-right': 'bottom-4 right-4 rotate-180',
  };
  
  return (
    <div className={`absolute ${positionClasses[position]} w-8 h-8 pointer-events-none opacity-30`}>
      <div className="absolute top-0 left-0 w-full h-0.5 bg-cyber-teal-500" />
      <div className="absolute top-0 left-0 w-0.5 h-full bg-cyber-teal-500" />
    </div>
  );
}

export default App;
