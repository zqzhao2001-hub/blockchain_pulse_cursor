// BTC Types
export interface BTCBlock {
  id: string;
  height: number;
  hash: string;
  timestamp: number;
  tx_count: number;
  size: number;
  weight: number;
  fee: number;
  subsidy: number;
  medianFee: number;
  avgFee: number;
  extras?: {
    totalFees: number;
    avgFeeRate: number;
    reward: number;
  };
}

export interface BTCMempoolInfo {
  count: number;
  vsize: number;
  total_fee: number;
  fee_histogram: [number, number][];
}

export interface BTCTransaction {
  txid: string;
  fee: number;
  vsize: number;
  value: number;
  feeRate: number;
}

export interface BTCPendingBlock {
  blockSize: number;
  blockVSize: number;
  nTx: number;
  totalFees: number;
  medianFee: number;
  feeRange: number[];
}

// ETH Types
export interface ETHBlock {
  number: number;
  hash: string;
  timestamp: number;
  transactions: string[];
  gasUsed: string;
  gasLimit: string;
  baseFeePerGas: string;
  miner: string;
}

export interface ETHSlot {
  slot: number;
  epoch: number;
  proposer: number;
  status: 'proposed' | 'missed' | 'orphaned';
  attestations: number;
  block?: ETHBlock;
}

export interface ETHValidator {
  index: number;
  pubkey: string;
  status: 'active' | 'pending' | 'exiting' | 'slashed';
  balance: string;
  effectiveBalance: string;
}

export interface ETHNetworkStats {
  currentEpoch: number;
  currentSlot: number;
  totalValidators: number;
  activeValidators: number;
  totalStaked: string;
  baseFee: string;
  priorityFee: string;
  networkCongestion: number; // 0-100
}

// Security Stats
export interface SecurityStats {
  btcHashrate: number; // EH/s
  btcDifficulty: number;
  btcBlockReward: number;
  ethTotalStaked: number; // ETH
  ethValidatorCount: number;
  ethAPR: number;
}

// App State
export type ChainMode = 'btc' | 'eth';

export interface AppState {
  chainMode: ChainMode;
  setChainMode: (mode: ChainMode) => void;
  
  // BTC State
  btcBlocks: BTCBlock[];
  btcPendingBlocks: BTCPendingBlock[];
  btcMempool: BTCMempoolInfo | null;
  btcHashrate: number;
  setBtcBlocks: (blocks: BTCBlock[]) => void;
  addBtcBlock: (block: BTCBlock) => void;
  setBtcPendingBlocks: (blocks: BTCPendingBlock[]) => void;
  setBtcMempool: (info: BTCMempoolInfo) => void;
  setBtcHashrate: (hashrate: number) => void;
  
  // ETH State
  ethSlots: ETHSlot[];
  ethNetworkStats: ETHNetworkStats | null;
  ethValidators: ETHValidator[];
  setEthSlots: (slots: ETHSlot[]) => void;
  addEthSlot: (slot: ETHSlot) => void;
  setEthNetworkStats: (stats: ETHNetworkStats) => void;
  setEthValidators: (validators: ETHValidator[]) => void;
  
  // UI State
  selectedBlock: BTCBlock | ETHSlot | null;
  setSelectedBlock: (block: BTCBlock | ETHSlot | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}
