import React, { useState } from "react";
import { MediaSpot, AccessLog } from "../types";
import { Key, MapPin, Scan, Sparkles, Wifi, ShieldCheck, CheckCircle2, QrCode } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface MobileSimulatorProps {
  spots: MediaSpot[];
  onUnlockSuccess: () => void;
  onRegisterSuccess: () => void;
}

export default function MobileSimulator({
  spots,
  onUnlockSuccess,
  onRegisterSuccess,
}: MobileSimulatorProps) {
  const [activeTab, setActiveTab] = useState<"resident" | "technician">("resident");
  const [selectedSpotId, setSelectedSpotId] = useState<string>(spots[0]?.id || "");
  const [residentId, setResidentId] = useState<string>("RM-2068");
  const [unlocking, setUnlocking] = useState(false);
  const [unlockStatus, setUnlockStatus] = useState<"idle" | "success">("idle");
  const [simulatedAd, setSimulatedAd] = useState<string>("驾驭非凡，智行每一程。小鹏智能轿跑，正在本社区首发，开门即领试驾壕礼！");

  // Technician Form State
  const [newName, setNewName] = useState("");
  const [newCity, setNewCity] = useState("深圳");
  const [newDistrict, setNewDistrict] = useState("南山区");
  const [newType, setNewType] = useState<MediaSpot["type"]>("gate");
  const [newTraffic, setNewTraffic] = useState(1500);
  const [newPrice, setNewPrice] = useState(180);
  const [newDesc, setNewDesc] = useState("");
  const [registering, setRegistering] = useState(false);

  // Trigger real backend POST /api/logs
  const handleUnlock = async () => {
    if (!selectedSpotId) return;
    setUnlocking(true);
    setUnlockStatus("idle");

    try {
      const response = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spotId: selectedSpotId,
          residentId,
          method: "qrcode",
        }),
      });
      const data = await response.json();
      if (data.success) {
        setUnlockStatus("success");
        // Play dynamic ad transition based on the spot type
        const selectedSpot = spots.find((s) => s.id === selectedSpotId);
        if (selectedSpot) {
          if (selectedSpot.type === "gate") {
            setSimulatedAd(`【车辆安全通过】${selectedSpot.name} 提示您：驾乘安全第一，高净值尊享，最新款汽车试驾预约现已启动！`);
          } else if (selectedSpot.type === "door_lightbox") {
            setSimulatedAd(`【归家倍感温馨】单元门禁已开。${selectedSpot.name} 提示您：周末家庭购，精选生鲜大礼包立抢！`);
          } else if (selectedSpot.type === "app_popup") {
            setSimulatedAd(`【全屏闪屏推送】亲邻App大卡弹窗：点此秒杀线上大礼包，一键到店体验！`);
          } else {
            setSimulatedAd(`【LED广场联播】社区核心屏已播广告。美好生活，因亲邻相伴而加倍精彩。`);
          }
        }
        onUnlockSuccess(); // inform parent to refresh analytics
      }
    } catch (err) {
      console.error("Unlock simulation failed", err);
    } finally {
      setTimeout(() => {
        setUnlocking(false);
        setUnlockStatus("idle");
      }, 2500);
    }
  };

  // Register single spot manually
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;
    setRegistering(true);

    try {
      const response = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          city: newCity,
          district: newDistrict,
          type: newType,
          lat: newCity === "深圳" ? 22.518 + Math.random() * 0.05 : 23.118 + Math.random() * 0.05,
          lng: newCity === "深圳" ? 113.948 + Math.random() * 0.05 : 113.325 + Math.random() * 0.05,
          v1: Math.floor(Math.random() * 15 + 78),
          v2: Math.floor(Math.random() * 15 + 75),
          v3: Math.floor(Math.random() * 20 + 72),
          v4: Math.floor(Math.random() * 30 + 50),
          v5: Math.floor(Math.random() * 25 + 70),
          dailyTraffic: Number(newTraffic),
          pricePerDay: Number(newPrice),
          status: "active",
          description: newDesc || "野外特种基站及新型社区门禁，具有良好的人行/车行强制视线曝光截留率。",
        }),
      });
      const data = await response.json();
      if (data.success) {
        setNewName("");
        setNewDesc("");
        onRegisterSuccess();
        alert("🎉 移动端现场登记媒体点位成功！Web端媒体库已实时扩容获取数据。");
      }
    } catch (err) {
      console.error("Register spot failed", err);
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div id="mobile-viewport" className="w-[360px] h-[720px] bg-slate-950 rounded-[40px] border-[8px] border-slate-800 shadow-2xl relative overflow-hidden flex flex-col font-sans select-none my-auto">
      {/* Speaker and Camera Ear */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-50 flex items-center justify-center gap-1.5">
        <div className="w-12 h-1 bg-slate-900 rounded-full" />
        <div className="w-2.5 h-2.5 bg-slate-950 rounded-full border border-slate-700" />
      </div>

      {/* Screen Notch & Header */}
      <div className="pt-7 px-6 bg-slate-900 pb-2 text-slate-400 text-xs flex justify-between items-center shrink-0 border-b border-slate-800">
        <span className="font-mono font-bold text-white">15:39 UTC</span>
        <div className="flex items-center gap-1.5 font-mono">
          <span className="text-[9px] bg-sky-500/20 text-sky-400 border border-sky-400/20 px-1 rounded font-sans scale-90">AIOOH 5G</span>
          <Wifi size={12} className="text-emerald-400 animate-pulse" />
          <span className="text-[10px] text-white">98%</span>
        </div>
      </div>

      {/* Mini-Program Title Bar */}
      <div className="px-4 py-3 bg-slate-900 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 bg-[#c5a059] rounded-md flex items-center justify-center text-black font-black text-[9px]">
            AO
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1">
              亲邻开门+ <span className="text-[9px] bg-slate-800 text-slate-400 px-1 rounded">官方微信小程序</span>
            </h4>
            <p className="text-[8px] text-slate-500">AIOOH 终端通信模拟芯片 V4.1</p>
          </div>
        </div>
        <div className="flex gap-1.5">
          <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-slate-300 pointer-events-none">
            •••
          </div>
          <div className="w-6 h-6 rounded-full bg-red-950/40 border border-red-500/20 flex items-center justify-center text-[10px] text-red-400 pointer-events-none font-bold">
            O
          </div>
        </div>
      </div>

      {/* Toggles */}
      <div className="flex border-b border-slate-800 bg-slate-900 shrink-0">
        <button
          onClick={() => setActiveTab("resident")}
          className={`flex-1 py-2 text-center text-xs font-medium transition-colors border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === "resident"
              ? "border-emerald-400 text-emerald-400 bg-emerald-950/10"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Key size={13} />
          门禁开门(V4采集)
        </button>
        <button
          onClick={() => setActiveTab("technician")}
          className={`flex-1 py-2 text-center text-xs font-medium transition-colors border-b-2 flex items-center justify-center gap-1.5 ${
            activeTab === "technician"
              ? "border-emerald-400 text-emerald-400 bg-emerald-950/10"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <MapPin size={13} />
          现场登记(点位扩容)
        </button>
      </div>

      {/* Viewport Content */}
      <div className="flex-1 overflow-y-auto bg-slate-950 p-4 relative flex flex-col min-h-0">
        {activeTab === "resident" ? (
          <div className="flex-1 flex flex-col justify-between min-h-0">
            {/* Top Widget */}
            <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80 mb-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] uppercase font-bold text-sky-400 tracking-wider flex items-center gap-1">
                  <ShieldCheck size={11} /> Secure Identity
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                  业主 ID: {residentId}
                </span>
              </div>
              <p className="text-slate-300 text-xs">
                系统已使用 AI 5V 数据底盘为您在 <strong>亲邻生态社区</strong> 注册通过电子通行凭证卡。
              </p>
            </div>

            {/* Select Screen / Gateway Spot */}
            <div className="mb-4">
              <label className="text-[11px] text-slate-400 block mb-1">选择目标开门设备 / 终端:</label>
              <select
                value={selectedSpotId}
                onChange={(e) => setSelectedSpotId(e.target.value)}
                className="w-full bg-slate-900 text-slate-200 border border-slate-800 rounded-xl p-2.5 text-xs outline-none focus:border-emerald-400"
              >
                {spots.length === 0 ? (
                  <option value="">载入中...</option>
                ) : (
                  spots.map((s) => (
                    <option key={s.id} value={s.id}>
                      [{s.city} - {s.district}] {s.name.replace(/智能|一单元/g, '')}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Simulated Device Frame Trigger */}
            <div className="flex-1 flex flex-col justify-center items-center py-4 relative">
              <AnimatePresence mode="wait">
                {unlocking ? (
                  <motion.div
                    key="unlocking"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center justify-center text-center"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                      className="w-20 h-20 rounded-full border-4 border-dashed border-emerald-400 flex items-center justify-center mb-3"
                    >
                      <Scan size={32} className="text-emerald-400" />
                    </motion.div>
                    <p className="text-xs text-emerald-400 font-bold animate-pulse">正在发送并广播硬件开门信号...</p>
                    <p className="text-[10px] text-slate-500 mt-1">正注入 V4 门禁行为归因链路 Logs</p>
                  </motion.div>
                ) : unlockStatus === "success" ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center justify-center text-center"
                  >
                    <div className="w-20 h-20 bg-emerald-500/20 rounded-full border-2 border-emerald-500 flex items-center justify-center mb-3">
                      <CheckCircle2 size={36} className="text-emerald-400" />
                    </div>
                    <p className="text-xs text-emerald-300 font-bold">验证通行成功！门锁已开</p>
                    <p className="text-[9px] text-slate-400 mt-1 bg-slate-900 border border-slate-800 px-2 py-1 rounded">
                      +1 V4 OTC 转化点曝光
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center justify-center"
                  >
                    <button
                      onClick={handleUnlock}
                      disabled={spots.length === 0}
                      className="w-32 h-32 rounded-full bg-gradient-to-tr from-[#c5a059] to-[#ebd195] hover:from-[#d6b570] hover:to-[#f5e2ba] flex flex-col items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-lg shadow-emerald-500/10 border-4 border-slate-900 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Key size={36} className="text-slate-950 mb-1 animate-bounce" />
                      <span className="text-slate-950 font-black text-xs">一键开门</span>
                    </button>
                    <p className="text-[11px] text-slate-500 mt-3 flex items-center gap-1">
                      <QrCode size={12} /> 点击或扫描门锁屏幕上的专属动态券码
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Simulated Live Display AD inside the Mobile UI */}
            <div className="mt-auto bg-slate-900 rounded-2xl p-3 border border-slate-800">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] bg-amber-500/20 text-amber-400 border border-amber-500/40 px-1 rounded font-bold uppercase tracking-wide">
                  pDOOH 媒体推送广告
                </span>
                <span className="text-[9px] text-slate-500 flex items-center gap-1">
                  <Sparkles size={10} /> DCO Dynamic
                </span>
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed font-sans font-medium italic">
                “{simulatedAd}”
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleRegister} className="flex-1 flex flex-col justify-between min-h-0 overflow-y-auto">
            <div className="space-y-3.5">
              <div className="bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-500/20">
                <p className="text-[10px] text-emerald-400 leading-normal flex items-center gap-1 font-semibold">
                  <Sparkles size={11} /> 户外工程基站登记系统
                </p>
                <p className="text-[9px] text-slate-400 mt-0.5">
                  现场工程经理可以直接向 AIOOH 专属点位库插入点位，实现实时资源库扩充。
                </p>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">设备名称:</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="如: 深圳南山恒裕滨城 - 开门智能车闸"
                  className="w-full bg-slate-900 border border-slate-800 text-xs rounded-lg p-2 text-slate-100 placeholder:text-slate-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">城市:</label>
                  <select
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-xs rounded-lg p-2 text-slate-100 outline-none"
                  >
                    <option value="深圳">深圳</option>
                    <option value="广州">广州</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">区域 / 行政区:</label>
                  <input
                    type="text"
                    required
                    value={newDistrict}
                    onChange={(e) => setNewDistrict(e.target.value)}
                    placeholder="如: 南山区"
                    className="w-full bg-slate-900 border border-slate-800 text-xs rounded-lg p-2 text-slate-100 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">点位类型:</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-800 text-xs rounded-lg p-2 text-slate-100 outline-none"
                  >
                    <option value="gate">车闸道闸</option>
                    <option value="door_lightbox">单元门厅灯箱</option>
                    <option value="app_popup">一键开门APP</option>
                    <option value="square_led">社区广场LED</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">天估日流量:</label>
                  <input
                    type="number"
                    required
                    value={newTraffic}
                    onChange={(e) => setNewTraffic(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 text-xs rounded-lg p-2 text-slate-100 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">单日投放报价 (元/天):</label>
                <input
                  type="number"
                  required
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 text-xs rounded-lg p-2 text-slate-100 outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">现场地理特色描述:</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="如: 该地点正对万科高消费住户动线，具有强制曝光性质。"
                  className="w-full bg-slate-900 border border-slate-800 text-xs rounded-lg p-2 text-slate-100 placeholder:text-slate-600 outline-none h-16 resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={registering}
              className="w-full mt-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold p-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              {registering ? "正在登记入库并绑定芯片..." : "确认注册・设备扩容入库"}
            </button>
          </form>
        )}
      </div>

      {/* Home Sweep Indicator */}
      <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-800 rounded-full z-50 shrink-0" />
    </div>
  );
}
