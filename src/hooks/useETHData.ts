import { useEffect, useRef, useCallback } from 'react';
import { useStore } from '../store';
import { 
  fetchNetworkStats, 
  fetchRecentSlots,
  createEthUpdateInterval 
} from '../api/eth';

export function useETHData() {
  const { 
    chainMode,
    setEthSlots, 
    addEthSlot,
    setEthNetworkStats,
    setIsLoading,
  } = useStore();
  
  const updateIntervalRef = useRef<{ stop: () => void } | null>(null);
  
  const fetchInitialData = useCallback(async () => {
    setIsLoading(true);
    
    try {
      const [stats, slots] = await Promise.all([
        fetchNetworkStats(),
        fetchRecentSlots(32),
      ]);
      
      if (stats) setEthNetworkStats(stats);
      setEthSlots(slots);
    } catch (error) {
      console.error('Failed to fetch ETH data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [setEthSlots, setEthNetworkStats, setIsLoading]);
  
  const setupUpdateInterval = useCallback(() => {
    if (updateIntervalRef.current) {
      updateIntervalRef.current.stop();
    }
    
    updateIntervalRef.current = createEthUpdateInterval(
      (slot) => {
        addEthSlot(slot);
      },
      (stats) => {
        setEthNetworkStats(stats);
      }
    );
  }, [addEthSlot, setEthNetworkStats]);
  
  useEffect(() => {
    if (chainMode !== 'eth') {
      // Cleanup when switching away from ETH
      if (updateIntervalRef.current) {
        updateIntervalRef.current.stop();
        updateIntervalRef.current = null;
      }
      return;
    }
    
    // Fetch initial data
    fetchInitialData();
    
    // Setup update interval for real-time updates
    setupUpdateInterval();
    
    return () => {
      if (updateIntervalRef.current) {
        updateIntervalRef.current.stop();
        updateIntervalRef.current = null;
      }
    };
  }, [chainMode, fetchInitialData, setupUpdateInterval]);
  
  return {
    refresh: fetchInitialData,
  };
}
