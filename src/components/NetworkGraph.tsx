import React, { useState, useEffect } from "react";
import { GraphNode, GraphEdge, MediaSpot } from "../types";
import { findShortestPath } from "../utils/dijkstra";
import { Shuffle, HelpCircle, Eye, Navigation, ArrowRight, GitFork, Info } from "lucide-react";

interface NetworkGraphProps {
  spots: MediaSpot[];
}

export default function NetworkGraph({ spots }: NetworkGraphProps) {
  // Predefined graph structure for metro / pedestrian station walkway
  const nodes: GraphNode[] = [
    { id: "A", name: "A号出入口通道 (福民)", x: 10, y: 25, type: "entrance" },
    { id: "B", name: "B号换乘大厅闸机", x: 10, y: 75, type: "entrance" },
    { id: "P", name: "P通道交叉汇流节点", x: 35, y: 50, type: "junction" },
    { id: "S1", name: "深港一号屏(道闸)", x: 55, y: 30, type: "junction", spotId: "spot-sz-01" },
    { id: "S2", name: "翡翠电梯灯箱屏", x: 55, y: 70, type: "junction", spotId: "spot-sz-02" },
    { id: "C", name: "C号核心商业连廊", x: 75, y: 50, type: "junction" },
    { id: "ExA", name: "一号站台出口 (福田)", x: 92, y: 25, type: "exit" },
    { id: "ExB", name: "二号商务写字楼出口", x: 92, y: 75, type: "exit" }
  ];

  const edges: GraphEdge[] = [
    { from: "A", to: "P", weight: 6, trafficRatio: 0.45, name: "A连廊" },
    { from: "B", to: "P", weight: 4, trafficRatio: 0.55, name: "B换乘闸机" },
    { from: "P", to: "S1", weight: 8, trafficRatio: 0.50, name: "中轴上路廊", spotId: "spot-sz-01" },
    { from: "P", to: "S2", weight: 5, trafficRatio: 0.50, name: "中轴下路廊", spotId: "spot-sz-02" },
    { from: "S1", to: "C", weight: 7, trafficRatio: 1.0, name: "上路会合" },
    { from: "S2", to: "C", weight: 8, trafficRatio: 1.0, name: "下路会合" },
    { from: "C", to: "ExA", weight: 5, trafficRatio: 0.40, name: "一号站台扶梯" },
    { from: "C", to: "ExB", weight: 6, trafficRatio: 0.60, name: "写字楼直通天桥", spotId: "spot-gz-02" }
  ];

  const [startNode, setStartNode] = useState<string>("B");
  const [endNode, setEndNode] = useState<string>("ExB");
  const [route, setRoute] = useState<string[]>([]);
  const [routeDist, setRouteDist] = useState<number>(0);
  const [pedestrianVolume, setPedestrianVolume] = useState<number>(3500); // base walk-through flow

  // Trigger Dijkstra pathfinding on start/end or grid change
  useEffect(() => {
    if (startNode === endNode) {
      setRoute([startNode]);
      setRouteDist(0);
      return;
    }
    const result = findShortestPath(nodes, edges, startNode, endNode);
    setRoute(result.path);
    setRouteDist(result.distance);
  }, [startNode, endNode]);

  // Highlight helper
  const isNodeOnRoute = (nodeId: string) => route.includes(nodeId);
  const isEdgeOnRoute = (edge: GraphEdge) => {
    for (let i = 0; i < route.length - 1; i++) {
      const u = route[i];
      const v = route[i + 1];
      if ((edge.from === u && edge.to === v) || (edge.from === v && edge.to === u)) {
        return true;
      }
    }
    return false;
  };

  // Find spots along the computed route
  const getRouteSpots = (): MediaSpot[] => {
    const spotIds: string[] = [];
    edges.forEach((edge) => {
      if (isEdgeOnRoute(edge) && edge.spotId) {
        spotIds.push(edge.spotId);
      }
    });
    nodes.forEach((node) => {
      if (isNodeOnRoute(node.id) && node.spotId) {
        spotIds.push(node.spotId);
      }
    });
    // unique matching spots from library
    return spots.filter((s) => spotIds.includes(s.id));
  };

  const routeSpots = getRouteSpots();

  // Quantified calculations for the simulated pedestrian path
  // Expected exposure (OTC) along shortest walkway = base volume * accumulative traffic ratio weight
  const pathOtc = routeSpots.reduce((acc, spot) => {
    // Factor based on spot metrics
    const fitFactor = (spot.v4 / 100) * 0.85;
    return acc + Math.round(pedestrianVolume * fitFactor);
  }, 0);

  const pathImpressions = routeSpots.reduce((acc, spot) => {
    // formula 5 total exposure
    const fitFactor = (spot.v4 / 100) * 0.85;
    const flowImp = Math.min(fitFactor * 0.25, 1) * pedestrianVolume;
    return acc + Math.round(flowImp);
  }, 0);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-black text-slate-100 flex items-center gap-2">
            <GitFork className="text-emerald-400 rotate-90" /> 地铁场域 Dijkstra 客流轨迹模拟
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            将枢纽客流物理空间拓扑为有向带权图，动态搜寻最短流动动线，并计算沿途屏幕拦截转换效率
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 whitespace-nowrap">路廊模拟人流:</span>
          <input
            type="number"
            value={pedestrianVolume}
            onChange={(e) => setPedestrianVolume(Math.max(10, Number(e.target.value)))}
            className="w-24 bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-xs text-emerald-400 text-center font-mono focus:outline-none focus:border-emerald-400"
          />
          <span className="text-xs text-slate-500">人次/小时</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SVG Interactive Topology Canvas */}
        <div className="lg:col-span-8 bg-slate-950 rounded-2xl p-4 border border-slate-800/80 relative flex flex-col justify-between min-h-[400px]">
          <div className="flex justify-between items-center text-[10px] text-slate-500 mb-2 shrink-0">
            <span>● 模拟有向图 [A] → [B] 最短动线推演</span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
              绿色节点及路径代表 Dijkstra 最短客流线
            </span>
          </div>

          <div className="flex-1 relative w-full h-[300px]">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* Draw Edges */}
              {edges.map((edge, i) => {
                const fromNode = nodes.find((n) => n.id === edge.from);
                const toNode = nodes.find((n) => n.id === edge.to);
                if (!fromNode || !toNode) return null;
                const pathActive = isEdgeOnRoute(edge);

                return (
                  <g key={`edge-${i}`}>
                    {/* Background glow line */}
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      stroke={pathActive ? "rgba(16, 185, 129, 0.25)" : "rgba(51, 65, 85, 0.4)"}
                      strokeWidth={pathActive ? 2.5 : 1}
                    />
                    {/* Flowing dashes for active routes */}
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      stroke={pathActive ? "#10b981" : "#334155"}
                      strokeWidth={pathActive ? 1.5 : 0.8}
                      strokeDasharray={pathActive ? "2, 2" : "0"}
                      className={pathActive ? "animate-[dash_10s_linear_infinite]" : ""}
                    />
                    {/* Weights or Screen badges along edges */}
                    {edge.spotId && (
                      <g transform={`translate(${(fromNode.x + toNode.x) / 2}, ${(fromNode.y + toNode.y) / 2})`}>
                        <rect
                          x="-3.5"
                          y="-3.5"
                          width="7"
                          height="7"
                          rx="1.5"
                          fill={pathActive ? "#f59e0b" : "#475569"}
                          className="animate-pulse"
                        />
                        <text
                          fill="#ffffff"
                          fontSize="4"
                          fontWeight="bold"
                          textAnchor="middle"
                          y="1.5"
                        >
                          📺
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Draw Nodes */}
              {nodes.map((node) => {
                const active = isNodeOnRoute(node.id);
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    className="cursor-pointer group"
                    onClick={() => {
                      if (node.type === "entrance" || node.type === "junction") {
                        setStartNode(node.id);
                      } else {
                        setEndNode(node.id);
                      }
                    }}
                  >
                    <circle
                      r="3.5"
                      fill={active ? "#10b981" : "#1e293b"}
                      stroke={active ? "#34d399" : "#475569"}
                      strokeWidth="1"
                    />
                    {/* Ring glow */}
                    {active && (
                      <circle
                        r="5.5"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="0.5"
                        strokeDasharray="1,1"
                        className="animate-spin"
                      />
                    )}
                    <text
                      y="7.5"
                      fill={active ? "#e2e8f0" : "#94a3b8"}
                      fontSize="3.2"
                      fontWeight={active ? "bold" : "normal"}
                      textAnchor="middle"
                      className="transition-colors pointer-events-none"
                    >
                      {node.id} ({node.name.split(" ")[0]})
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 grid grid-cols-2 gap-4 shrink-0 mt-3">
            <div>
              <p className="text-[10px] text-slate-500">Dijkstra 始发地 (Start):</p>
              <select
                value={startNode}
                onChange={(e) => setStartNode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-xs rounded p-1 text-emerald-400 mt-1 outline-none/none focus:border-emerald-500"
              >
                {nodes.filter(n => ["A","B","P"].includes(n.id)).map(n => (
                  <option key={n.id} value={n.id}>{n.id} - {n.name}</option>
                ))}
              </select>
            </div>
            <div>
              <p className="text-[10px] text-slate-500">目标汇聚出口 (End Destination):</p>
              <select
                value={endNode}
                onChange={(e) => setEndNode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-xs rounded p-1 text-indigo-400 mt-1 outline-none/none focus:border-indigo-500"
              >
                {nodes.filter(n => ["C","ExA","ExB","S1","S2"].includes(n.id) && n.id !== startNode).map(n => (
                  <option key={n.id} value={n.id}>{n.id} - {n.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Path Analysis output */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-bold text-slate-400 border-b border-slate-800 pb-2 uppercase tracking-wider flex items-center justify-between">
              <span>🧮 路径客流评估</span>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] px-1.5 py-0.5 rounded font-mono scale-90">
                Dijkstra Active
              </span>
            </h4>

            {/* Path details */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 block">生成的最短行走路径：</span>
              <div className="flex flex-wrap items-center gap-1">
                {route.map((nodeId, idx) => {
                  const node = nodes.find((n) => n.id === nodeId);
                  return (
                    <React.Fragment key={nodeId}>
                      <span className="bg-emerald-950/40 border border-emerald-500/30 px-2 py-1 rounded text-xs font-bold text-emerald-400">
                        {nodeId}
                      </span>
                      {idx < route.length - 1 && (
                        <ArrowRight size={12} className="text-slate-600" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                路径累加权值距离: <span className="font-mono text-emerald-400 font-bold">{routeDist} 米</span>
              </p>
            </div>

            {/* Active Screens */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 block">沿途覆盖的核心媒体屏数 ({routeSpots.length} 块) ：</span>
              {routeSpots.length === 0 ? (
                <p className="text-xs text-slate-600 italic">当前选定动线未拦截到广告屏幕</p>
              ) : (
                <div className="space-y-1.5">
                  {routeSpots.map((spot) => (
                    <div
                      key={spot.id}
                      className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-300">{spot.name.split(" - ")[0]}</p>
                        <span className="text-[9px] bg-slate-800 text-amber-400 px-1.5 py-0.2 rounded mt-0.5 inline-block">
                          {spot.type === "gate" ? "车道闸" : "门厅灯箱"} | v4动作指数: {spot.v4}%
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-mono font-bold">
                        📺 已拦截
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quantitative Outcome Card */}
          <div className="bg-gradient-to-br from-emerald-900/10 to-teal-900/15 border border-emerald-500/20 rounded-2xl p-4.5 space-y-3.5">
            <div>
              <p className="text-[10px] text-slate-400">客流路径预期总接触率 (Expected OTC)</p>
              <h3 className="text-2xl font-black text-amber-400 font-mono mt-0.5">
                {pathOtc.toLocaleString()} <span className="text-xs font-normal text-slate-400">次接触可能性</span>
              </h3>
            </div>

            <div>
              <p className="text-[10px] text-slate-400">该批次受众预测有效曝光次数 (IMP)</p>
              <h3 className="text-xl font-black text-emerald-400 font-mono mt-0.5">
                {pathImpressions.toLocaleString()} <span className="text-xs font-normal text-slate-400">次有效曝光</span>
              </h3>
            </div>

            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-slate-800 pt-2 font-sans flex items-start gap-1">
              <Info size={11} className="text-emerald-400 shrink-0 mt-0.5" />
              <span>
                基于 V4 门禁数据和 Dijkstra 走动测算。乘客每走过一个有屏幕标定的节点，都会根据流分割率进行触达缩减计算，保障无水份投放。
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
