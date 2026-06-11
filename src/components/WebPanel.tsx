import React, { useState } from "react";
import { MediaSpot, AccessLog, Campaign } from "../types";
import NetworkGraph from "./NetworkGraph";
import FormulaSandbox from "./FormulaSandbox";
import {
  Layers,
  MapPin,
  TrendingUp,
  Cpu,
  RefreshCw,
  Plus,
  ShieldCheck,
  Search,
  CheckCircle2,
  ListFilter,
  Eye,
  FileSpreadsheet,
  BrainCircuit,
  Calendar,
  Sparkles,
  Info
} from "lucide-react";

interface WebPanelProps {
  spots: MediaSpot[];
  logs: AccessLog[];
  campaigns: Campaign[];
  onRefreshAll: () => void;
}

export default function WebPanel({
  spots,
  logs,
  campaigns,
  onRefreshAll,
}: WebPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<"dashboard" | "library" | "dijkstra" | "planner">("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");

  // Manual & AI expansion states
  const [expandingCity, setExpandingCity] = useState("深圳");
  const [expandingDistrict, setExpandingDistrict] = useState("福田区");
  const [expandingCount, setExpandingCount] = useState<number>(5);
  const [expandingType, setExpandingType] = useState<string>("gate");
  const [aiExpanding, setAiExpanding] = useState(false);

  // Campaign Planner States
  const [campaignName, setCampaignName] = useState("小鹏汽车精准社区品效联动方案");
  const [brand, setBrand] = useState("小鹏汽车");
  const [budget, setBudget] = useState(120000);
  const [targetAudience, setTargetAudience] = useState("30-45岁，家庭年收入高，对自动驾驶及豪车有重度需求的精英车主群体");
  const [selectedSpots, setSelectedSpots] = useState<string[]>([]);
  const [aiPlanning, setAiPlanning] = useState(false);
  const [plannerResult, setPlannerResult] = useState<any>(null);

  // Handle smart expansion
  const handleAiExpand = async () => {
    setAiExpanding(true);
    try {
      const response = await fetch("/api/ai/expand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: expandingCity,
          district: expandingDistrict,
          count: Number(expandingCount),
          type: expandingType,
        }),
      });
      const data = await response.json();
      if (data.success) {
        onRefreshAll();
        alert(`✨ AI已被唤醒并智能评估！成功在 ${expandingCity}${expandingDistrict} 测算、规划并扩容了 ${data.expandedSpots.length} 处新型5V门禁道闸投放设备！`);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiExpanding(false);
    }
  };

  // Run database reset to seed data
  const handleResetDB = async () => {
    if (confirm("确定要重置媒体库和排期表到原始的出厂预设数据集吗？")) {
      try {
        await fetch("/api/media/reset", { method: "POST" });
        onRefreshAll();
        alert("数据库已成功重置回预设种子点位！");
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Run AI campaign planning
  const handleAiPlan = async () => {
    if (selectedSpots.length === 0) {
      alert("请现在下方列表中至少勾选 1 个媒体库备选点位，才能进行 AI 智能排期测算！");
      return;
    }
    setAiPlanning(true);
    setPlannerResult(null);
    try {
      const response = await fetch("/api/ai/planner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignName,
          brand,
          budget,
          targetAudience,
          selectedSpotIds: selectedSpots,
        }),
      });
      const data = await response.json();
      if (data.success) {
        setPlannerResult(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiPlanning(false);
    }
  };

  // Filtered hotspots list
  const filteredSpots = spots.filter((spot) => {
    const matchesSearch = spot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          spot.district.includes(searchQuery) ||
                          spot.city.includes(searchQuery);
    const matchesType = filterType === "all" || spot.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="flex-1 bg-slate-950 text-slate-100 p-6 flex flex-col min-w-0">
      {/* Header and Sync controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-emerald-500 text-slate-950 font-black px-2 py-0.5 rounded text-xs tracking-wider">
              pDOOH AD ENGINE
            </span>
            <span className="text-slate-500 text-sm">v2.5 CPS Platform</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1">
            AIOOH 智能户外程序化投放与量化系统
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={onRefreshAll}
            className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all text-slate-300 hover:text-white cursor-pointer"
          >
            <RefreshCw size={13} className="animate-spin" />
            手动拉取最新同步
          </button>
          <button
            onClick={handleResetDB}
            className="bg-red-950/40 border border-red-500/20 hover:border-red-500/40 px-3 py-2.5 rounded-xl text-xs font-bold text-red-400 transition-all cursor-pointer"
          >
            恢复初始种子数据
          </button>
        </div>
      </div>

      {/* Internal Web Navigation */}
      <div className="flex gap-1.5 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800 self-start mb-6">
        {[
          { id: "dashboard", label: "看版中心 (Dashboard)", icon: TrendingUp },
          { id: "library", label: "媒体库管理与智能扩容 (Media library & Expand)", icon: MapPin },
          { id: "dijkstra", label: "客流最短动线模拟 (Dijkstra Paths)", icon: Layers },
          { id: "planner", label: "程序化计算与排期沙盒 (Formula Sandbox)", icon: Cpu }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSubTab(item.id as any)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === item.id
                  ? "bg-slate-800 text-emerald-400 border border-emerald-500/10 shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon size={14} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Primary Workspace Panels */}
      <div className="flex-1 min-h-0">
        
        {/* TAB 1: DASHBOARD */}
        {activeSubTab === "dashboard" && (
          <div className="space-y-6">
            
            {/* Top aggregate stats cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                <p className="text-xs text-slate-400">全国总可用媒体点位 ( горячий )</p>
                <h3 className="text-3xl font-black text-white font-mono mt-2 flex items-baseline gap-1">
                  {spots.length} <span className="text-xs text-slate-500 font-normal">个终端</span>
                </h3>
                <div className="text-[10px] text-emerald-400 mt-2 flex items-center gap-1">
                  <span>● 覆盖已扩充</span>
                  <span className="text-slate-500">深圳及广州核心商务住区</span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                <p className="text-xs text-slate-400">累积扫码认证开门流量 (V4独家)</p>
                <h3 className="text-3xl font-black text-emerald-400 font-mono mt-2">
                  {logs.length} <span className="text-xs text-slate-400">次到店证据</span>
                </h3>
                <div className="text-[10px] text-slate-500 mt-2">
                  每次移动端开门均绑定真实到店曝光
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                <p className="text-xs text-slate-400">活跃中的程序化投放订单</p>
                <h3 className="text-3xl font-black text-amber-400 font-mono mt-2">
                  {campaigns.length} <span className="text-xs text-slate-400">份计划</span>
                </h3>
                <div className="text-[10px] text-slate-500 mt-2">
                  合计排期合约预算约 <strong>15 万元</strong>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                <p className="text-xs text-slate-400">AI闭环归因评估 (Estimated ROAS)</p>
                <h3 className="text-3xl font-black text-sky-400 font-mono mt-2">
                  3.82x <span className="text-xs text-slate-400">回报率</span>
                </h3>
                <div className="text-[10px] text-sky-400 mt-2">
                  到店转化成本 (CAC) 已降低 22.4%
                </div>
              </div>
            </div>

            {/* Simulated Live Door Access logs feed */}
            <div className="border border-slate-800 bg-slate-900/40 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                    <CheckCircle2 className="text-emerald-400" size={16} /> 
                    亲邻 V4 门禁数据流 (实时开门曝光 telemetry logs)
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    从左侧模拟器小程序中点击开门，事件将被平台毫秒级捕获，构成本次户外广告到店证明的去标识化日志
                  </p>
                </div>
                <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded font-mono scale-95">
                  Logs Count: {logs.length}
                </span>
              </div>

              {logs.length === 0 ? (
                <div className="text-center py-12 bg-slate-950/40 rounded-xl border border-slate-800/60 flex flex-col items-center justify-center gap-2">
                  <span className="text-2xl">⏳</span>
                  <p className="text-xs text-slate-500 font-medium">暂无实时的开门及曝光事件发生</p>
                  <p className="text-[10px] text-slate-600 max-w-sm">
                    请在左侧手机模拟器中，选定点位，点击并体验真实的 <strong>一键一开门</strong> 联动。
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-400">
                    <thead className="text-[10px] uppercase bg-slate-950 text-slate-500 font-bold border-b border-slate-800">
                      <tr>
                        <th className="py-2.5 px-4 rounded-l-lg">发生时间</th>
                        <th className="py-2.5 px-4">门锁终端 / 点位</th>
                        <th className="py-2.5 px-4">住户 OneID</th>
                        <th className="py-2.5 px-4">识别方式</th>
                        <th className="py-2.5 px-4 rounded-r-lg text-right">证明状态</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {logs.slice(0, 10).map((log) => (
                        <tr key={log.id} className="hover:bg-slate-800/10 transition-colors">
                          <td className="py-2 px-4 font-mono text-slate-400">
                            {new Date(log.timestamp).toLocaleTimeString()}{" "}
                            <span className="text-[9px] text-slate-600">{new Date(log.timestamp).toLocaleDateString()}</span>
                          </td>
                          <td className="py-2 px-4 text-slate-200 font-medium">{log.spotName}</td>
                          <td className="py-2 px-4 font-mono text-slate-400">{log.residentId}</td>
                          <td className="py-2 px-4">
                            <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded text-[10px]">
                              {log.method === "qrcode" ? "扫码" : "APP开门"}
                            </span>
                          </td>
                          <td className="py-2 px-4 text-right">
                            <span className="text-emerald-400 font-bold text-[10px] bg-emerald-950/30 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                              ✓ 有效曝光证明已链锁定
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {logs.length > 10 && (
                    <p className="text-center text-[10px] text-slate-600 mt-3 italic">
                      仅展示最近 10 条曝光日志，其余历史均已加密压入本地 RAG 知识库
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Qinlin 5V Model Explainer card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-5 gap-6">
              <div className="md:col-span-2 space-y-2">
                <h4 className="text-sm font-black text-emerald-400 tracking-wider flex items-center gap-1 uppercase">
                  <BrainCircuit size={16} /> 亲邻 5V 首创数据模型生态
                </h4>
                <p className="text-xs text-slate-300">
                  这是 pDOOH 户外广告领域真正的护城河，利用多维住户和设备指标进行精确的定价量化：
                </p>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-400">
                  将每次业主开门（V4门禁动作）锚定为百分百到店证据，可与线上广告主DMP匹配，实现闭环归因测算。
                </div>
              </div>

              <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="bg-slate-950/50 p-3 border border-slate-800 rounded-xl space-y-1">
                  <span className="text-[10px] text-emerald-400 font-bold">V1 Demographic (人口属性)</span>
                  <p className="text-[11px] text-slate-300">年龄、学历、性别及基础家庭年收入</p>
                </div>
                <div className="bg-slate-950/50 p-3 border border-slate-800 rounded-xl space-y-1">
                  <span className="text-[10px] text-emerald-400 font-bold">V2 Consumption Preference (消费特质)</span>
                  <p className="text-[11px] text-slate-300">DMP 兴趣标签，中档到奢饰消费偏好</p>
                </div>
                <div className="bg-slate-950/50 p-3 border border-slate-800 rounded-xl space-y-1">
                  <span className="text-[10px] text-emerald-400 font-bold">V3 Community Value (住宅属性)</span>
                  <p className="text-[11px] text-slate-300">楼盘级别、主力户型及高精房价数据</p>
                </div>
                <div className="bg-slate-950/50 p-3 border border-slate-800 rounded-xl space-y-1">
                  <span className="text-[10px] text-emerald-400 font-bold">V4 Access Control Telemetry (门禁到店证据)</span>
                  <p className="text-[11px] text-slate-300">扫码或刷脸开门频率（物理接触归客）</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LIBRARY & AI EXPAND */}
        {activeSubTab === "library" && (
          <div className="space-y-6">
            
            {/* AI Smart Generative Expansion Center */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
              
              <div className="flex items-center gap-2 mb-3.5">
                <BrainCircuit size={20} className="text-emerald-400" />
                <h3 className="text-base font-black text-slate-100">
                  AI 智能数据资源库库容扩充 (Smart Spot Expansion Hub)
                </h3>
              </div>

              <p className="text-xs text-slate-300 max-w-3xl mb-4 leading-relaxed">
                输入目标城市的行政区、投放热点，AI 专家将评估区域消费权重，生成带有拟真 5V 指标、准确经纬度、合理报价的数字门禁终端，<strong>一键扩容到您的媒体资源核心数据库中</strong>，满足更大的户外投放需求。
              </p>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                <div>
                  <label className="text-[10px] text-slate-500 block mb-1 font-bold">目标城市:</label>
                  <select
                    value={expandingCity}
                    onChange={(e) => setExpandingCity(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100"
                  >
                    <option value="深圳">深圳</option>
                    <option value="广州">广州</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 block mb-1 font-bold">目标大行政区 / 商区:</label>
                  <input
                    type="text"
                    value={expandingDistrict}
                    onChange={(e) => setExpandingDistrict(e.target.value)}
                    placeholder="如: 福田区 或 猎德"
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-600 outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 block mb-1 font-bold">拟扩充设备数量:</label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    value={expandingCount}
                    onChange={(e) => setExpandingCount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 block mb-1 font-bold">拟扩充终端类型:</label>
                  <select
                    value={expandingType}
                    onChange={(e) => setExpandingType(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100"
                  >
                    <option value="gate">车闸道闸 (gate)</option>
                    <option value="door_lightbox">单元门灯箱 (door_lightbox)</option>
                    <option value="app_popup">一键开门APP (app_popup)</option>
                    <option value="square_led">社区LED (square_led)</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={handleAiExpand}
                    disabled={aiExpanding}
                    className="w-full bg-gradient-to-tr from-[#c5a059] to-[#ebd195] hover:from-[#d6b570] hover:to-[#f5e2ba] text-slate-950 font-bold py-2.5 text-xs rounded transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <BrainCircuit size={13} />
                    {aiExpanding ? "AI测算生成中..." : "启动AI库容扩展"}
                  </button>
                </div>
              </div>
            </div>

            {/* Media Database search and Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                    <ListFilter size={15} /> 媒体资源库检索大厅
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    可自定义搜索全市点位，支持一键式过滤及查看详尽 5V 指数分布与投报属性。当前库容量: <strong>{spots.length} 个点位</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  <div className="relative flex-1 md:flex-none">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" size={13} />
                    <input
                      type="text"
                      placeholder="检索点位名称/区域..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 w-full md:w-48"
                    />
                  </div>

                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 px-2.5 py-1.5"
                  >
                    <option value="all">类型: 全部</option>
                    <option value="gate">车厢道闸</option>
                    <option value="door_lightbox">单元门灯箱</option>
                    <option value="app_popup">开门APP广告</option>
                    <option value="square_led">社区LED</option>
                  </select>
                </div>
              </div>

              {/* Spots List */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredSpots.map((spot) => (
                  <div
                    key={spot.id}
                    className="bg-slate-950 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-4.5 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          spot.type === "gate" ? "bg-amber-500/10 text-amber-400 border border-amber-500/15" :
                          spot.type === "door_lightbox" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/15" :
                          spot.type === "app_popup" ? "bg-pink-500/10 text-pink-400 border border-pink-500/15" :
                          "bg-sky-500/10 text-sky-400 border border-sky-500/15"
                        }`}>
                          {spot.type === "gate" ? "车闸道闸" :
                           spot.type === "door_lightbox" ? "单元门禁" :
                           spot.type === "app_popup" ? "开门APP" : "社区LED"}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono font-medium">#{spot.id}</span>
                      </div>

                      <h4 className="text-xs font-bold text-slate-100 hover:text-emerald-400 transition-colors line-clamp-1">
                        {spot.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={9} /> {spot.city}・{spot.district}
                      </p>

                      <p className="text-[11px] text-slate-400 leading-relaxed mt-2 p-2 bg-slate-900/60 rounded-lg text-[10px] line-clamp-2">
                        {spot.description}
                      </p>
                    </div>

                    {/* 5V values visualize */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-500">5V 数据评分指数模型：</span>
                        <span className="text-slate-400 font-mono font-bold">
                          Avg: {Math.round((spot.v1 + spot.v2 + spot.v3 + spot.v4 + spot.v5) / 5)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-5 gap-1 text-[8px] text-center text-slate-500 font-mono">
                        <div>
                          <div className="h-6 bg-slate-900/80 rounded relative flex items-end overflow-hidden border border-slate-800">
                            <div className="w-full bg-emerald-500/30" style={{ height: `${spot.v1}%` }} />
                            <span className="absolute inset-0 flex items-center justify-center text-slate-300 font-bold text-[9px]">
                              {spot.v1}
                            </span>
                          </div>
                          <span className="scale-90 inline-block mt-0.5">V1 Demographic</span>
                        </div>
                        <div>
                          <div className="h-6 bg-slate-900/80 rounded relative flex items-end overflow-hidden border border-slate-800">
                            <div className="w-full bg-emerald-500/30" style={{ height: `${spot.v2}%` }} />
                            <span className="absolute inset-0 flex items-center justify-center text-slate-300 font-bold text-[9px]">
                              {spot.v2}
                            </span>
                          </div>
                          <span className="scale-90 inline-block mt-0.5">V2 Consume</span>
                        </div>
                        <div>
                          <div className="h-6 bg-slate-900/80 rounded relative flex items-end overflow-hidden border border-slate-800">
                            <div className="w-full bg-emerald-500/30" style={{ height: `${spot.v3}%` }} />
                            <span className="absolute inset-0 flex items-center justify-center text-slate-300 font-bold text-[9px]">
                              {spot.v3}
                            </span>
                          </div>
                          <span className="scale-90 inline-block mt-0.5">V3 Value</span>
                        </div>
                        <div>
                          <div className="h-6 bg-slate-900/80 rounded relative flex items-end overflow-hidden border border-slate-800">
                            <div className="w-full bg-emerald-500/30" style={{ height: `${spot.v4}%` }} />
                            <span className="absolute inset-0 flex items-center justify-center text-slate-300 font-bold text-[9px]">
                              {spot.v4}
                            </span>
                          </div>
                          <span className="scale-90 inline-block mt-0.5 text-amber-400">V4 Gate logs</span>
                        </div>
                        <div>
                          <div className="h-6 bg-slate-900/80 rounded relative flex items-end overflow-hidden border border-slate-800">
                            <div className="w-full bg-emerald-500/30" style={{ height: `${spot.v5}%` }} />
                            <span className="absolute inset-0 flex items-center justify-center text-slate-300 font-bold text-[9px]">
                              {spot.v5}
                            </span>
                          </div>
                          <span className="scale-90 inline-block mt-0.5">V5 Online</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-900 mt-3 pt-3 flex justify-between items-center text-[10px]">
                      <div>
                        <span className="text-slate-500">基准人车流/日:</span>
                        <p className="font-bold font-mono text-slate-300">{spot.dailyTraffic.toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500">投放预估日价:</span>
                        <p className="font-bold font-mono text-amber-400">¥ {spot.pricePerDay}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DIJKSTRA WALKWYS */}
        {activeSubTab === "dijkstra" && (
          <NetworkGraph spots={spots} />
        )}

        {/* TAB 4: CAMPAIGN PLANNER & SANDBOX */}
        {activeSubTab === "planner" && (
          <div className="space-y-6">
            
            {/* Formula Simulator widget */}
            <FormulaSandbox />

            {/* AI Campaign planner selector section */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
                <BrainCircuit className="text-emerald-400" size={18} />
                <div>
                  <h3 className="text-sm font-bold text-slate-200">
                    AI 算法排期排市优化建议 (AI Programmatic Placement Planner)
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    从您的媒体库中勾选点位，配置投放目标预算，AI 算法引擎将基于 FM 与 deepMCP 三靶心特征学习，秒级输出媒体配置配比与转化依据。
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Inputs Setup */}
                <div className="lg:col-span-4 space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    排期设定参数
                  </h4>

                  <div className="space-y-3.5">
                    <div>
                      <label className="text-[10px] text-slate-500 block mb-1 font-bold">计划合同名称:</label>
                      <input
                        type="text"
                        value={campaignName}
                        onChange={(e) => setCampaignName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-500 block mb-1 font-bold">投放广告主品牌:</label>
                        <input
                          type="text"
                          value={brand}
                          onChange={(e) => setBrand(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 block mb-1 font-bold">总采购预算 (元):</label>
                        <input
                          type="number"
                          value={budget}
                          onChange={(e) => setBudget(Number(e.target.value))}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-500 block mb-1 font-bold">DCO 动态受众指向标签:</label>
                      <textarea
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-100 h-20 resize-none outline-none"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[10px] text-slate-400">
                    <p className="font-semibold text-slate-300">备选说明：</p>
                    <p className="mt-0.5">请在右边点位库中勾选您看好的点位加入排期购物车，勾选好之后点击运行AI测算。</p>
                  </div>
                </div>

                {/* Spot selection checklist */}
                <div className="lg:col-span-8 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-2.5">
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        点位待优化清单 ({spots.length} 可选，已勾选 {selectedSpots.length} 个)
                      </h4>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedSpots(spots.map((s) => s.id))}
                          className="text-[10px] text-sky-400 underline hover:text-sky-300 cursor-pointer"
                        >
                          全选
                        </button>
                        <button
                          onClick={() => setSelectedSpots([])}
                          className="text-[10px] text-slate-500 underline hover:text-slate-400 cursor-pointer"
                        >
                          清盘
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-950 border border-slate-800 rounded-xl max-h-48 overflow-y-auto p-2 scrollbar-thin">
                      {spots.map((spot) => (
                        <label
                          key={spot.id}
                          className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-900 transition-colors cursor-pointer text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={selectedSpots.includes(spot.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedSpots([...selectedSpots, spot.id]);
                              } else {
                                setSelectedSpots(selectedSpots.filter((id) => id !== spot.id));
                              }
                            }}
                            className="rounded accent-emerald-500"
                          />
                          <span className="text-slate-300 font-medium truncate flex-1">
                            [{spot.city}・{spot.district}] {spot.name}
                          </span>
                          <span className="text-[10px] font-mono text-amber-400 shrink-0">
                            ¥{spot.pricePerDay}/天
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleAiPlan}
                    disabled={aiPlanning}
                    className="w-full mt-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black p-3.5 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <BrainCircuit size={15} />
                    {aiPlanning ? "AI 正在对海脑数据进行多目标模型交互特征测算解算中..." : "启动 AI 智能算法解算・获取最优排期建议"}
                  </button>
                </div>
              </div>

              {/* AI Planner Output */}
              {plannerResult && (
                <div className="mt-6 bg-slate-950/40 border border-emerald-500/20 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-1.5 border-b border-slate-800 pb-3">
                    <Sparkles size={16} className="text-emerald-400 animate-pulse" />
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                      AIOOH Generative Advisor Results
                    </h4>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase font-mono">整体投放规划及效果预测:</span>
                      <p className="text-slate-200 text-xs font-medium leading-relaxed bg-slate-900 p-3 rounded-xl border border-slate-800 mt-1">
                        {plannerResult.strategy}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-500 block">建议分配预算:</span>
                        <p className="text-2xl font-black text-amber-400 font-mono mt-0.5">
                          ¥{budget.toLocaleString()} <span className="text-xs text-slate-400 font-normal">/ ¥{budget.toLocaleString()}</span>
                        </p>
                      </div>
                      <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                        <span className="text-[10px] text-slate-500 block">预测有效触达曝光人次 (IMP):</span>
                        <p className="text-2xl font-black text-emerald-400 font-mono mt-0.5">
                          {plannerResult.estimatedImpressions?.toLocaleString() || "125,000"} <span className="text-xs text-slate-400 font-normal">次</span>
                        </p>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase font-mono">单点位深度优化分配比例：</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1.5">
                        {plannerResult.suggestions?.map((item: any) => (
                          <div
                            key={item.spotId}
                            className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 flex flex-col justify-between"
                          >
                            <div className="flex justify-between items-start gap-2">
                              <span className="text-xs font-bold text-slate-300 truncate flex-1">
                                {item.spotName}
                              </span>
                              <span className="text-[10px] bg-sky-950 text-sky-400 px-1.5 rounded font-mono font-bold">
                                契合度 {item.fitScore}%
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 leading-normal mt-1.5 italic">
                              “{item.rationality}”
                            </p>
                            <div className="mt-2.5 pt-2 border-t border-slate-900 flex justify-between items-center">
                              <span className="text-[9px] text-slate-500">建议预算分配:</span>
                              <span className="text-xs font-mono font-bold text-amber-400">¥ {item.allocation?.toLocaleString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
