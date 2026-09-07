import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store';
import { satsToBTC, formatNumber, truncateHash, timeAgo } from '../utils/format';
import type { BTCBlock, BTCPendingBlock } from '../types';

export function BTCCanvas() {
  const { btcBlocks, btcPendingBlocks, btcMempool, setSelectedBlock } = useStore();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [hoveredBlock, setHoveredBlock] = useState<BTCBlock | BTCPendingBlock | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  
  // Mempool visualization data
  const mempoolBubbles = useMemo(() => {
    if (!btcMempool?.fee_histogram) return [];
    
    return btcMempool.fee_histogram.slice(0, 20).map((item, index) => ({
      feeRate: item[0],
      vsize: item[1],
      x: 10 + Math.random() * 15,
      y: 20 + (index * 3) + Math.random() * 5,
      size: Math.min(Math.max(Math.sqrt(item[1] / 1000), 5), 30),
    }));
  }, [btcMempool]);
  
  const handleMouseMove = useCallback((e: React.MouseEvent, block: BTCBlock | BTCPendingBlock) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setTooltipPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
    setHoveredBlock(block);
  }, []);
  
  const handleMouseLeave = useCallback(() => {
    setHoveredBlock(null);
  }, []);
  
  // Calculate max fee for color scaling
  const maxFee = useMemo(() => {
    const confirmedMax = btcBlocks.reduce((max, b) => Math.max(max, b.fee), 0);
    const pendingMax = btcPendingBlocks.reduce((max, b) => Math.max(max, b.totalFees), 0);
    return Math.max(confirmedMax, pendingMax, 10000000);
  }, [btcBlocks, btcPendingBlocks]);
  
  return (
    <div 
      ref={canvasRef}
      className="flex-1 relative overflow-hidden"
    >
      {/* Background Grid */}
      <div className="absolute inset-0 grid-bg opacity-50" />
      
      {/* Particle Background */}
      <ParticleBackground />
      
      {/* Main Content */}
      <div className="absolute inset-0 flex items-center">
        {/* Mempool Area (Left) */}
        <div className="w-1/4 h-full flex flex-col items-center justify-center relative">
          <div className="text-center mb-4">
            <h3 className="text-sm text-gray-500 uppercase tracking-wider">Mempool</h3>
            <div className="text-2xl font-mono text-cyber-teal-400">
              {btcMempool ? formatNumber(btcMempool.count) : '-'}
            </div>
            <div className="text-xs text-gray-500">pending txs</div>
          </div>
          
          {/* Mempool Bubbles */}
          <div className="relative w-full h-64">
            {mempoolBubbles.map((bubble, index) => (
              <motion.div
                key={index}
                className="absolute rounded-full bg-cyber-teal-500/30 border border-cyber-teal-500/50"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ 
                  scale: 1, 
                  opacity: 0.6,
                  x: [0, 10, -10, 0],
                  y: [0, -5, 5, 0],
                }}
                transition={{ 
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  delay: index * 0.1,
                }}
                style={{
                  width: bubble.size,
                  height: bubble.size,
                  left: `${bubble.x}%`,
                  top: `${bubble.y}%`,
                }}
              />
            ))}
          </div>
          
          {/* Flow Arrow */}
          <motion.div 
            className="absolute right-0 top-1/2 -translate-y-1/2"
            animate={{ x: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <svg width="60" height="20" viewBox="0 0 60 20" className="text-cyber-teal-500/50">
              <path 
                d="M0 10 L50 10 M40 5 L50 10 L40 15" 
                stroke="currentColor" 
                strokeWidth="2" 
                fill="none"
                strokeDasharray="5,5"
              />
            </svg>
          </motion.div>
        </div>
        
        {/* Pending Blocks (Center-Right) */}
        <div className="w-1/4 h-full flex flex-col items-center justify-center px-4">
          <h3 className="text-sm text-gray-500 uppercase tracking-wider mb-4">Pending Blocks</h3>
          <div className="flex flex-col gap-3">
            <AnimatePresence mode="popLayout">
              {btcPendingBlocks.slice(0, 4).map((block, index) => (
                <PendingBlockNode
                  key={`pending-${index}`}
                  block={block}
                  index={index}
                  maxFee={maxFee}
                  onMouseMove={(e) => handleMouseMove(e, block)}
                  onMouseLeave={handleMouseLeave}
                />
              ))}
            </AnimatePresence>
          </div>
          
          {/* Flow Arrow */}
          <motion.div 
            className="absolute right-0 top-1/2 -translate-y-1/2"
            animate={{ x: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <svg width="60" height="20" viewBox="0 0 60 20" className="text-cyber-teal-500/50">
              <path 
                d="M0 10 L50 10 M40 5 L50 10 L40 15" 
                stroke="currentColor" 
                strokeWidth="2" 
                fill="none"
              />
            </svg>
          </motion.div>
        </div>
        
        {/* Confirmed Blocks (Right) */}
        <div className="w-1/2 h-full flex items-center px-8 overflow-x-auto">
          <div className="flex items-center gap-2">
            <AnimatePresence mode="popLayout">
              {btcBlocks.slice(0, 8).map((block, index) => (
                <ConfirmedBlockNode
                  key={block.hash}
                  block={block}
                  index={index}
                  maxFee={maxFee}
                  isLatest={index === 0}
                  onClick={() => setSelectedBlock(block)}
                  onMouseMove={(e) => handleMouseMove(e, block)}
                  onMouseLeave={handleMouseLeave}
                />
              ))}
            </AnimatePresence>
            
            {/* Chain continuation indicator */}
            <div className="flex items-center gap-1 text-gray-600">
              <span className="w-2 h-2 rounded-full bg-gray-600" />
              <span className="w-2 h-2 rounded-full bg-gray-600" />
              <span className="w-2 h-2 rounded-full bg-gray-600" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Labels */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-around text-center">
        <div className="px-4 py-2 rounded-full bg-dark-800/80 border border-dark-600">
          <span className="text-xs text-gray-500">Transaction Pool</span>
        </div>
        <div className="px-4 py-2 rounded-full bg-dark-800/80 border border-cyber-teal-700/50">
          <span className="text-xs text-gray-500">Next Blocks (Pending)</span>
        </div>
        <div className="px-4 py-2 rounded-full bg-dark-800/80 border border-cyber-teal-500/50">
          <span className="text-xs text-cyber-teal-400">Confirmed Blockchain</span>
        </div>
      </div>
      
      {/* Tooltip */}
      <AnimatePresence>
        {hoveredBlock && (
          <BlockTooltip 
            block={hoveredBlock} 
            position={tooltipPos}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function PendingBlockNode({
  block,
  index,
  maxFee,
  onMouseMove,
  onMouseLeave,
}: {
  block: BTCPendingBlock;
  index: number;
  maxFee: number;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseLeave: () => void;
}) {
  const feeRatio = Math.min(block.totalFees / maxFee, 1);
  const opacity = 0.3 + (feeRatio * 0.5);
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100, scale: 0.8 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="relative cursor-pointer group"
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <div 
        className="w-28 h-20 rounded-lg border-2 border-dashed border-cyber-teal-500/50 
                   flex flex-col items-center justify-center transition-all
                   group-hover:border-cyber-teal-400 group-hover:shadow-neon-teal-soft"
        style={{ 
          background: `rgba(0, 128, 128, ${opacity})`,
        }}
      >
        <div className="text-xs text-gray-400">~{index + 1} block</div>
        <div className="text-sm font-mono text-cyber-teal-400">{formatNumber(block.nTx)} txs</div>
        <div className="text-xs text-gray-500">{block.medianFee.toFixed(1)} sat/vB</div>
      </div>
      
      {/* Connecting line */}
      {index < 3 && (
        <div className="absolute -bottom-3 left-1/2 w-px h-3 bg-cyber-teal-700/50" />
      )}
    </motion.div>
  );
}

function ConfirmedBlockNode({
  block,
  index,
  maxFee,
  isLatest,
  onClick,
  onMouseMove,
  onMouseLeave,
}: {
  block: BTCBlock;
  index: number;
  maxFee: number;
  isLatest: boolean;
  onClick: () => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseLeave: () => void;
}) {
  const feeRatio = Math.min(block.fee / maxFee, 1);
  const hue = 180 - (feeRatio * 30); // Teal to blue-teal
  const saturation = 60 + (feeRatio * 30);
  const lightness = 25 + (feeRatio * 15);
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 100, scale: 0.5 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ 
        duration: 0.6, 
        type: 'spring',
        stiffness: 100,
        delay: index * 0.05,
      }}
      className="relative cursor-pointer group"
      onClick={onClick}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      {/* Block */}
      <div 
        className={`w-24 h-32 rounded-lg border-2 transition-all
                   flex flex-col items-center justify-center
                   ${isLatest 
                     ? 'border-cyber-teal-400 shadow-neon-teal animate-glow' 
                     : 'border-cyber-teal-600 group-hover:border-cyber-teal-400'
                   }`}
        style={{ 
          background: `hsl(${hue}, ${saturation}%, ${lightness}%)`,
        }}
      >
        <div className="text-xs font-mono text-white/80 mb-1">
          {block.height.toLocaleString()}
        </div>
        <div className="text-[10px] text-white/60 mb-2">
          {truncateHash(block.hash, 4, 4)}
        </div>
        <div className="text-sm font-mono text-white">
          {block.tx_count}
        </div>
        <div className="text-[10px] text-white/60">txs</div>
      </div>
      
      {/* Chain connector */}
      {index < 7 && (
        <div className="absolute top-1/2 -right-2 w-2 h-0.5 bg-cyber-teal-600" />
      )}
      
      {/* New block indicator */}
      {isLatest && (
        <motion.div
          className="absolute -top-2 -right-2 px-2 py-0.5 bg-cyber-teal-500 rounded text-[10px] font-bold text-dark-900"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          NEW
        </motion.div>
      )}
      
      {/* Time indicator */}
      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-gray-500 whitespace-nowrap">
        {timeAgo(block.timestamp)}
      </div>
    </motion.div>
  );
}

function BlockTooltip({ 
  block, 
  position 
}: { 
  block: BTCBlock | BTCPendingBlock; 
  position: { x: number; y: number };
}) {
  const isConfirmed = 'hash' in block;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="absolute z-50 pointer-events-none"
      style={{
        left: position.x + 15,
        top: position.y - 10,
      }}
    >
      <div className="bg-dark-800 border border-cyber-teal-700/50 rounded-lg p-3 shadow-xl min-w-48">
        {isConfirmed ? (
          <>
            <div className="text-sm font-mono text-cyber-teal-400 mb-2">
              Block {(block as BTCBlock).height.toLocaleString()}
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Reward</span>
                <span className="text-white font-mono">
                  {satsToBTC((block as BTCBlock).subsidy + (block as BTCBlock).fee)} BTC
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Transactions</span>
                <span className="text-white font-mono">{(block as BTCBlock).tx_count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Avg Fee Rate</span>
                <span className="text-white font-mono">
                  {(block as BTCBlock).avgFee?.toFixed(1) || '-'} sat/vB
                </span>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="text-sm font-mono text-cyber-teal-400 mb-2">
              Pending Block
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Transactions</span>
                <span className="text-white font-mono">{(block as BTCPendingBlock).nTx}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Fees</span>
                <span className="text-white font-mono">
                  {satsToBTC((block as BTCPendingBlock).totalFees)} BTC
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Median Fee</span>
                <span className="text-white font-mono">
                  {(block as BTCPendingBlock).medianFee.toFixed(1)} sat/vB
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

function ParticleBackground() {
  const particles = useMemo(() => {
    return Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 1 + Math.random() * 2,
      duration: 10 + Math.random() * 20,
      delay: Math.random() * 10,
    }));
  }, []);
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full bg-cyber-teal-500/20"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
          }}
          animate={{
            x: [0, 30, -30, 0],
            y: [0, -30, 30, 0],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}
