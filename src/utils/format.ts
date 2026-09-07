// Format large numbers with abbreviations
export function formatNumber(num: number, decimals: number = 2): string {
  if (num >= 1e12) return (num / 1e12).toFixed(decimals) + 'T';
  if (num >= 1e9) return (num / 1e9).toFixed(decimals) + 'B';
  if (num >= 1e6) return (num / 1e6).toFixed(decimals) + 'M';
  if (num >= 1e3) return (num / 1e3).toFixed(decimals) + 'K';
  return num.toFixed(decimals);
}

// Format satoshis to BTC
export function satsToBTC(sats: number): string {
  return (sats / 1e8).toFixed(8);
}

// Format wei to ETH
export function weiToETH(wei: string | number): string {
  const weiNum = typeof wei === 'string' ? parseInt(wei) : wei;
  return (weiNum / 1e18).toFixed(4);
}

// Format timestamp to relative time
export function timeAgo(timestamp: number): string {
  const seconds = Math.floor(Date.now() / 1000 - timestamp);
  
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

// Format bytes to human readable
export function formatBytes(bytes: number): string {
  if (bytes >= 1e9) return (bytes / 1e9).toFixed(2) + ' GB';
  if (bytes >= 1e6) return (bytes / 1e6).toFixed(2) + ' MB';
  if (bytes >= 1e3) return (bytes / 1e3).toFixed(2) + ' KB';
  return bytes + ' B';
}

// Format hashrate
export function formatHashrate(hashrate: number): string {
  if (hashrate >= 1e3) return (hashrate / 1e3).toFixed(2) + ' ZH/s';
  return hashrate.toFixed(2) + ' EH/s';
}

// Get color based on fee level (for block coloring)
export function getFeeColor(fee: number, maxFee: number): string {
  const ratio = Math.min(fee / maxFee, 1);
  const hue = 180 - (ratio * 60); // From teal (180) to green-teal (120)
  const saturation = 70 + (ratio * 30);
  const lightness = 30 + (ratio * 20);
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

// Get congestion level label
export function getCongestionLabel(level: number): { label: string; color: string } {
  if (level < 30) return { label: 'Low', color: '#00e676' };
  if (level < 60) return { label: 'Medium', color: '#ffeb3b' };
  if (level < 80) return { label: 'High', color: '#ff9800' };
  return { label: 'Very High', color: '#f44336' };
}

// Truncate hash for display
export function truncateHash(hash: string, start: number = 6, end: number = 4): string {
  if (hash.length <= start + end) return hash;
  return `${hash.slice(0, start)}...${hash.slice(-end)}`;
}
