import { motion } from 'framer-motion';
import { Bitcoin, Hexagon, TrendingUp, Shield, Zap } from 'lucide-react';
import { useStore } from '../store';
import { formatNumber, satsToBTC, formatHashrate } from '../utils/format';
import type { ChainMode } from '../types';

export function ControlPanel() {
  const { 
    chainMode, 
    setChainMode, 
    btcBlocks, 
    btcMempool, 
    btcHashrate,
    ethNetworkStats 
  } = useStore();
  
  const chains: { id: ChainMode; name: string; icon: typeof Bitcoin; color: string }[] = [
    { id: 'btc', name: 'Bitcoin', icon: Bitcoin, color: 'from-orange-500 to-yellow-500' },
    { id: 'eth', name: 'Ethereum', icon: Hexagon, color: 'from-purple-500 to-blue-500' },
  ];
  
  return (
    <motion.aside 
      className="w-72 glass-strong border-r border-cyber-teal-700/30 flex flex-col"
      initial={{ x: -288 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      {/* Chain Selector */}
      <div className="p-4 border-b border-cyber-teal-700/30">
        <h2 className="text-xs text-gray-500 uppercase tracking-wider mb-3">Select Chain</h2>
        <div className="flex gap-2">
          {chains.map((chain) => (
            <motion.button
              key={chain.id}
              onClick={() => setChainMode(chain.id)}
              className={`flex-1 p-3 rounded-lg border transition-all ${
                chainMode === chain.id
                  ? 'border-cyber-teal-500 bg-cyber-teal-900/30'
                  : 'border-dark-600 bg-dark-800 hover:border-cyber-teal-700'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${chain.color} flex items-center justify-center mx-auto mb-2`}>
                <chain.icon className="w-5 h-5 text-white" />
              </div>
              <span className={`text-sm font-medium ${
                chainMode === chain.id ? 'text-cyber-teal-400' : 'text-gray-400'
              }`}>
                {chain.name}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
      
      {/* Network Stats */}
      <div className="flex-1 overflow-y-auto p-4">
        <h2 className="text-xs text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <TrendingUp className="w-3 h-3" />
          Network Stats
        </h2>
        
        {chainMode === 'btc' && (
          <div className="space-y-3">
            <StatCard 
              label="Latest Block" 
              value={btcBlocks[0]?.height.toLocaleString() || '-'} 
            />
            <StatCard 
              label="Mempool Size" 
              value={btcMempool ? formatNumber(btcMempool.count) + ' txs' : '-'} 
            />
            <StatCard 
              label="Mempool Fees" 
              value={btcMempool ? satsToBTC(btcMempool.total_fee) + ' BTC' : '-'} 
            />
            <StatCard 
              label="Hashrate" 
              value={formatHashrate(btcHashrate)} 
            />
            <StatCard 
              label="Block Reward" 
              value="3.125 BTC" 
            />
          </div>
        )}
        
        {chainMode === 'eth' && ethNetworkStats && (
          <div className="space-y-3">
            <StatCard 
              label="Current Epoch" 
              value={ethNetworkStats.currentEpoch.toLocaleString()} 
            />
            <StatCard 
              label="Current Slot" 
              value={ethNetworkStats.currentSlot.toLocaleString()} 
            />
            <StatCard 
              label="Active Validators" 
              value={formatNumber(ethNetworkStats.activeValidators)} 
            />
            <StatCard 
              label="Total Staked" 
              value={formatNumber(parseFloat(ethNetworkStats.totalStaked)) + ' ETH'} 
            />
          </div>
        )}
        
        {/* Security Panel */}
        <div className="mt-6">
          <h2 className="text-xs text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Shield className="w-3 h-3" />
            Security Metrics
          </h2>
          
          {chainMode === 'btc' && (
            <div className="space-y-3">
              <SecurityMetric 
                label="Network Security" 
                value={95} 
                color="cyber-teal" 
              />
              <SecurityMetric 
                label="Decentralization" 
                value={82} 
                color="cyber-teal" 
              />
            </div>
          )}
          
          {chainMode === 'eth' && ethNetworkStats && (
            <div className="space-y-3">
              <SecurityMetric 
                label="Stake Distribution" 
                value={78} 
                color="cyber-teal" 
              />
              <SecurityMetric 
                label="Network Health" 
                value={ethNetworkStats.networkCongestion > 80 ? 60 : 90} 
                color="cyber-teal" 
              />
            </div>
          )}
        </div>
        
        {/* Gas Info (ETH only) */}
        {chainMode === 'eth' && ethNetworkStats && (
          <div className="mt-6">
            <h2 className="text-xs text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Zap className="w-3 h-3" />
              Gas Fees
            </h2>
            <div className="p-4 rounded-lg bg-dark-800 border border-dark-600">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-400 text-sm">Base Fee</span>
                <span className="text-cyber-teal-400 font-mono">{ethNetworkStats.baseFee} Gwei</span>
              </div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-gray-400 text-sm">Priority Fee</span>
                <span className="text-cyber-teal-400 font-mono">{ethNetworkStats.priorityFee} Gwei</span>
              </div>
              <CongestionGauge level={ethNetworkStats.networkCongestion} />
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-lg bg-dark-800 border border-dark-600">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-lg font-mono text-cyber-teal-400">{value}</div>
    </div>
  );
}

function SecurityMetric({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="p-3 rounded-lg bg-dark-800 border border-dark-600">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs text-gray-500">{label}</span>
        <span className={`text-sm font-mono text-${color}-400`}>{value}%</span>
      </div>
      <div className="h-1.5 bg-dark-600 rounded-full overflow-hidden">
        <motion.div 
          className={`h-full bg-${color}-500 rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

function CongestionGauge({ level }: { level: number }) {
  const getColor = () => {
    if (level < 30) return 'bg-green-500';
    if (level < 60) return 'bg-yellow-500';
    if (level < 80) return 'bg-orange-500';
    return 'bg-red-500';
  };
  
  const getLabel = () => {
    if (level < 30) return 'Low';
    if (level < 60) return 'Medium';
    if (level < 80) return 'High';
    return 'Very High';
  };
  
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs text-gray-500">Network Congestion</span>
        <span className="text-xs font-medium text-gray-300">{getLabel()}</span>
      </div>
      <div className="h-3 bg-dark-600 rounded-full overflow-hidden relative">
        <motion.div 
          className={`h-full ${getColor()} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${level}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
        {/* Gauge marks */}
        <div className="absolute inset-0 flex justify-between px-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="w-px h-full bg-dark-800/50" />
          ))}
        </div>
      </div>
    </div>
  );
}
