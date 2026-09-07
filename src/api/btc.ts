import type { BTCBlock, BTCMempoolInfo, BTCPendingBlock } from '../types';

const MEMPOOL_API = 'https://mempool.space/api';

export async function fetchRecentBlocks(count: number = 10): Promise<BTCBlock[]> {
  try {
    const response = await fetch(`${MEMPOOL_API}/v1/blocks`);
    const blocks = await response.json();
    
    return blocks.slice(0, count).map((block: Record<string, unknown>) => ({
      id: block.id as string,
      height: block.height as number,
      hash: block.id as string,
      timestamp: block.timestamp as number,
      tx_count: block.tx_count as number,
      size: block.size as number,
      weight: block.weight as number,
      fee: block.extras ? (block.extras as Record<string, unknown>).totalFees as number : 0,
      subsidy: 312500000, // 3.125 BTC in satoshis (current reward after halving)
      medianFee: block.extras ? (block.extras as Record<string, unknown>).medianFee as number : 0,
      avgFee: block.extras ? (block.extras as Record<string, unknown>).avgFeeRate as number : 0,
      extras: block.extras ? {
        totalFees: (block.extras as Record<string, unknown>).totalFees as number,
        avgFeeRate: (block.extras as Record<string, unknown>).avgFeeRate as number,
        reward: (block.extras as Record<string, unknown>).reward as number,
      } : undefined,
    }));
  } catch (error) {
    console.error('Failed to fetch BTC blocks:', error);
    return [];
  }
}

export async function fetchMempoolInfo(): Promise<BTCMempoolInfo | null> {
  try {
    const response = await fetch(`${MEMPOOL_API}/mempool`);
    const data = await response.json();
    
    return {
      count: data.count,
      vsize: data.vsize,
      total_fee: data.total_fee,
      fee_histogram: data.fee_histogram || [],
    };
  } catch (error) {
    console.error('Failed to fetch mempool info:', error);
    return null;
  }
}

export async function fetchPendingBlocks(): Promise<BTCPendingBlock[]> {
  try {
    const response = await fetch(`${MEMPOOL_API}/v1/fees/mempool-blocks`);
    const blocks = await response.json();
    
    return blocks.slice(0, 6).map((block: Record<string, unknown>) => ({
      blockSize: block.blockSize as number,
      blockVSize: block.blockVSize as number,
      nTx: block.nTx as number,
      totalFees: block.totalFees as number,
      medianFee: block.medianFee as number,
      feeRange: block.feeRange as number[],
    }));
  } catch (error) {
    console.error('Failed to fetch pending blocks:', error);
    return [];
  }
}

export async function fetchHashrate(): Promise<number> {
  try {
    const response = await fetch(`${MEMPOOL_API}/v1/mining/hashrate/3d`);
    const data = await response.json();
    
    // Return latest hashrate in EH/s
    if (data.hashrates && data.hashrates.length > 0) {
      return data.hashrates[data.hashrates.length - 1].avgHashrate / 1e18;
    }
    return 0;
  } catch (error) {
    console.error('Failed to fetch hashrate:', error);
    return 0;
  }
}

export async function fetchDifficultyAdjustment(): Promise<{
  progressPercent: number;
  difficultyChange: number;
  estimatedRetargetDate: number;
  remainingBlocks: number;
  remainingTime: number;
} | null> {
  try {
    const response = await fetch(`${MEMPOOL_API}/v1/difficulty-adjustment`);
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch difficulty adjustment:', error);
    return null;
  }
}

// WebSocket connection for real-time updates
export function createMempoolWebSocket(
  onBlock: (block: BTCBlock) => void,
  onMempoolUpdate: (info: Partial<BTCMempoolInfo>) => void
): WebSocket {
  const ws = new WebSocket('wss://mempool.space/api/v1/ws');
  
  ws.onopen = () => {
    // Subscribe to blocks and mempool
    ws.send(JSON.stringify({ action: 'want', data: ['blocks', 'mempool-blocks'] }));
  };
  
  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      
      if (data.block) {
        const block = data.block;
        onBlock({
          id: block.id,
          height: block.height,
          hash: block.id,
          timestamp: block.timestamp,
          tx_count: block.tx_count,
          size: block.size,
          weight: block.weight,
          fee: block.extras?.totalFees || 0,
          subsidy: 312500000,
          medianFee: block.extras?.medianFee || 0,
          avgFee: block.extras?.avgFeeRate || 0,
          extras: block.extras,
        });
      }
      
      if (data['mempool-info']) {
        onMempoolUpdate({
          count: data['mempool-info'].count,
          vsize: data['mempool-info'].vsize,
          total_fee: data['mempool-info'].total_fee,
        });
      }
    } catch (error) {
      console.error('WebSocket message error:', error);
    }
  };
  
  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };
  
  return ws;
}
