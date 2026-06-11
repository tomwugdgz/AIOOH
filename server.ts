import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { MediaSpot, AccessLog, Campaign } from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json());

// Set up paths
const DATA_DIR = path.join(process.cwd(), "data");
const MEDIA_DB_PATH = path.join(DATA_DIR, "media_library.json");
const LOG_DB_PATH = path.join(DATA_DIR, "access_logs.json");
const CAMPAIGN_DB_PATH = path.join(DATA_DIR, "campaigns.json");

// Ensure data folder exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Default media spots (pre-seeded library)
const defaultSpots: MediaSpot[] = [
  {
    id: "spot-sz-01",
    name: "深圳湾一号 - 智能车辆道闸 (A门)",
    city: "深圳",
    district: "南山区",
    type: "gate",
    lat: 22.518,
    lng: 113.948,
    v1: 96,
    v2: 98,
    v3: 99,
    v4: 88,
    v5: 92,
    dailyTraffic: 3200,
    pricePerDay: 450,
    status: "active",
    description: "深圳湾高端住宅与商业核心区，车主高消费特质极其突出，主要覆盖豪车业主与企业高管。"
  },
  {
    id: "spot-sz-02",
    name: "翡翠花园 - A栋2单元电梯厅灯箱",
    city: "深圳",
    district: "福田区",
    type: "door_lightbox",
    lat: 22.535,
    lng: 114.055,
    v1: 88,
    v2: 82,
    v3: 85,
    v4: 95,
    v5: 78,
    dailyTraffic: 950,
    pricePerDay: 130,
    status: "active",
    description: "成熟高端住宅小区，覆盖中高产家庭动线，通勤与居家双向必经之路，高频强制触达。"
  },
  {
    id: "spot-sz-03",
    name: "亲邻扫码开门App - 首屏大开屏悬浮广告",
    city: "深圳",
    district: "全区",
    type: "app_popup",
    lat: 22.540,
    lng: 114.060,
    v1: 80,
    v2: 85,
    v3: 75,
    v4: 99,
    v5: 98,
    dailyTraffic: 48000,
    pricePerDay: 1800,
    status: "active",
    description: "住户开门瞬间100%强制注意力，高点击率移动入口，配合实体门禁实现线上线下跨屏联动。"
  },
  {
    id: "spot-sz-04",
    name: "科兴科学园 - 地下车库入口广告道闸",
    city: "深圳",
    district: "南山区",
    type: "gate",
    lat: 22.547,
    lng: 113.943,
    v1: 90,
    v2: 92,
    v3: 80,
    v4: 75,
    v5: 95,
    dailyTraffic: 8000,
    pricePerDay: 600,
    status: "active",
    description: "中国科技园之首，聚集大量年轻高薪IT/互联网从业者，上下班早晚高峰强曝光。"
  },
  {
    id: "spot-sz-05",
    name: "香蜜湖豪庭 - 中央会客厅LED大屏",
    city: "深圳",
    district: "福田区",
    type: "square_led",
    lat: 22.543,
    lng: 114.032,
    v1: 94,
    v2: 95,
    v3: 97,
    v4: 45,
    v5: 88,
    dailyTraffic: 4500,
    pricePerDay: 880,
    status: "active",
    description: "城市中心高净值别墅与复式小区，广场散步和亲子活动必经核心，极具品牌质感展示效果。"
  },
  {
    id: "spot-gz-01",
    name: "珠江新城御景阁 - 大堂入口道闸",
    city: "广州",
    district: "天河区",
    type: "gate",
    lat: 23.118,
    lng: 113.325,
    v1: 93,
    v2: 95,
    v3: 94,
    v4: 86,
    v5: 90,
    dailyTraffic: 2100,
    pricePerDay: 380,
    status: "active",
    description: "广州CBD中轴线高级公寓，汇聚跨国高管与本地名仕学者，高频品牌曝光圣地。"
  },
  {
    id: "spot-gz-02",
    name: "天河庭院 - B栋一单元侧灯箱",
    city: "广州",
    district: "天河区",
    type: "door_lightbox",
    lat: 23.135,
    lng: 113.342,
    v1: 85,
    v2: 80,
    v3: 83,
    v4: 92,
    v5: 75,
    dailyTraffic: 880,
    pricePerDay: 110,
    status: "active",
    description: "白领公务员高密度居住社区，家庭消费决策者关键动线，直达住户门口。"
  }
];

