import { useEffect, useRef, useCallback } from 'react';
import { useStore } from '../store';
import { 
  fetchRecentBlocks, 
  fetchMempoolInfo, 
  fetchPendingBlocks, 
  fetchHashrate,
  createMempoolWebSocket 
} from '../api/btc';

export function useBTCData() {
  const { 
    chainMode,
    setBtcBlocks, 
    addBtcBlock,
    setBtcPendingBlocks, 
    setBtcMempool,
    setBtcHashrate,
    setIsLoading,
  } = useStore();
  
  const wsRef = useRef<WebSocket | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const fetchInitialData = useCallback(async () => {
    setIsLoading(true);
    
    try {
      const [blocks, mempool, pendingBlocks, hashrate] = await Promise.all([
        fetchRecentBlocks(15),
        fetchMempoolInfo(),
        fetchPendingBlocks(),
        fetchHashrate(),
      ]);
      
      setBtcBlocks(blocks);
      if (mempool) setBtcMempool(mempool);
      setBtcPendingBlocks(pendingBlocks);
      setBtcHashrate(hashrate);
    } catch (error) {
      console.error('Failed to fetch BTC data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [setBtcBlocks, setBtcMempool, setBtcPendingBlocks, setBtcHashrate, setIsLoading]);
  
  const setupWebSocket = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    
    wsRef.current = createMempoolWebSocket(
      (block) => {
        addBtcBlock(block);
      },
      (info) => {
        const currentMempool = useStore.getState().btcMempool;
        if (currentMempool) {
          setBtcMempool({ ...currentMempool, ...info });
        }
      }
    );
  }, [addBtcBlock, setBtcMempool]);
  
  const setupPolling = useCallback(() => {
    // Poll pending blocks and mempool every 10 seconds
    intervalRef.current = setInterval(async () => {
      try {
        const [pendingBlocks, mempool] = await Promise.all([
          fetchPendingBlocks(),
          fetchMempoolInfo(),
        ]);
        
        setBtcPendingBlocks(pendingBlocks);
        if (mempool) setBtcMempool(mempool);
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 10000);
  }, [setBtcPendingBlocks, setBtcMempool]);
  
  useEffect(() => {
    if (chainMode !== 'btc') {
      // Cleanup when switching away from BTC
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }
    
    // Fetch initial data
    fetchInitialData();
    
    // Setup WebSocket for real-time updates
    setupWebSocket();
    
    // Setup polling for data that doesn't come through WebSocket
    setupPolling();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [chainMode, fetchInitialData, setupWebSocket, setupPolling]);
  
  return {
    refresh: fetchInitialData,
  };
}
