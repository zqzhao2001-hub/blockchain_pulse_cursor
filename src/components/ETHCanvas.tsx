import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store';
import { formatNumber } from '../utils/format';

export function ETHCanvas() {
  const { ethNetworkStats, ethSlots } = useStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedValidator, setSelectedValidator] = useState<number | null>(null);
  
  // Generate validator positions around the beacon chain circle
  const validators = useMemo(() => {
    const count = 64;
    const radius = 180;
    return Array.from({ length: count }).map((_, i) => {
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      return {
        id: i,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        angle,
        isActive: Math.random() > 0.1,
        isProposer: i === (ethNetworkStats?.currentSlot || 0) % count,
      };
    });
  }, [ethNetworkStats?.currentSlot]);
  
  // Draw particle flow on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
    }[] = [];
    
    const createParticle = () => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 250 + Math.random() * 100;
      return {
        x: canvas.width / 2 + Math.cos(angle) * distance,
        y: canvas.height / 2 + Math.sin(angle) * distance,
        vx: -Math.cos(angle) * (1 + Math.random()),
        vy: -Math.sin(angle) * (1 + Math.random()),
        life: 0,
        maxLife: 100 + Math.random() * 50,
      };
    };
    
    // Initialize particles
    for (let i = 0; i < 50; i++) {
      particles.push(createParticle());
    }
    
    let animationId: number;
    
    const animate = () => {
      ctx.fillStyle = 'rgba(10, 10, 15, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life++;
        
        // Draw particle
        const opacity = 1 - (particle.life / particle.maxLife);
        const size = 2 * opacity;
        
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 230, 230, ${opacity * 0.5})`;
        ctx.fill();
        
        // Draw trail
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(particle.x - particle.vx * 5, particle.y - particle.vy * 5);
        ctx.strokeStyle = `rgba(0, 230, 230, ${opacity * 0.2})`;
        ctx.stroke();
        
        // Reset particle if dead
        if (particle.life >= particle.maxLife) {
          particles[index] = createParticle();
        }
      });
      
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => cancelAnimationFrame(animationId);
  }, []);
  
  // Handle resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };
    
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  
  return (
    <div className="flex-1 relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 grid-bg opacity-30" />
      
      {/* Particle Canvas */}
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
      />
      
      {/* Central Beacon Chain Visualization */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Outer Glow Ring */}
        <motion.div
          className="absolute w-[450px] h-[450px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(0,230,230,0.1) 0%, transparent 70%)',
          }}
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        
        {/* Validator Ring */}
        <div className="relative w-[400px] h-[400px]">
          {validators.map((validator) => (
            <ValidatorNode
              key={validator.id}
              validator={validator}
              isSelected={selectedValidator === validator.id}
              onClick={() => setSelectedValidator(
                selectedValidator === validator.id ? null : validator.id
              )}
            />
          ))}
          
          {/* Connection lines to proposer */}
          {validators.filter(v => v.isProposer).map((validator) => (
            <motion.div
              key={`line-${validator.id}`}
              className="absolute top-1/2 left-1/2 origin-left h-0.5"
              style={{
                width: 180,
                transform: `rotate(${validator.angle}rad)`,
                background: 'linear-gradient(90deg, rgba(0,230,230,0.8), transparent)',
              }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5 }}
            />
          ))}
        </div>
        
        {/* Central Beacon */}
        <motion.div
          className="absolute w-32 h-32 rounded-full flex items-center justify-center beacon-glow"
          style={{
            background: 'radial-gradient(circle, rgba(0,230,230,0.4) 0%, rgba(0,128,128,0.2) 50%, transparent 70%)',
            border: '2px solid rgba(0,230,230,0.5)',
          }}
          animate={{
            boxShadow: [
              '0 0 30px rgba(0,230,230,0.3), inset 0 0 30px rgba(0,230,230,0.1)',
              '0 0 50px rgba(0,230,230,0.5), inset 0 0 40px rgba(0,230,230,0.2)',
              '0 0 30px rgba(0,230,230,0.3), inset 0 0 30px rgba(0,230,230,0.1)',
            ],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <div className="text-center">
            <div className="text-xs text-gray-400">Beacon</div>
            <div className="text-lg font-display text-cyber-teal-400">Chain</div>
          </div>
        </motion.div>
        
        {/* Inner pulse ring */}
        <motion.div
          className="absolute w-48 h-48 rounded-full border border-cyber-teal-500/30"
          animate={{
            scale: [1, 1.5, 2],
            opacity: [0.5, 0.2, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      </div>
      
      {/* Epoch/Slot Progress Ring */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2">
        <EpochProgress 
          currentSlot={ethNetworkStats?.currentSlot || 0}
          currentEpoch={ethNetworkStats?.currentEpoch || 0}
        />
      </div>
      
      {/* Finality Status */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-6">
        <FinalityIndicator status="proposed" label="Proposed" />
        <FinalityIndicator status="attested" label="Attested" />
        <FinalityIndicator status="finalized" label="Finalized" />
      </div>
      
      {/* Gas Burning Animation */}
      <GasBurningEffect baseFee={parseFloat(ethNetworkStats?.baseFee || '0')} />
      
      {/* Recent Slots Timeline */}
      <div className="absolute right-8 top-1/2 -translate-y-1/2">
        <SlotTimeline slots={ethSlots.slice(0, 8)} />
      </div>
      
      {/* Stats Overlay */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2">
        <StatsOverlay stats={ethNetworkStats} />
      </div>
    </div>
  );
}

function ValidatorNode({
  validator,
  isSelected,
  onClick,
}: {
  validator: {
    id: number;
    x: number;
    y: number;
    isActive: boolean;
    isProposer: boolean;
  };
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.div
      className={`absolute w-3 h-3 rounded-full cursor-pointer transition-all
                  ${validator.isProposer 
                    ? 'bg-cyber-teal-400 shadow-neon-teal' 
                    : validator.isActive 
                      ? 'bg-cyber-teal-600/80' 
                      : 'bg-gray-700'
                  }
                  ${isSelected ? 'ring-2 ring-cyber-teal-400 ring-offset-2 ring-offset-dark-900' : ''}`}
      style={{
        left: `calc(50% + ${validator.x}px - 6px)`,
        top: `calc(50% + ${validator.y}px - 6px)`,
      }}
      whileHover={{ scale: 1.5 }}
      onClick={onClick}
      animate={validator.isProposer ? {
        scale: [1, 1.3, 1],
      } : undefined}
      transition={validator.isProposer ? {
        duration: 1,
        repeat: Infinity,
      } : undefined}
    />
  );
}

function EpochProgress({
  currentSlot,
  currentEpoch,
}: {
  currentSlot: number;
  currentEpoch: number;
}) {
  const slotInEpoch = currentSlot % 32;
  const progress = (slotInEpoch / 32) * 100;
  
  return (
    <div className="glass rounded-xl p-4 min-w-64">
      <div className="flex justify-between items-center mb-3">
        <div>
          <div className="text-xs text-gray-500">Current Epoch</div>
          <div className="text-xl font-mono text-cyber-teal-400">
            {currentEpoch.toLocaleString()}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-500">Slot in Epoch</div>
          <div className="text-xl font-mono text-white">
            {slotInEpoch + 1}/32
          </div>
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-cyber-teal-600 to-cyber-teal-400"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
      
      {/* Slot indicators */}
      <div className="flex gap-0.5 mt-2">
        {Array.from({ length: 32 }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 h-1 rounded-full transition-colors ${
              i < slotInEpoch 
                ? 'bg-cyber-teal-500' 
                : i === slotInEpoch 
                  ? 'bg-cyber-teal-400 animate-pulse' 
                  : 'bg-dark-600'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function FinalityIndicator({
  status,
  label,
}: {
  status: 'proposed' | 'attested' | 'finalized';
  label: string;
}) {
  const colors = {
    proposed: 'bg-yellow-500',
    attested: 'bg-blue-500',
    finalized: 'bg-cyber-teal-500',
  };
  
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-full glass">
      <motion.div
        className={`w-2 h-2 rounded-full ${colors[status]}`}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <span className="text-xs text-gray-300">{label}</span>
    </div>
  );
}

function GasBurningEffect({ baseFee }: { baseFee: number }) {
  const intensity = Math.min(baseFee / 100, 1); // Normalize to 0-1
  
  if (intensity < 0.1) return null;
  
  return (
    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 pointer-events-none">
      <motion.div
        className="relative"
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 0.5,
          repeat: Infinity,
        }}
      >
        {Array.from({ length: Math.floor(intensity * 5) + 1 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-4 h-6 rounded-full fire-effect"
            style={{
              left: `${i * 10 - 20}px`,
              background: 'linear-gradient(180deg, #ff6b00, #ff9500, transparent)',
              opacity: 0.5 + Math.random() * 0.5,
            }}
            animate={{
              scaleY: [1, 1.3, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 0.3,
              repeat: Infinity,
              delay: i * 0.1,
            }}
          />
        ))}
        <div className="text-xs text-orange-400 mt-8 text-center whitespace-nowrap">
          Burning {baseFee} Gwei
        </div>
      </motion.div>
    </div>
  );
}

function SlotTimeline({
  slots,
}: {
  slots: { slot: number; status: string; proposer: number }[];
}) {
  return (
    <div className="glass rounded-xl p-4">
      <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-3">Recent Slots</h3>
      <div className="space-y-2">
        {slots.map((slot, index) => (
          <motion.div
            key={slot.slot}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center gap-3"
          >
            <div className={`w-2 h-2 rounded-full ${
              slot.status === 'proposed' ? 'bg-cyber-teal-500' : 'bg-red-500'
            }`} />
            <div className="text-sm font-mono text-gray-300">
              {slot.slot.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500">
              #{slot.proposer}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function StatsOverlay({
  stats,
}: {
  stats: {
    activeValidators: number;
    totalStaked: string;
    baseFee: string;
    priorityFee: string;
    networkCongestion: number;
  } | null;
}) {
  if (!stats) return null;
  
  return (
    <div className="glass rounded-xl p-4 space-y-4 min-w-48">
      <div>
        <div className="text-xs text-gray-500">Active Validators</div>
        <div className="text-lg font-mono text-cyber-teal-400">
          {formatNumber(stats.activeValidators)}
        </div>
      </div>
      <div>
        <div className="text-xs text-gray-500">Total Staked</div>
        <div className="text-lg font-mono text-white">
          {formatNumber(parseFloat(stats.totalStaked))} ETH
        </div>
      </div>
      <div>
        <div className="text-xs text-gray-500">Base Fee</div>
        <div className="text-lg font-mono text-cyber-teal-400">
          {stats.baseFee} Gwei
        </div>
      </div>
      <div>
        <div className="text-xs text-gray-500">Priority Fee</div>
        <div className="text-lg font-mono text-gray-300">
          {stats.priorityFee} Gwei
        </div>
      </div>
      <div>
        <div className="text-xs text-gray-500 mb-1">Network Load</div>
        <div className="h-2 bg-dark-600 rounded-full overflow-hidden">
          <motion.div
            className={`h-full ${
              stats.networkCongestion < 50 
                ? 'bg-green-500' 
                : stats.networkCongestion < 80 
                  ? 'bg-yellow-500' 
                  : 'bg-red-500'
            }`}
            initial={{ width: 0 }}
            animate={{ width: `${stats.networkCongestion}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="text-xs text-gray-500 mt-1 text-right">
          {stats.networkCongestion}%
        </div>
      </div>
    </div>
  );
}