const defaultCampaigns: Campaign[] = [
  {
    id: "camp-01",
    name: "小鹏汽车2026城市智驾华南精准发布会",
    brand: "小鹏汽车",
    budget: 150000,
    startDate: "2026-06-15",
    endDate: "2026-06-25",
    spots: ["spot-sz-01", "spot-sz-04", "spot-gz-01"],
    creativeText: "拥抱AI智驾新时代！小鹏最新款豪华轿跑，深圳科兴科学园、深圳湾专属预约试驾通道已开启！",
    status: "active"
  }
];

// Helper functions to read/write JSON files
function readJSONFile<T>(filePath: string, defaultData: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(content) as T;
    }
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
  }
  // If error or file doesn't exist, build with defaults
  fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2), "utf-8");
  return defaultData;
}

function writeJSONFile<T>(filePath: string, data: T): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error(`Error writing to ${filePath}:`, e);
  }
}

// Load databases
let mediaSpots: MediaSpot[] = readJSONFile(MEDIA_DB_PATH, defaultSpots);
let accessLogs: AccessLog[] = readJSONFile(LOG_DB_PATH, []);
let campaigns: Campaign[] = readJSONFile(CAMPAIGN_DB_PATH, defaultCampaigns);

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}

// ---------------- API ROUTES ----------------

// Get all spots
app.get("/api/media", (req, res) => {
  res.json(mediaSpots);
});

// Update spot status/details
app.put("/api/media/:id", (req, res) => {
  const { id } = req.params;
  const index = mediaSpots.findIndex((s) => s.id === id);
  if (index !== -1) {
    mediaSpots[index] = { ...mediaSpots[index], ...req.body };
    writeJSONFile(MEDIA_DB_PATH, mediaSpots);
    res.json({ success: true, spot: mediaSpots[index] });
  } else {
    res.status(404).json({ error: "Media element not found" });
  }
});

// Create/add spot manually (or for expansion)
app.post("/api/media", (req, res) => {
  const newSpot: MediaSpot = {
    id: `spot-usr-${Date.now()}`,
    ...req.body
  };
  mediaSpots.push(newSpot);
  writeJSONFile(MEDIA_DB_PATH, mediaSpots);
  res.json({ success: true, spot: newSpot });
});

// Reset db to seeds
app.post("/api/media/reset", (req, res) => {
  mediaSpots = [...defaultSpots];
  writeJSONFile(MEDIA_DB_PATH, mediaSpots);
  res.json({ success: true, spots: mediaSpots });
});

// Get all doors entry/access logs
app.get("/api/logs", (req, res) => {
  res.json(accessLogs);
});

// Trigger a door opening (Log generated by Mini-Program Simulator)
app.post("/api/logs", (req, res) => {
  const { spotId, residentId, method } = req.body;
  const spot = mediaSpots.find((s) => s.id === spotId);
  if (!spot) {
    return res.status(404).json({ error: "Unidentified media spot" });
  }

  // Create real-time telemetry V4 access action!
  const newLog: AccessLog = {
    id: `log-${Date.now()}`,
    spotId,
    spotName: spot.name,
    residentId: residentId || `resident-${Math.floor(Math.random() * 9000 + 1000)}`,
    timestamp: new Date().toISOString(),
    method: method || "qrcode"
  };

  accessLogs.unshift(newLog);
  // Keep logs at a reasonable limit
  if (accessLogs.length > 200) {
    accessLogs = accessLogs.slice(0, 200);
  }
  writeJSONFile(LOG_DB_PATH, accessLogs);

  // Every time a door is opened, the spot's V4 rating (V4 door activity index) goes up slightly!
  spot.v4 = Math.min(100, Math.floor(spot.v4 + 0.5));
  spot.dailyTraffic = Math.floor(spot.dailyTraffic + 1);
  writeJSONFile(MEDIA_DB_PATH, mediaSpots);

  res.json({ success: true, log: newLog, updatedSpot: spot });
});

