import { motion } from 'framer-motion';
import { Activity, Wifi, WifiOff } from 'lucide-react';
import { useStore } from '../store';
import { formatNumber, formatHashrate } from '../utils/format';

interface StatusBarProps {
  isConnected: boolean;
}

export function StatusBar({ isConnected }: StatusBarProps) {
  const { chainMode, btcBlocks, btcHashrate, ethNetworkStats } = useStore();
  
  const latestBtcBlock = btcBlocks[0];
  
  return (
    <motion.header 
      className="h-14 glass-strong flex items-center justify-between px-6 border-b border-cyber-teal-700/30"
      initial={{ y: -56 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyber-teal-400 to-cyber-teal-600 flex items-center justify-center">
            <Activity className="w-5 h-5 text-dark-900" />
          </div>
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyber-teal-400 animate-pulse" />
        </div>
        <h1 className="font-display text-xl font-bold tracking-wider">
          <span className="text-cyber-teal-400">BLOCKCHAIN</span>
          <span className="text-white ml-2">PULSE</span>
        </h1>
      </div>
      
      {/* Stats */}
      <div className="flex items-center gap-8">
        {chainMode === 'btc' && latestBtcBlock && (
          <>
            <div className="text-sm">
              <span className="text-gray-500">Block Height</span>
              <span className="ml-2 text-cyber-teal-400 font-mono font-bold">
                {formatNumber(latestBtcBlock.height, 0)}
              </span>
            </div>
            <div className="text-sm">
              <span className="text-gray-500">Hashrate</span>
              <span className="ml-2 text-cyber-teal-400 font-mono font-bold">
                {formatHashrate(btcHashrate)}
              </span>
            </div>
          </>
        )}
        
        {chainMode === 'eth' && ethNetworkStats && (
          <>
            <div className="text-sm">
              <span className="text-gray-500">Epoch</span>
              <span className="ml-2 text-cyber-teal-400 font-mono font-bold">
                {formatNumber(ethNetworkStats.currentEpoch, 0)}
              </span>
            </div>
            <div className="text-sm">
              <span className="text-gray-500">Slot</span>
              <span className="ml-2 text-cyber-teal-400 font-mono font-bold">
                {formatNumber(ethNetworkStats.currentSlot, 0)}
              </span>
            </div>
            <div className="text-sm">
              <span className="text-gray-500">Base Fee</span>
              <span className="ml-2 text-cyber-teal-400 font-mono font-bold">
                {ethNetworkStats.baseFee} Gwei
              </span>
            </div>
          </>
        )}
      </div>
      
      {/* Connection Status */}
      <div className="flex items-center gap-2">
        {isConnected ? (
          <motion.div 
            className="flex items-center gap-2 text-cyber-teal-400"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Wifi className="w-4 h-4" />
            <span className="text-xs font-mono">LIVE</span>
            <span className="w-2 h-2 rounded-full bg-cyber-teal-400 animate-pulse" />
          </motion.div>
        ) : (
          <div className="flex items-center gap-2 text-gray-500">
            <WifiOff className="w-4 h-4" />
            <span className="text-xs font-mono">OFFLINE</span>
          </div>
        )}
      </div>
    </motion.header>
  );
}
