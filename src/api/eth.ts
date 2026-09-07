import type { ETHNetworkStats, ETHSlot } from '../types';

// Using public Ethereum RPC endpoints
const ETH_RPC = 'https://eth.llamarpc.com';
const BEACON_API = 'https://beaconcha.in/api/v1';

async function rpcCall(method: string, params: unknown[] = []): Promise<unknown> {
  const response = await fetch(ETH_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      method,
      params,
      id: 1,
    }),
  });
  const data = await response.json();
  return data.result;
}

export async function fetchLatestBlock(): Promise<{
  number: number;
  baseFeePerGas: string;
  gasUsed: string;
  gasLimit: string;
  timestamp: number;
} | null> {
  try {
    const block = await rpcCall('eth_getBlockByNumber', ['latest', false]) as Record<string, string>;
    
    return {
      number: parseInt(block.number, 16),
      baseFeePerGas: block.baseFeePerGas || '0x0',
      gasUsed: block.gasUsed,
      gasLimit: block.gasLimit,
      timestamp: parseInt(block.timestamp, 16),
    };
  } catch (error) {
    console.error('Failed to fetch ETH block:', error);
    return null;
  }
}

export async function fetchGasPrice(): Promise<{
  baseFee: string;
  priorityFee: string;
} | null> {
  try {
    const [gasPrice, block] = await Promise.all([
      rpcCall('eth_gasPrice') as Promise<string>,
      fetchLatestBlock(),
    ]);
    
    const gasPriceWei = parseInt(gasPrice, 16);
    const baseFeeWei = block ? parseInt(block.baseFeePerGas, 16) : 0;
    const priorityFeeWei = gasPriceWei - baseFeeWei;
    
    return {
      baseFee: (baseFeeWei / 1e9).toFixed(2), // Gwei
      priorityFee: (Math.max(0, priorityFeeWei) / 1e9).toFixed(2), // Gwei
    };
  } catch (error) {
    console.error('Failed to fetch gas price:', error);
    return null;
  }
}

export async function fetchNetworkStats(): Promise<ETHNetworkStats | null> {
  try {
    const [block, gasInfo] = await Promise.all([
      fetchLatestBlock(),
      fetchGasPrice(),
    ]);
    
    if (!block) return null;
    
    // Calculate epoch and slot (approximate)
    // Ethereum has 12-second slots, 32 slots per epoch
    const genesisTime = 1606824023; // Beacon chain genesis
    const currentTime = Math.floor(Date.now() / 1000);
    const secondsSinceGenesis = currentTime - genesisTime;
    const currentSlot = Math.floor(secondsSinceGenesis / 12);
    const currentEpoch = Math.floor(currentSlot / 32);
    
    // Calculate network congestion based on gas usage
    const gasUsed = parseInt(block.gasUsed, 16);
    const gasLimit = parseInt(block.gasLimit, 16);
    const congestion = Math.round((gasUsed / gasLimit) * 100);
    
    return {
      currentEpoch,
      currentSlot,
      totalValidators: 1000000, // Approximate
      activeValidators: 950000, // Approximate
      totalStaked: '32000000', // Approximate ETH
      baseFee: gasInfo?.baseFee || '0',
      priorityFee: gasInfo?.priorityFee || '0',
      networkCongestion: congestion,
    };
  } catch (error) {
    console.error('Failed to fetch network stats:', error);
    return null;
  }
}

export async function fetchRecentSlots(count: number = 32): Promise<ETHSlot[]> {
  try {
    const stats = await fetchNetworkStats();
    if (!stats) return [];
    
    // Generate simulated slot data based on current slot
    const slots: ETHSlot[] = [];
    const currentSlot = stats.currentSlot;
    
    for (let i = 0; i < count; i++) {
      const slotNum = currentSlot - i;
      const epoch = Math.floor(slotNum / 32);
      
      slots.push({
        slot: slotNum,
        epoch,
        proposer: Math.floor(Math.random() * 1000000),
        status: i === 0 ? 'proposed' : (Math.random() > 0.02 ? 'proposed' : 'missed'),
        attestations: Math.floor(Math.random() * 200) + 100,
      });
    }
    
    return slots;
  } catch (error) {
    console.error('Failed to fetch slots:', error);
    return [];
  }
}

export async function fetchValidatorStats(): Promise<{
  totalStaked: number;
  validatorCount: number;
  apr: number;
} | null> {
  try {
    // Using approximate values - in production, you'd use beaconcha.in API
    return {
      totalStaked: 32000000, // ETH
      validatorCount: 1000000,
      apr: 3.5, // Approximate APR
    };
  } catch (error) {
    console.error('Failed to fetch validator stats:', error);
    return null;
  }
}

// Simulated WebSocket for ETH updates
export function createEthUpdateInterval(
  onSlotUpdate: (slot: ETHSlot) => void,
  onStatsUpdate: (stats: ETHNetworkStats) => void
): { stop: () => void } {
  let running = true;
  
  const updateLoop = async () => {
    while (running) {
      try {
        const stats = await fetchNetworkStats();
        if (stats) {
          onStatsUpdate(stats);
          
          // Simulate new slot every ~12 seconds
          onSlotUpdate({
            slot: stats.currentSlot,
            epoch: stats.currentEpoch,
            proposer: Math.floor(Math.random() * 1000000),
            status: Math.random() > 0.02 ? 'proposed' : 'missed',
            attestations: Math.floor(Math.random() * 200) + 100,
          });
        }
      } catch (error) {
        console.error('ETH update error:', error);
      }
      
      // Wait 12 seconds (Ethereum slot time)
      await new Promise(resolve => setTimeout(resolve, 12000));
    }
  };
  
  updateLoop();
  
  return {
    stop: () => { running = false; }
  };
}