// Get campaigns
app.get("/api/campaigns", (req, res) => {
  res.json(campaigns);
});

// Create campaigns
app.post("/api/campaigns", (req, res) => {
  const newCamp: Campaign = {
    id: `camp-${Date.now()}`,
    status: "draft",
    ...req.body
  };
  campaigns.push(newCamp);
  writeJSONFile(CAMPAIGN_DB_PATH, campaigns);
  res.json({ success: true, campaign: newCamp });
});

// Toggle campaign status
app.put("/api/campaigns/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const index = campaigns.findIndex((c) => c.id === id);
  if (index !== -1) {
    campaigns[index].status = status;
    writeJSONFile(CAMPAIGN_DB_PATH, campaigns);
    res.json({ success: true, campaign: campaigns[index] });
  } else {
    res.status(404).json({ error: "Campaign not found" });
  }
});

// Delete a media spot
app.delete("/api/media/:id", (req, res) => {
  const { id } = req.params;
  const initialLen = mediaSpots.length;
  mediaSpots = mediaSpots.filter((s) => s.id !== id);
  if (mediaSpots.length < initialLen) {
    writeJSONFile(MEDIA_DB_PATH, mediaSpots);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Spot not found" });
  }
});

// ---------------- AI CHANNELS (Using Gemini) ----------------

