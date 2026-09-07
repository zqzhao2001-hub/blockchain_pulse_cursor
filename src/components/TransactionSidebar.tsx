import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Clock, Hash, Layers, X } from 'lucide-react';
import { useStore } from '../store';
import { satsToBTC, timeAgo, formatBytes, truncateHash } from '../utils/format';
import type { BTCBlock } from '../types';

export function TransactionSidebar() {
  const { chainMode, btcBlocks, selectedBlock, setSelectedBlock, ethSlots, ethNetworkStats } = useStore();
  
  return (
    <motion.aside 
      className="w-80 glass-strong border-l border-cyber-teal-700/30 flex flex-col"
      initial={{ x: 320 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      {/* Header */}
      <div className="p-4 border-b border-cyber-teal-700/30">
        <h2 className="text-sm font-medium text-gray-300 flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyber-teal-400" />
          {chainMode === 'btc' ? 'Recent Blocks' : 'Recent Slots'}
        </h2>
      </div>
      
      {/* Block/Slot List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <AnimatePresence mode="popLayout">
          {chainMode === 'btc' && btcBlocks.map((block, index) => (
            <BlockCard 
              key={block.hash} 
              block={block} 
              index={index}
              onClick={() => setSelectedBlock(block)}
            />
          ))}
          
          {chainMode === 'eth' && ethSlots.map((slot, index) => (
            <SlotCard 
              key={slot.slot} 
              slot={slot} 
              index={index}
            />
          ))}
        </AnimatePresence>
      </div>
      
      {/* Block Detail Modal */}
      <AnimatePresence>
        {selectedBlock && 'hash' in selectedBlock && (
          <BlockDetailModal 
            block={selectedBlock as BTCBlock} 
            onClose={() => setSelectedBlock(null)} 
          />
        )}
      </AnimatePresence>
      
      {/* ETH Additional Info */}
      {chainMode === 'eth' && ethNetworkStats && (
        <div className="p-4 border-t border-cyber-teal-700/30">
          <div className="text-xs text-gray-500 mb-2">Slot Progress (in Epoch)</div>
          <div className="flex gap-1">
            {Array.from({ length: 32 }).map((_, i) => {
              const slotInEpoch = ethNetworkStats.currentSlot % 32;
              return (
                <div 
                  key={i}
                  className={`flex-1 h-2 rounded-full ${
                    i < slotInEpoch 
                      ? 'bg-cyber-teal-500' 
                      : i === slotInEpoch 
                        ? 'bg-cyber-teal-400 animate-pulse' 
                        : 'bg-dark-600'
                  }`}
                />
              );
            })}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>0</span>
            <span>Slot {ethNetworkStats.currentSlot % 32}/32</span>
            <span>32</span>
          </div>
        </div>
      )}
    </motion.aside>
  );
}

function BlockCard({ 
  block, 
  index, 
  onClick 
}: { 
  block: BTCBlock; 
  index: number;
  onClick: () => void;
}) {
  const maxFee = 50000000; // 0.5 BTC as max reference
  const feeRatio = Math.min(block.fee / maxFee, 1);
  const bgOpacity = 0.1 + (feeRatio * 0.4);
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      onClick={onClick}
      className="p-3 rounded-lg border border-cyber-teal-700/30 cursor-pointer 
                 hover:border-cyber-teal-500/50 transition-all group"
      style={{ 
        background: `rgba(0, 128, 128, ${bgOpacity})` 
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-cyber-teal-600/30 flex items-center justify-center">
            <Hash className="w-4 h-4 text-cyber-teal-400" />
          </div>
          <div>
            <div className="text-sm font-mono text-white">{block.height.toLocaleString()}</div>
            <div className="text-xs text-gray-500">{truncateHash(block.hash)}</div>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-cyber-teal-400 transition-colors" />
      </div>
      
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div>
          <div className="text-gray-500">Txs</div>
          <div className="text-gray-300 font-mono">{block.tx_count}</div>
        </div>
        <div>
          <div className="text-gray-500">Size</div>
          <div className="text-gray-300 font-mono">{formatBytes(block.size)}</div>
        </div>
        <div>
          <div className="text-gray-500">Fees</div>
          <div className="text-cyber-teal-400 font-mono">{satsToBTC(block.fee).slice(0, 8)}</div>
        </div>
      </div>
      
      <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
        <Clock className="w-3 h-3" />
        {timeAgo(block.timestamp)}
      </div>
    </motion.div>
  );
}

function SlotCard({ 
  slot, 
  index 
}: { 
  slot: { slot: number; epoch: number; proposer: number; status: string; attestations: number }; 
  index: number;
}) {
  const statusColors = {
    proposed: 'bg-cyber-teal-500',
    missed: 'bg-red-500',
    orphaned: 'bg-yellow-500',
  };
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="p-3 rounded-lg border border-cyber-teal-700/30 bg-dark-800/50"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${statusColors[slot.status as keyof typeof statusColors]}`} />
          <span className="text-sm font-mono text-white">Slot {slot.slot.toLocaleString()}</span>
        </div>
        <span className="text-xs text-gray-500">Epoch {slot.epoch}</span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <div className="text-gray-500">Proposer</div>
          <div className="text-gray-300 font-mono">#{slot.proposer}</div>
        </div>
        <div>
          <div className="text-gray-500">Attestations</div>
          <div className="text-cyber-teal-400 font-mono">{slot.attestations}</div>
        </div>
      </div>
    </motion.div>
  );
}

function BlockDetailModal({ 
  block, 
  onClose 
}: { 
  block: BTCBlock; 
  onClose: () => void;
}) {
  const reward = block.subsidy + block.fee;
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-dark-900/80 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-dark-800 border border-cyber-teal-700/50 rounded-xl p-6 m-4 max-w-sm w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-display text-cyber-teal-400">
            Block {block.height.toLocaleString()}
          </h3>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-dark-600 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <div className="text-xs text-gray-500 mb-1">Hash</div>
            <div className="text-sm font-mono text-gray-300 break-all">{block.hash}</div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">Total Reward</div>
              <div className="text-lg font-mono text-cyber-teal-400">{satsToBTC(reward)} BTC</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Transaction Count</div>
              <div className="text-lg font-mono text-white">{block.tx_count.toLocaleString()}</div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">Subsidy</div>
              <div className="text-sm font-mono text-gray-300">{satsToBTC(block.subsidy)} BTC</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Fees</div>
              <div className="text-sm font-mono text-gray-300">{satsToBTC(block.fee)} BTC</div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">Avg Fee Rate</div>
              <div className="text-sm font-mono text-gray-300">{block.avgFee?.toFixed(1) || '-'} sat/vB</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Median Fee</div>
              <div className="text-sm font-mono text-gray-300">{block.medianFee?.toFixed(1) || '-'} sat/vB</div>
            </div>
          </div>
          
          <div>
            <div className="text-xs text-gray-500 mb-1">Size / Weight</div>
            <div className="text-sm font-mono text-gray-300">
              {formatBytes(block.size)} / {formatBytes(block.weight)} WU
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
