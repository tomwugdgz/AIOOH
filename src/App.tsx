import React, { useState, useEffect } from "react";
import MobileSimulator from "./components/MobileSimulator";
import WebPanel from "./components/WebPanel";
import { MediaSpot, AccessLog, Campaign } from "./types";
import { Laptop, Smartphone, HelpCircle, Layers, Sparkles } from "lucide-react";

export default function App() {
  const [spots, setSpots] = useState<MediaSpot[]>([]);
  const [logs, setLogs] = useState<AccessLog[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  // Load all dataset records from our Express server backend
  const handleFetchAll = async () => {
    try {
      const [resMedia, resLogs, resCampaigns] = await Promise.all([
        fetch("/api/media"),
        fetch("/api/logs"),
        fetch("/api/campaigns")
      ]);

      const dataMedia = await resMedia.json();
      const dataLogs = await resLogs.json();
      const dataCampaigns = await resCampaigns.json();

      setSpots(dataMedia);
      setLogs(dataLogs);
      setCampaigns(dataCampaigns);
    } catch (err) {
      console.error("Failed to fetch fresh backend data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchAll();

    // Responsive micro-polling (every 4s) to ensure real-time action telemetry log updates
    const interval = setInterval(() => {
      handleFetchAll();
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center text-[#F5F5F0] font-sans gap-4">
        <div className="w-12 h-12 border-2 border-dashed border-[#c5a059] rounded-sm animate-spin" />
        <h3 className="font-extralight text-sm tracking-[0.2em] text-[#c5a059] uppercase">LOADING AIOOH DATABASE...</h3>
        <p className="text-[10px] text-white/40 tracking-wider">正在与后台 Express CPS 通信协议建立双向管道</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F0] flex flex-col justify-between font-sans selection:bg-[#c5a059] selection:text-black">
      
      {/* Header Navigation */}
      <nav className="h-16 flex items-center justify-between px-6 sm:px-8 border-b border-white/10 bg-[#050505] shrink-0">
        <div className="flex items-center gap-8 md:gap-12">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#c5a059] rounded-sm flex items-center justify-center">
              <span className="text-black font-black text-xs">AO</span>
            </div>
            <h1 className="text-lg md:text-xl font-light tracking-[0.2em] uppercase text-[#F5F5F0] flex items-center gap-2">
              AIOOH
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse hidden sm:inline-block" />
            </h1>
          </div>
          <div className="hidden lg:flex gap-8 text-[11px] uppercase tracking-widest text-[#F5F5F0]/40 font-medium">
            <span className="text-[#c5a059]">Media Dashboard</span>
            <span className="hover:text-[#F5F5F0]/80 transition-colors pointer-events-none">AI Placement</span>
            <span className="hover:text-[#F5F5F0]/80 transition-colors pointer-events-none">Inventory Mgmt</span>
            <span className="hover:text-[#F5F5F0]/80 transition-colors pointer-events-none">Attribution</span>
          </div>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="text-right">
            <div className="text-[9px] uppercase opacity-40 leading-none">Media Library Status</div>
            <div className="text-xs text-emerald-400 font-mono mt-0.5 font-bold">EXPANDED v2.5</div>
          </div>
          <div id="user-initials" className="w-8 h-8 rounded-full border border-white/20 bg-white/5 flex items-center justify-center text-xs font-bold font-mono text-[#c5a059]">SZ</div>
        </div>
      </nav>

      {/* Main Unified Split Screen Layout */}
      <div className="flex-1 flex flex-col xl:flex-row min-h-0 w-full">
        {/* Left Interactive Frame: Client/Operator Mobile Simulator */}
        <div className="w-full xl:w-[410px] bg-white/[0.01] border-b xl:border-b-0 xl:border-r border-white/10 p-6 flex flex-col items-center justify-start shrink-0">
          <div className="w-full text-center mb-4">
            <h3 className="text-xs font-medium text-slate-300 flex items-center justify-center gap-1.5 uppercase tracking-[0.15em]">
              <Smartphone size={13} className="text-[#c5a059]" /> Mobile Mini-Program Simulation
            </h3>
            <p className="text-[10px] text-white/50 mt-1">
              模拟小区业主手机端或运维端。点击<b>一键开门</b>注入 V4 门禁行为或<b>现场登记注册</b>扩容
            </p>
          </div>

          <MobileSimulator
            spots={spots}
            onUnlockSuccess={handleFetchAll}
            onRegisterSuccess={handleFetchAll}
          />
        </div>

        {/* Right Main Frame: Web Portal Console */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#050505]">
          <WebPanel
            spots={spots}
            logs={logs}
            campaigns={campaigns}
            onRefreshAll={handleFetchAll}
          />
        </div>
      </div>

      {/* Main Bottom Footer */}
      <footer className="h-12 border-t border-white/10 px-6 sm:px-8 flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono text-white/30 uppercase tracking-widest bg-black shrink-0 gap-2 sm:gap-0">
        <div className="flex gap-4 sm:gap-8 items-center text-center sm:text-left">
          <span>© 2026 AIOOH Group</span>
          <span className="hidden md:inline">Node: CPC-CPS-01</span>
          <span className="text-white/45">T/CCSA 738-2025 Standard</span>
        </div>
        <div className="flex gap-4 items-center">
          <span>Lat: 22.5431</span>
          <span>Lng: 114.0579</span>
          <span className="text-[#c5a059] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#c5a059] animate-pulse inline-block" />
            System Synchronized
          </span>
        </div>
      </footer>

    </div>
  );
}
