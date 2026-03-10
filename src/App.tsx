import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Cpu, 
  Database, 
  Layers, 
  LayoutDashboard, 
  RefreshCcw, 
  ShieldCheck, 
  TrendingDown, 
  Wallet,
  Zap,
  ChevronRight,
  AlertCircle,
  Terminal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Block, Blockchain } from './blockchain';

// --- Types ---
interface Currency {
  name: string;
  symbol: string;
  value: number;
}

// --- Constants ---
const CURRENCIES: Currency[] = [
  { name: 'USD', symbol: '$', value: 0 },
  { name: 'EUR', symbol: '€', value: 0 },
  { name: 'GBP', symbol: '£', value: 0 },
  { name: 'JPY', symbol: '¥', value: 0 },
];

export default function App() {
  const [blockchain, setBlockchain] = useState<Blockchain>(new Blockchain());
  const [isMining, setIsMining] = useState(false);
  const [miningProgress, setMiningProgress] = useState(0);
  const [balance, setBalance] = useState(0);
  const [logs, setLogs] = useState<string[]>(['[SYSTEM] Blockchain initialized.', '[SYSTEM] Genesis block created.']);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'explorer' | 'wallet'>('dashboard');
  const [difficulty, setDifficulty] = useState(2);
  
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`].slice(-50));
  };

  const handleMine = async () => {
    if (isMining) return;
    
    setIsMining(true);
    addLog('Mining process started...');
    
    const newBlock = new Block(
      blockchain.chain.length,
      new Date().toISOString(),
      { transactions: [`Reward for mining: ${blockchain.miningReward} CHANT`] },
      blockchain.getLatestBlock().hash
    );

    // Simulated progress for UI
    const progressInterval = setInterval(() => {
      setMiningProgress(prev => (prev < 90 ? prev + Math.random() * 10 : prev));
    }, 500);

    try {
      await newBlock.mineBlock(difficulty);
      clearInterval(progressInterval);
      setMiningProgress(100);
      
      const updatedBlockchain = Object.assign(Object.create(Object.getPrototypeOf(blockchain)), blockchain);
      updatedBlockchain.chain.push(newBlock);
      
      setBlockchain(updatedBlockchain);
      setBalance(prev => prev + blockchain.miningReward);
      addLog(`Block #${newBlock.index} mined successfully! Hash: ${newBlock.hash.substring(0, 16)}...`);
      
      setTimeout(() => {
        setIsMining(false);
        setMiningProgress(0);
      }, 1000);
    } catch (error) {
      clearInterval(progressInterval);
      setIsMining(false);
      setMiningProgress(0);
      addLog('Mining failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E4E4E7] font-sans selection:bg-[#3B82F6] selection:text-white">
      {/* Sidebar */}
      <nav className="fixed left-0 top-0 h-full w-20 md:w-64 bg-[#121214] border-r border-[#27272A] flex flex-col z-50">
        <div className="p-6 flex items-center gap-3 border-b border-[#27272A]">
          <div className="w-10 h-10 bg-[#3B82F6] rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.3)]">
            <Layers className="text-white w-6 h-6" />
          </div>
          <span className="hidden md:block font-bold text-xl tracking-tight text-white">Block_Chant!</span>
        </div>

        <div className="flex-1 py-6 px-3 space-y-2">
          <NavItem 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
          />
          <NavItem 
            active={activeTab === 'explorer'} 
            onClick={() => setActiveTab('explorer')} 
            icon={<Database size={20} />} 
            label="Explorer" 
          />
          <NavItem 
            active={activeTab === 'wallet'} 
            onClick={() => setActiveTab('wallet')} 
            icon={<Wallet size={20} />} 
            label="Wallet" 
          />
        </div>

        <div className="p-6 border-t border-[#27272A]">
          <div className="flex items-center gap-3 text-xs text-[#A1A1AA]">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="hidden md:block">Network Status: Online</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="ml-20 md:ml-64 p-4 md:p-8 min-h-screen">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">
              {activeTab === 'dashboard' && 'Network Overview'}
              {activeTab === 'explorer' && 'Block Explorer'}
              {activeTab === 'wallet' && 'Asset Management'}
            </h1>
            <p className="text-[#A1A1AA] text-sm">Monitoring real-time blockchain operations and capital alteration.</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="bg-[#18181B] border border-[#27272A] rounded-xl px-4 py-2 flex items-center gap-3">
              <span className="text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">Difficulty</span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4].map(d => (
                  <button 
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold transition-all ${difficulty === d ? 'bg-[#3B82F6] text-white' : 'bg-[#27272A] text-[#A1A1AA] hover:bg-[#3F3F46]'}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="p-2 bg-[#18181B] border border-[#27272A] rounded-xl text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors"
            >
              <RefreshCcw size={20} />
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={<Layers className="text-blue-400" />} label="Total Blocks" value={blockchain.chain.length.toString()} />
                <StatCard icon={<Cpu className="text-purple-400" />} label="Hash Rate" value="12.4 MH/s" />
                <StatCard icon={<ShieldCheck className="text-emerald-400" />} label="Chain Integrity" value={blockchain.isChainValid() ? 'Valid' : 'Compromised'} />
                <StatCard icon={<Zap className="text-amber-400" />} label="Mining Reward" value={`${blockchain.miningReward} CHANT`} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Mining Console */}
                <div className="lg:col-span-2 bg-[#121214] border border-[#27272A] rounded-2xl overflow-hidden flex flex-col">
                  <div className="p-6 border-b border-[#27272A] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Terminal size={18} className="text-[#3B82F6]" />
                      <h2 className="font-semibold text-white">Mining Console</h2>
                    </div>
                    {isMining && (
                      <div className="flex items-center gap-2 text-xs text-[#3B82F6] font-medium animate-pulse">
                        <Activity size={14} />
                        MINING IN PROGRESS
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 p-6 flex flex-col justify-center items-center text-center space-y-6">
                    <div className="relative">
                      <div className={`w-32 h-32 rounded-full border-4 ${isMining ? 'border-[#3B82F6] border-t-transparent animate-spin' : 'border-[#27272A]'} flex items-center justify-center transition-all`}>
                        <div className={`w-24 h-24 rounded-full bg-[#18181B] border border-[#27272A] flex items-center justify-center ${isMining ? 'animate-pulse' : ''}`}>
                          <Cpu size={32} className={isMining ? 'text-[#3B82F6]' : 'text-[#3F3F46]'} />
                        </div>
                      </div>
                      {isMining && (
                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#3B82F6] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {Math.round(miningProgress)}%
                        </div>
                      )}
                    </div>

                    <div className="max-w-xs">
                      <h3 className="text-lg font-medium text-white mb-2">Host Node: Local_01</h3>
                      <p className="text-sm text-[#A1A1AA]">Generate CHANT tokens by providing computational power to the Block_Chant! network.</p>
                    </div>

                    <button 
                      onClick={handleMine}
                      disabled={isMining}
                      className={`w-full max-w-xs py-4 rounded-xl font-bold text-sm tracking-widest uppercase transition-all flex items-center justify-center gap-2 ${
                        isMining 
                        ? 'bg-[#27272A] text-[#52525B] cursor-not-allowed' 
                        : 'bg-[#3B82F6] text-white hover:bg-[#2563EB] hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] active:scale-95'
                      }`}
                    >
                      {isMining ? 'Computing Hash...' : 'Start Mining'}
                    </button>
                  </div>

                  <div className="p-4 bg-[#0A0A0B] border-t border-[#27272A] h-32 overflow-y-auto font-mono text-[10px] text-[#71717A] space-y-1">
                    {logs.map((log, i) => (
                      <div key={i} className="flex gap-2">
                        <span className="text-[#3B82F6] opacity-50">[{i}]</span>
                        <span>{log}</span>
                      </div>
                    ))}
                    <div ref={logEndRef} />
                  </div>
                </div>

                {/* Capital Alteration / Currency Board */}
                <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-white">Capital Alteration</h2>
                    <TrendingDown size={18} className="text-red-400" />
                  </div>

                  <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-xl flex gap-3">
                    <AlertCircle className="text-red-400 shrink-0" size={18} />
                    <p className="text-xs text-red-200/70 leading-relaxed">
                      System Alert: All external currency pairs are currently valued at <span className="font-bold text-white">ZERO</span> relative to CHANT.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {CURRENCIES.map(curr => (
                      <div key={curr.name} className="p-3 bg-[#18181B] border border-[#27272A] rounded-xl flex items-center justify-between group hover:border-[#3F3F46] transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#27272A] flex items-center justify-center text-sm font-bold text-[#A1A1AA]">
                            {curr.symbol}
                          </div>
                          <div>
                            <div className="text-xs font-medium text-white">{curr.name}</div>
                            <div className="text-[10px] text-[#71717A]">External Fiat</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-white">0.0000</div>
                          <div className="text-[10px] text-red-400 font-medium">-100%</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#27272A]">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="text-[#A1A1AA]">Network Dominance</span>
                      <span className="text-white font-bold">100%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#27272A] rounded-full overflow-hidden">
                      <div className="h-full bg-[#3B82F6] w-full" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'explorer' && (
            <motion.div 
              key="explorer"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {blockchain.chain.slice().reverse().map((block, idx) => (
                <div key={block.hash} className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 hover:border-[#3B82F6]/50 transition-all group">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#18181B] border border-[#27272A] flex items-center justify-center text-[#3B82F6] font-bold">
                        #{block.index}
                      </div>
                      <div>
                        <h3 className="font-bold text-white">Block Hash</h3>
                        <p className="text-xs font-mono text-[#71717A] break-all">{block.hash}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-[#A1A1AA] mb-1">Timestamp</div>
                      <div className="text-sm font-medium text-white">{new Date(block.timestamp).toLocaleString()}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-[#18181B] rounded-xl border border-[#27272A]">
                      <div className="text-[10px] uppercase tracking-wider text-[#71717A] mb-1">Previous Hash</div>
                      <div className="text-xs font-mono text-[#A1A1AA] truncate">{block.previousHash || '0000000000000000'}</div>
                    </div>
                    <div className="p-4 bg-[#18181B] rounded-xl border border-[#27272A]">
                      <div className="text-[10px] uppercase tracking-wider text-[#71717A] mb-1">Nonce</div>
                      <div className="text-xs font-mono text-[#A1A1AA]">{block.nonce}</div>
                    </div>
                    <div className="p-4 bg-[#18181B] rounded-xl border border-[#27272A]">
                      <div className="text-[10px] uppercase tracking-wider text-[#71717A] mb-1">Data</div>
                      <div className="text-xs text-[#A1A1AA] truncate">{JSON.stringify(block.data)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'wallet' && (
            <motion.div 
              key="wallet"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] rounded-3xl p-8 text-white shadow-[0_20px_50px_rgba(59,130,246,0.3)] relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-10">
                  <Wallet size={200} />
                </div>
                
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md">
                        <Layers size={16} />
                      </div>
                      <span className="text-sm font-medium opacity-80">Block_Chant! Mainnet</span>
                    </div>
                    <div className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">
                      Active Node
                    </div>
                  </div>

                  <div className="mb-2 text-xs opacity-70 uppercase tracking-widest font-semibold">Total Balance</div>
                  <div className="flex items-baseline gap-3 mb-8">
                    <span className="text-6xl font-bold tracking-tighter">{balance.toLocaleString()}</span>
                    <span className="text-2xl font-medium opacity-80">CHANT</span>
                  </div>

                  <div className="flex gap-4">
                    <button className="flex-1 py-3 bg-white text-[#1D4ED8] rounded-xl font-bold text-sm hover:bg-white/90 transition-all">
                      Send
                    </button>
                    <button className="flex-1 py-3 bg-white/20 text-white rounded-xl font-bold text-sm backdrop-blur-md hover:bg-white/30 transition-all">
                      Receive
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6">
                <h3 className="font-semibold text-white mb-4">Transaction History</h3>
                <div className="space-y-4">
                  {blockchain.chain.length > 1 ? (
                    blockchain.chain.slice(1).reverse().map((block, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-[#18181B] rounded-xl border border-[#27272A]">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                            <ChevronRight size={20} />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-white">Mining Reward</div>
                            <div className="text-[10px] text-[#71717A]">{new Date(block.timestamp).toLocaleDateString()}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-emerald-400">+{blockchain.miningReward} CHANT</div>
                          <div className="text-[10px] text-[#71717A]">Confirmed</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-[#71717A]">
                      <Activity size={48} className="mx-auto mb-4 opacity-20" />
                      <p className="text-sm">No transactions found. Start mining to earn CHANT.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// --- Sub-components ---

function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group ${
        active 
        ? 'bg-[#3B82F6] text-white shadow-[0_10px_20px_rgba(59,130,246,0.2)]' 
        : 'text-[#A1A1AA] hover:bg-[#18181B] hover:text-white'
      }`}
    >
      <div className={`${active ? 'text-white' : 'group-hover:text-[#3B82F6]'} transition-colors`}>
        {icon}
      </div>
      <span className="hidden md:block font-medium text-sm">{label}</span>
    </button>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="bg-[#121214] border border-[#27272A] p-6 rounded-2xl hover:border-[#3F3F46] transition-all group">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-[#18181B] rounded-lg group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <span className="text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-bold text-white tracking-tight">{value}</div>
    </div>
  );
}