// AI-powered Media Library Smart Expansion
app.post("/api/ai/expand", async (req, res) => {
  const { city, district, count, type } = req.body;
  
  if (!ai) {
    // If no API key is provided, gracefully generate structured mockup objects with helpful system warning
    const mockedNewSpots: MediaSpot[] = [];
    const targetType = type || "gate";
    const selectedDistrict = district || "天河区";
    const selectedCity = city || "广州";
    const typeNames: Record<string, string> = {
      gate: "车闸道闸广告",
      door_lightbox: "一单元大堂智能灯箱",
      app_popup: "一键开门的手机全屏闪屏广告",
      square_led: "社区居民活动中心高亮LED大屏"
    };

    for (let i = 0; i < (count || 5); i++) {
      const mockId = `spot-ai-mock-${Date.now()}-${i}`;
      const name = `${selectedCity}${selectedDistrict}富裕精品公寓${i + 1}期 - ${typeNames[targetType]}`;
      mockedNewSpots.push({
        id: mockId,
        name,
        city: selectedCity,
        district: selectedDistrict,
        type: targetType as any,
        lat: selectedCity === "深圳" ? 22.518 + Math.random() * 0.08 : 23.118 + Math.random() * 0.08,
        lng: selectedCity === "深圳" ? 113.948 + Math.random() * 0.1 : 113.325 + Math.random() * 0.1,
        v1: Math.floor(Math.random() * 20 + 80),
        v2: Math.floor(Math.random() * 20 + 80),
        v3: Math.floor(Math.random() * 25 + 75),
        v4: Math.floor(Math.random() * 30 + 60),
        v5: Math.floor(Math.random() * 20 + 80),
        dailyTraffic: Math.floor(Math.random() * 2000 + 1000),
        pricePerDay: Math.floor(Math.random() * 200 + 150),
        status: "active",
        description: `【本地自举生成（无密钥演示版）】服务于 ${selectedCity}${selectedDistrict} 商务住区及高净值人群。`
      });
    }

    mediaSpots.push(...mockedNewSpots);
    writeJSONFile(MEDIA_DB_PATH, mediaSpots);
    return res.json({
      success: true,
      expandedSpots: mockedNewSpots,
      aiInfo: "Initialized with high-contrast simulated local dataset. Setup process.env.GEMINI_API_KEY for dynamic generative expansion!"
    });
  }

  try {
    const prompt = `你是一个专注于中国程序化数字户外媒体 (pDOOH) 的 AI 资源规划专家。
我们需要在以下地点，生成符合该地区真实社区画像的高端户外广告媒体点位：
城市: ${city}
区域: ${district}
所需扩充数量: ${count}
设备类型: ${type} (可能的值: gate(道闸), door_lightbox(单元门灯箱), app_popup(开门APP广告), square_led(社区LED))

请分析该城市该区域的区位特质（如南山区的科技、科技园白领；天河区的珠江新城金融高管、猎德新社区等）。
输出包含这 ${count} 个真实、富有沉浸感的媒体点位的 JSON 数组。
请确保以下几点：
1. 点位名称 (name) 必须非常真实合理（如“深圳南山区万科云城一期 - 出入口车行智能道闸”）。
2. 在 1 到 100 分之间，为它们评分 5V 数据指标 (v1-v5):
    - v1 人口属性 (Demographics)
    - v2 消费偏好 (Consumption)
    - v3 社区属性 (Community value/House price)
    - v4 门禁动作强度 (Access log traffic)
    - v5 线上行为匹配度 (Online track match)
3. 坐标 (lat, lng) 必须处于该城市行政区大致范围内，在深圳大致是 lat: [22.50, 22.58], lng: [113.90, 114.15]；广州大致是 lat: [23.10, 23.18], lng: [113.25, 113.45]。
4. dailyTraffic 是每天的真实感流量，pricePerDay 为 100 至 1000 元/天的合理日报价。
5. 包含 50 字左右的精细深度描述 (description)，简析该点位的行业优势。

必须严格返回 JSON 格式，不含 markdown 代码块。JSON 格式形如：
[
  {
    "name": "...",
    "city": "${city}",
    "district": "${district}",
    "type": "${type}",
    "lat": 22.518,
    "lng": 113.948,
    "v1": 90,
    "v2": 85,
    "v3": 80,
    "v4": 95,
    "v5": 88,
    "dailyTraffic": 1800,
    "pricePerDay": 220,
    "description": "..."
  }
]`;

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const aiText = result.text || "[]";
    const parsedSpots = JSON.parse(aiText);

    const generatedSpots = parsedSpots.map((item: any, i: number) => ({
      id: `spot-ai-gen-${Date.now()}-${i}`,
      name: item.name,
      city: item.city || city,
      district: item.district || district,
      type: item.type || type,
      lat: Number(item.lat),
      lng: Number(item.lng),
      v1: Number(item.v1) || 80,
      v2: Number(item.v2) || 80,
      v3: Number(item.v3) || 80,
      v4: Number(item.v4) || 80,
      v5: Number(item.v5) || 80,
      dailyTraffic: Number(item.dailyTraffic) || 1500,
      pricePerDay: Number(item.pricePerDay) || 180,
      status: "active",
      description: item.description || "由 AIOOH AI 规划引擎智能挖掘的高价值受众接触点。"
    }));

    mediaSpots.push(...generatedSpots);
    writeJSONFile(MEDIA_DB_PATH, mediaSpots);

    res.json({
      success: true,
      expandedSpots: generatedSpots,
      aiInfo: "Gemini AI pipeline successfully executed. 5V metrics generated based on real geographic intelligence."
    });
  } catch (err: any) {
    console.error("Gemini Error:", err);
    res.status(500).json({ error: "Gemini error during intelligence building", details: err.message });
  }
});

