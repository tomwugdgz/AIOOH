import React, { useState } from "react";
import { Calculator, HelpCircle, Variable, TrendingUp, Info } from "lucide-react";
import { motion } from "motion/react";

export default function FormulaSandbox() {
  const [tExposure, setTExposure] = useState<number>(45); // in seconds
  const [tAd, setTAd] = useState<number>(15); // in seconds
  const [traffic, setTraffic] = useState<number>(1000); // people
  const [sot, setSot] = useState<number>(0.25); // Share of Time, e.g. 1/4
  const [adSlots, setAdSlots] = useState<number>(15); // number of ad positions

  // Math equations:
  // OTC_flow = (max(T_exposure - 2.0, 0) + T_ad) / T_ad
  const otcFlowValue = (Math.max(tExposure - 2.0, 0) + tAd) / tAd;
  
  // IMP_flow = min(OTC_flow * SOT, 1) * Traffic
  const impFlowValue = Math.min(otcFlowValue * sot, 1) * traffic;

  // OTC_dwell = T_exposure / 300 (Formula 4: T_exposure / 300)
  const otcDwellValue = tExposure / 300;
  
  // IMP_dwell = OTC_dwell * Traffic
  const impDwellValue = otcDwellValue * traffic;

  // Total IMP = IMP_flow + IMP_dwell
  const totalImp = impFlowValue + impDwellValue;

  // Impression multiplier = Traffic * IMP_flow / ad_slots (Formula 6)
  const impressionMultiplier = (traffic * (impFlowValue / traffic)) / adSlots; // we scale by flow probability

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {/* Module Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl font-black text-slate-100 flex items-center gap-2">
            <Calculator className="text-amber-400" /> pDOOH 量化曝光与乘数计算沙盒
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            参考中国通信标准化协会团体标准 <strong>T/CCSA 738-2025</strong>，实时推演流动与驻留受众的曝光效能
          </p>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-xl px-3 py-1.5 text-xs flex items-center gap-1.5 self-start">
          <Info size={14} /> 核心推演系数: 重合展示均值 3.67
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders Input Side */}
        <div className="lg:col-span-5 space-y-5">
          <h3 className="text-sm font-bold text-slate-300 flex items-center gap-1">
            <Variable size={16} /> 仿真模型变量调控 (Parameters)
          </h3>

          <div className="space-y-4">
            {/* T_exposure */}
            <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                  受众停留/观看时长 (T_exposure)
                </span>
                <span className="text-xs text-amber-400 font-mono font-bold">{tExposure} 秒</span>
              </div>
              <input
                type="range"
                min="1"
                max="600"
                value={tExposure}
                onChange={(e) => setTExposure(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>1s (极速经过)</span>
                <span>300s (门禁驻留5m)</span>
                <span>600s (LED停留度)</span>
              </div>
            </div>

            {/* T_ad */}
            <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-300">
                  单片播放时长 (T_ad) - 轮播片
                </span>
                <span className="text-xs text-amber-400 font-mono font-bold">{tAd} 秒</span>
              </div>
              <input
                type="range"
                min="5"
                max="60"
                value={tAd}
                onChange={(e) => setTAd(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>5s (高频闪屏)</span>
                <span>15s (规范灯箱)</span>
                <span>60s (大型视频)</span>
              </div>
            </div>

            {/* Traffic */}
            <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-300">
                  场域经过客流量 (Traffic)
                </span>
                <span className="text-xs text-amber-400 font-mono font-bold">
                  {traffic.toLocaleString()} 人次
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="10000"
                step="50"
                value={traffic}
                onChange={(e) => setTraffic(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>10</span>
                <span>5,000</span>
                <span>10,000 (枢纽客群)</span>
              </div>
            </div>

            {/* SOT */}
            <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-300">
                  广告时间轮播占比 (SOT)
                </span>
                <span className="text-xs text-amber-400 font-mono font-bold">
                  {(sot * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.05"
                max="1.0"
                step="0.05"
                value={sot}
                onChange={(e) => setSot(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>5% (1/20)</span>
                <span>25% (规范1/4)</span>
                <span>100% (独占独播)</span>
              </div>
            </div>

            {/* Ad Slots */}
            <div className="bg-slate-950/45 p-3 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-semibold text-slate-300">
                  一个循环的总广告数 (Ad Slots)
                </span>
                <span className="text-xs text-amber-400 font-mono font-bold">{adSlots} 支</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                value={adSlots}
                onChange={(e) => setAdSlots(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>1 (独播)</span>
                <span>15 (国标典型)</span>
                <span>30 (密集插档)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quantified Result Side */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <h3 className="text-sm font-bold text-slate-300 flex items-center gap-1">
            <TrendingUp size={16} className="text-emerald-400" /> 量化推演结果 (Quantification Dashboard)
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-slate-950 p-4 border border-slate-800/80 rounded-xl">
              <p className="text-[10px] text-slate-400">流动曝光概率 (OTC_flow)</p>
              <h4 className="text-base font-black text-amber-400 font-mono mt-0.5">
                {otcFlowValue.toFixed(4)}
              </h4>
              <p className="text-[9px] text-slate-500 mt-1">T_exposure &gt; 2s 衰减模型</p>
            </div>

            <div className="bg-slate-950 p-4 border border-slate-800/80 rounded-xl">
              <p className="text-[10px] text-slate-400">驻留增频系数 (OTC_dwell)</p>
              <h4 className="text-base font-black text-purple-400 font-mono mt-0.5">
                {otcDwellValue.toFixed(4)}
              </h4>
              <p className="text-[9px] text-slate-500 mt-1">5分钟 (300s) 阶梯增长</p>
            </div>

            <div className="bg-slate-950 p-4 border border-slate-800/80 rounded-xl">
              <p className="text-[10px] text-slate-400">流动人次曝光 (IMP_flow)</p>
              <h4 className="text-base font-black text-sky-400 font-mono mt-0.5">
                {Math.round(impFlowValue).toLocaleString()}
              </h4>
              <p className="text-[9px] text-slate-500 mt-1">上限受限(Min &le; 1)</p>
            </div>

            <div className="bg-slate-950 p-4 border border-slate-800/80 rounded-xl">
              <p className="text-[10px] text-slate-400">驻留人次曝光 (IMP_dwell)</p>
              <h4 className="text-base font-black text-indigo-400 font-mono mt-0.5">
                {Math.round(impDwellValue).toLocaleString()}
              </h4>
              <p className="text-[9px] text-slate-500 mt-1">超时多次驻留收益</p>
            </div>
          </div>

          {/* Formula Deduction Box */}
          <div className="bg-slate-950 p-4 border border-slate-800 rounded-xl space-y-3 font-mono text-xs text-slate-300">
            <h4 className="text-xs font-bold text-slate-400 border-b border-slate-800 pb-1.5 uppercase tracking-wide">
              推导推演公式逻辑 (Equation Execution)
            </h4>

            {/* Formula 1 */}
            <div>
              <p className="text-slate-500 font-sans text-[10px] mb-0.5">1. 流动曝光概率 $OTC_{"{"}flow{"}"}$ 计算 (公式2):</p>
              <p className="text-slate-200">
                OTC_flow = (max({tExposure} - 2.0, 0) + {tAd}) / {tAd} ={" "}
                <span className="text-amber-400 font-bold">{otcFlowValue.toFixed(2)}</span>
              </p>
            </div>

            {/* Formula 2 */}
            <div>
              <p className="text-slate-500 font-sans text-[10px] mb-0.5">2. 流动曝光总量 $IMP_{"{"}flow{"}"}$ 计算 (公式1):</p>
              <p className="text-slate-200 text-[11px]">
                IMP_flow = min({otcFlowValue.toFixed(3)} × {sot}, 1) × {traffic} ={" "}
                <span className="text-sky-400 font-bold">{Math.round(impFlowValue)} IMP</span>
              </p>
            </div>

            {/* Formula 3 */}
            <div>
              <p className="text-slate-500 font-sans text-[10px] mb-0.5">3. 驻留曝光增量 $IMP_{"{"}dwell{"}"}$ 计算 (公式3 & 4):</p>
              <p className="text-slate-200">
                OTC_dwell = {tExposure} / 300 = {otcDwellValue.toFixed(3)}
                <br />
                IMP_dwell = {otcDwellValue.toFixed(3)} × {traffic} ={" "}
                <span className="text-indigo-400 font-bold">{Math.round(impDwellValue)} IMP</span>
              </p>
            </div>

            {/* Formula 4 */}
            <div className="border-t border-slate-800/80 pt-2 flex justify-between items-center text-xs">
              <div>
                <span className="text-slate-500 font-sans text-[10px]">4. 总曝光量 (公式5):</span>
                <p className="text-emerald-400 font-bold text-sm">
                  IMP = {Math.round(impFlowValue)} + {Math.round(impDwellValue)} = {Math.round(totalImp).toLocaleString()} 次
                </p>
              </div>
              <div className="text-right">
                <span className="text-slate-500 font-sans text-[10px]">曝光乘数 (公式6):</span>
                <p className="text-red-400 font-bold text-sm">
                  Multiplier = {impressionMultiplier.toFixed(4)}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/60 text-[11px] text-slate-400 font-sans flex items-start gap-2">
            <HelpCircle size={14} className="text-sky-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-200">有限展示数说明(国标第7.4章):</p>
              <p className="text-slate-400 text-[10px]">
                在受众曝光时间内，由于广告机依次轮播，乘客处于有效曝光范围内由于走动，平均有效展示数具有上限。通过全轮播可能排列模型推导，乘客经过黄金区域的<strong>平均有效展示数最高为 3.67 件</strong>，超过该数量则触发感知饱和。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
