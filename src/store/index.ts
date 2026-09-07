import { create } from 'zustand';
import type { AppState, BTCBlock, BTCPendingBlock, BTCMempoolInfo, ETHSlot, ETHNetworkStats, ETHValidator, ChainMode } from '../types';

export const useStore = create<AppState>((set) => ({
  chainMode: 'btc',
  setChainMode: (mode: ChainMode) => set({ chainMode: mode }),
  
  // BTC State
  btcBlocks: [],
  btcPendingBlocks: [],
  btcMempool: null,
  btcHashrate: 0,
  setBtcBlocks: (blocks: BTCBlock[]) => set({ btcBlocks: blocks }),
  addBtcBlock: (block: BTCBlock) => set((state) => ({ 
    btcBlocks: [block, ...state.btcBlocks].slice(0, 20) 
  })),
  setBtcPendingBlocks: (blocks: BTCPendingBlock[]) => set({ btcPendingBlocks: blocks }),
  setBtcMempool: (info: BTCMempoolInfo) => set({ btcMempool: info }),
  setBtcHashrate: (hashrate: number) => set({ btcHashrate: hashrate }),
  
  // ETH State
  ethSlots: [],
  ethNetworkStats: null,
  ethValidators: [],
  setEthSlots: (slots: ETHSlot[]) => set({ ethSlots: slots }),
  addEthSlot: (slot: ETHSlot) => set((state) => ({
    ethSlots: [slot, ...state.ethSlots].slice(0, 32)
  })),
  setEthNetworkStats: (stats: ETHNetworkStats) => set({ ethNetworkStats: stats }),
  setEthValidators: (validators: ETHValidator[]) => set({ ethValidators: validators }),
  
  // UI State
  selectedBlock: null,
  setSelectedBlock: (block) => set({ selectedBlock: block }),
  isLoading: true,
  setIsLoading: (loading: boolean) => set({ isLoading: loading }),
}));