// AI Programmatic Placement Recommendation (排期排布智能规划)
app.post("/api/ai/planner", async (req, res) => {
  const { campaignName, brand, budget, targetAudience, selectedSpotIds } = req.body;

  // Gather spot details
  const spotsToAnalyze = mediaSpots.filter((s) => selectedSpotIds.includes(s.id));

  if (!ai) {
    // If no key, run offline analysis rules
    const suggestions = spotsToAnalyze.map((s) => {
      let fitScore = Math.floor((s.v1 + s.v2 + s.v3) / 3);
      if (targetAudience.includes("车") && s.type === "gate") fitScore = Math.min(100, fitScore + 15);
      if (targetAudience.includes("高收入") && s.v3 > 90) fitScore = Math.min(100, fitScore + 12);
      if (targetAudience.includes("极速") && s.type === "app_popup") fitScore = Math.min(100, fitScore + 15);

      const allocation = Math.min(budget, Math.floor(budget * (fitScore / 500)));

      return {
        spotId: s.id,
        spotName: s.name,
        fitScore,
        allocation,
        rationality: `匹配度 ${fitScore}%：该点位 5V 属性与您“${targetAudience}”的定位精准契合。建议在黄金高峰段采取轮播竞标策略。`
      };
    });

    return res.json({
      success: true,
      strategy: `【本地分析模型】建议分段投放。优先匹配高5V评分的核心车行闸机（道闸）和一键开门闪屏。小鹏/宝马类汽车品牌应强化 ${spotsToAnalyze.filter(s=>s.type==='gate').map(s=>s.name).join(", ") || '选定道闸'} 的曝光覆盖。`,
      suggestions,
      estimatedImpressions: Math.floor(budget / 0.15)
    });
  }

  try {
    const prompt = `你是一个顶尖的 pDOOH (程序化数字户外广告) 智能媒体投放顾问。
我们正在为广告主进行程序化选点与排期排布。以下是投放计划基本情况：
计划名称: ${campaignName}
品牌: ${brand}
总预算: ${budget} 元
受众目标描述: "${targetAudience}"

待优化的备选媒体点位详细数据：
${JSON.stringify(
  spotsToAnalyze.map((s) => ({
    id: s.id,
    name: s.name,
    type: s.type,
    v1: s.v1,
    v2: s.v2,
    v3: s.v3,
    v4: s.v4,
    v5: s.v5,
    dailyTraffic: s.dailyTraffic,
    pricePerDay: s.pricePerDay
  })),
  null,
  2
)}

请提供一份极具说服力的专业 [程序化投放精细布局建议]，涵盖以下三个部分，并以 JSON 格式输出：
1. "strategy" (string): 整体投放战略描述，阐述为何选择这些种类的媒体（道闸、灯箱或开门APP），以及如何利用亲邻科技独特的 V4 门禁数据实现闭环效果验证（OTC到店匹配），字数约 150 字。
2. "suggestions" (Array): 为每个备选点位提供：
   - "spotId" (string)
   - "spotName" (string)
   - "fitScore" (number, 1-100间的契合评分)
   - "allocation" (number, 建议分配给该点位的预算金额)
   - "rationality" (string, 一两句极具销售质感的解释，阐明为何该点位契合本次受众，比如它的 5V 表现、受众高频出入特征等)
3. "estimatedImpressions" (number): 基于该投放策略在整个投放周期估计能收获到的总有效曝光次数 (IMP)。

必须保证返回纯 JSON 格式数据：
{
  "strategy": "...",
  "suggestions": [
     { "spotId": "...", "spotName": "...", "fitScore": 90, "allocation": 5000, "rationality": "..." }
  ],
  "estimatedImpressions": 250000
}`;

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = result.text || "{}";
    const data = JSON.parse(text);

    res.json({
      success: true,
      strategy: data.strategy,
      suggestions: data.suggestions,
      estimatedImpressions: data.estimatedImpressions
    });
  } catch (err: any) {
    console.error("Gemini Planner error:", err);
    res.status(500).json({ error: "Gemini planning failed", details: err.message });
  }
});

// ---------------- PLATFORM RUNTIME AND SPA SERVING ----------------

// Vite server linkage or Static hosting depending on NODE_ENV
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AIOOH Engine] Full-stack system online on Port ${PORT}`);
  });
}

startServer();
