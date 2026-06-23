import React, { useState, useMemo } from 'react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip, Legend, LineChart, Line,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area, Cell, LabelList
} from 'recharts';
import styles from './Performance.module.css';
import { motion, AnimatePresence } from "motion/react";
import MagicCard from '../components/MagicCard';

// ── 雷达图数据（静态，提到模块顶层）──
// 雷达图：多业务线对比
const radarData = [
  { metric: '准确率', 信贷业务线: 85, 金融AI: 92, 客服中心: 78, 风控业务线: 95, 对内支持: 80 },
  { metric: '响应速度', 信贷业务线: 70, 金融AI: 88, 客服中心: 92, 风控业务线: 65, 对内支持: 85 },
  { metric: '合规性', 信贷业务线: 98, 金融AI: 95, 客服中心: 85, 风控业务线: 99, 对内支持: 90 },
  { metric: '用户满意度', 信贷业务线: 82, 金融AI: 90, 客服中心: 95, 风控业务线: 80, 对内支持: 88 },
  { metric: '推理成本', 信贷业务线: 60, 金融AI: 40, 客服中心: 75, 风控业务线: 50, 对内支持: 70 },
];

// 趋势图：业绩波动（折线图）
const trendData = [
  { time: '09:00', score: 92 }, { time: '10:00', score: 88 }, { time: '11:00', score: 95 },
  { time: '12:00', score: 91 }, { time: '13:00', score: 89 }, { time: '14:00', score: 94 },
  { time: '15:00', score: 97 }, { time: '16:00', score: 93 },
];

// 消耗统计：Token 消耗（柱状图）
const costData = [
  { name: 'GPT-4', tokens: 4500, cost: 45 },
  { name: 'Claude 3', tokens: 3200, cost: 32 },
  { name: 'Llama 3', tokens: 5800, cost: 12 },
  { name: 'DeepSeek', tokens: 8900, cost: 8 },
];

// ── 年度效能排行榜数据 ──
const rankingData = [
  { rank: 1, name: '金融智策AI', bizLine: '金融AI', score: 98.2, trend: '+3.1%' },
  { rank: 2, name: '信贷助手 Pro', bizLine: '信贷业务线', score: 95.8, trend: '+1.8%' },
  { rank: 3, name: '智能客服 Beta', bizLine: '客服中心', score: 94.1, trend: '+5.2%' },
  { rank: 4, name: '风控雷达 AI', bizLine: '风控业务线', score: 91.5, trend: '+0.9%' },
  { rank: 5, name: 'HR 助理智能体', bizLine: '对内支持', score: 89.3, trend: '+2.4%' },
];

// ── Agent 档案详情数据 ──
const agentsData = [
  {
    agent_name: '金融智策AI',
    performance: {
      label: '方案生成量',
      current: 1248,
      target: 1500,
      desc: '已生成投资建议书'
    },
    answer_cnt: 12480,
    useful_rate: '96.3%',
    status: '在岗运行',
    bizLine: '金融AI',
  },
  {
    agent_name: '信贷助手 Pro',
    performance: {
      label: '报告审核量',
      current: 4821,
      target: 5000,
      desc: '已完成信贷报告审核'
    },
    answer_cnt: 9832,
    useful_rate: '93.7%',
    status: '在岗运行',
    bizLine: '信贷业务线',
  },
  {
    agent_name: '智能客服 Beta',
    performance: {
      label: '咨询处理量',
      current: 17200,
      target: 20000,
      desc: '已闭环客户诉求'
    },
    answer_cnt: 18650,
    useful_rate: '91.2%',
    status: '满负荷',
    bizLine: '客服中心',
  },
  {
    agent_name: '风控雷达 AI',
    performance: {
      label: '风险识别量',
      current: 3245,
      target: 3500,
      desc: '已触发风险预警'
    },
    answer_cnt: 7240,
    useful_rate: '94.8%',
    status: '在岗运行',
    bizLine: '风控业务线',
  },
  {
    agent_name: 'HR 助理智能体',
    performance: {
      label: '文档处理量',
      current: 2870,
      target: 3000,
      desc: '已处理员工档案归档'
    },
    answer_cnt: 4180,
    useful_rate: '88.5%',
    status: '在岗运行',
    bizLine: '对内支持',
  },
  {
    agent_name: '合规审查机器人',
    performance: {
      label: '合规审查量',
      current: 4210,
      target: 4500,
      desc: '已通过合规审查'
    },
    answer_cnt: 3620,
    useful_rate: '90.1%',
    status: '在岗运行',
    bizLine: '风控业务线',
  },
  {
    agent_name: '贷后管理 AI',
    performance: {
      label: '催收处理量',
      current: 5732,
      target: 6000,
      desc: '已启动逾期催收任务'
    },
    answer_cnt: 5490,
    useful_rate: '87.6%',
    status: '在岗运行',
    bizLine: '信贷业务线',
  },
  {
    agent_name: '财务分析师 AI',
    performance: {
      label: '报表分析量',
      current: 3150,
      target: 3500,
      desc: '已生成财务分析报告'
    },
    answer_cnt: 2870,
    useful_rate: '92.4%',
    status: '在岗运行',
    bizLine: '金融AI',
  },
  {
    agent_name: '运营助手智能体',
    performance: {
      label: '数据分析量',
      current: 4020,
      target: 4500,
      desc: '已生成运营数据报告'
    },
    answer_cnt: 3150,
    useful_rate: '85.9%',
    status: '离线维护',
    bizLine: '对内支持',
  },
];

// ── 业务线颜色映射 ──
const bizLineColors = {
  '金融AI': { bg: 'rgba(168, 85, 247, 0.18)', text: '#b37feb' },
  '信贷业务线': { bg: 'rgba(59, 130, 246, 0.18)', text: '#60a5fa' },
  '客服中心': { bg: 'rgba(16, 185, 129, 0.18)', text: '#34d399' },
  '风控业务线': { bg: 'rgba(0, 212, 212, 0.18)', text: '#36cfc9' },
  '对内支持': { bg: 'rgba(249, 115, 22, 0.18)', text: '#fb923c' },
};

// ── 头像色盘 ──
const rainbowColors = [
  { bg: 'rgba(168, 85, 247, 0.2)', text: '#b37feb' },
  { bg: 'rgba(59, 130, 246, 0.2)', text: '#60a5fa' },
  { bg: 'rgba(0, 255, 0, 0.2)', text: '#73d13d' },
  { bg: 'rgba(0, 255, 255, 0.2)', text: '#36cfc9' },
];

// ── 工具函数 ──
const getRainbowStyle = (index) => {
  const c = rainbowColors[index % rainbowColors.length];
  return { backgroundColor: c.bg, color: c.text };
};

const rankColor = (rank) => {
  if (rank === 1) return { color: '#fbbf24', border: 'rgba(251,191,36,0.35)' };
  if (rank === 2) return { color: '#e2e8f0', border: 'rgba(226,232,240,0.35)' };
  if (rank === 3) return { color: '#cd7f32', border: 'rgba(205,127,50,0.35)' };
  return { color: '#4b5563', border: 'rgba(255,255,255,0.05)' };
};

// ── 图表子组件 ──
// 1. 雷达图组件 (根据你提供的视觉风格进行了统一)
const RadarChartContent = ({ data }) => (
  <ResponsiveContainer width="100%" height="100%">
    <RadarChart data={data} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
      <defs>
        <linearGradient id="colorCredit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6} />
          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
        </linearGradient>
      </defs>
      <PolarGrid stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" />
      <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 11, fontWeight: 500 }} />
      <PolarRadiusAxis angle={30} domain={[0, 100]} axisLine={false} tick={false} />

      <Radar name="信贷业务线" dataKey="信贷业务线" stroke="#3b82f6" fill="url(#colorCredit)" fillOpacity={0.6} strokeWidth={2} dot={{ r: 2, fill: '#3b82f6' }} />
      <Radar name="金融AI" dataKey="金融AI" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} strokeWidth={2} />
      <Radar name="客服中心" dataKey="客服中心" stroke="#10b981" fill="#10b981" fillOpacity={0.2} strokeWidth={2} />

      <Tooltip
        contentStyle={{ background: 'rgba(26, 26, 26, 0.9)', border: '1px solid #444', borderRadius: '12px', backdropFilter: 'blur(4px)' }}
        itemStyle={{ fontSize: '12px' }}
      />
      <Legend iconType="diamond" wrapperStyle={{ paddingTop: '20px', fontSize: '12px', color: '#9ca3af' }} />
    </RadarChart>
  </ResponsiveContainer>
);

// 2. 趋势图组件 (补全折线图)
const TrendChartContent = ({ data }) => (
  <ResponsiveContainer width="100%" height={240}>
    <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
      <defs>
        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
          <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="0" stroke="rgba(255,255,255,0.03)" vertical={false} />
      <XAxis dataKey="time" tick={{ fill: '#4b5563', fontSize: 11 }} axisLine={false} tickLine={false} />
      <YAxis domain={['auto', 'auto']} hide />
      <Tooltip
        cursor={{ stroke: '#374151', strokeWidth: 1 }}
        contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
      />
      <Area type="monotone" dataKey="score" stroke="#60a5fa" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }} />
    </AreaChart>
  </ResponsiveContainer>
);

// 3. Token 消耗组件 (补全柱状图)
const CostChartContent = ({ data }) => (
  <ResponsiveContainer width="100%" height={240}>
    <BarChart data={data} layout="vertical" margin={{ top: 5, right: 50, left: 40, bottom: 5 }}>
      <XAxis type="number" hide />
      <YAxis dataKey="name" type="category" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} width={80} />
      <Tooltip
        cursor={{ fill: 'rgba(255,255,255,0.03)' }}
        contentStyle={{ background: '#1a1a1a', border: 'none', borderRadius: '6px' }}
      />
      <Bar dataKey="tokens" radius={[0, 10, 10, 0]} barSize={14}>
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#1d4ed8'} fillOpacity={0.8 + index * 0.05} />
        ))}
        <LabelList dataKey="tokens" position="right" style={{ fill: '#6b7280', fontSize: 10, fontWeight: 500 }} />
      </Bar>
    </BarChart>
  </ResponsiveContainer>
);

// 4. 耗时分布 (这里简单用散点或面积图模拟，或保留逻辑)
const BoxPlotContent = () => (
  <div style={{
    height: 240,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'radial-gradient(circle at center, rgba(16, 185, 129, 0.05) 0%, transparent 70%)',
    borderRadius: '16px'
  }}>
    <div style={{ position: 'relative' }}>
      <span className="iconify" data-icon="lucide:timer" style={{ fontSize: 48, color: '#10b981', opacity: 0.2, position: 'absolute', top: -40, left: 15 }}></span>
      <div style={{ textAlign: 'center', zIndex: 1, position: 'relative' }}>
        <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#f3f4f6', margin: 0, letterSpacing: '-1px' }}>
          142<span style={{ fontSize: '14px', color: '#10b981', marginLeft: '4px' }}>ms</span>
        </p>
        <p style={{ fontSize: '12px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '4px' }}>
          P95 Latency
        </p>
      </div>
    </div>
    <div style={{ marginTop: '20px', padding: '4px 12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '20px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
      <span style={{ color: '#10b981', fontSize: '11px' }}>↓ 12% vs last week</span>
    </div>
  </div>
);

// ── 图表配置（组件外，避免每次渲染重建）──
const charts = [
  { id: 0, title: '综合能力雷达图', component: <RadarChartContent data={radarData} /> },
  { id: 1, title: '业绩达标波动图', component: <TrendChartContent data={trendData} /> }, // 补上 data
  { id: 2, title: '任务耗时分布图', component: <BoxPlotContent /> },
  { id: 3, title: '资源成本消耗图', component: <CostChartContent data={costData} /> }, // 补上 data
];

// ── 主组件 ──
function Performance() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBizLine, setFilterBizLine] = useState('全部');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHoverDeck, setIsHoverDeck] = useState(false);
  // 增加一个状态记录当前鼠标悬停在第几个 index 上
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const today = new Date();
  const dateString = `${today.getFullYear()}年${String(today.getMonth() + 1).padStart(2, '0')}月${String(today.getDate()).padStart(2, '0')}日`;

  const getStatusClass = (status) => {
    if (status === '在岗运行') return styles.statusGreen;
    if (status === '满负荷') return styles.statusOrange;
    return styles.statusGray;
  };

  // 过滤 Agent 档案
  const filteredAgents = useMemo(() => {
    return agentsData.filter(agent => {
      const matchesSearch = agent.agent_name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBizLine = filterBizLine === '全部' || agent.bizLine === filterBizLine;
      const matchesStatus = filterStatus === '全部' || agent.status === filterStatus;
      return matchesSearch && matchesBizLine && matchesStatus;
    });
  }, [searchTerm, filterBizLine, filterStatus]);

  return (
    <div className={styles.dashboard}>

      {/* 页头 */}
      <motion.h1
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={styles.pageTitle}
      >
        业绩表现 (Performance Dashboard)
      </motion.h1>
      <p className={styles.subTitle}>
        业务线 Agent 效能监控与质量评估看板 | {dateString}
      </p>

      {/* ── 顶部交互区域 ── */}
      <div className={styles.topCardsRow}>

        {/* 图表容器 */}
        <motion.div
          layout // 这一行非常关键，它会让容器宽度的改变带有平滑动画
          className={`${styles.chartDeckContainer} ${isExpanded ? styles.fullWidth : ''}`}
          onMouseEnter={() => !isExpanded && setIsHoverDeck(true)}
          onMouseLeave={() => !isExpanded && setIsHoverDeck(false)}
        >
          {/* 图表网格 */}
          <div className={isExpanded ? styles.chartsGrid : styles.deckWrapper}>
            {charts.map((chart, index) => {
              const isFront = activeIndex === index;
              const isCurrentlyHovered = hoveredIndex === index; // 是否正悬停在这一张上
              // 计算未选中牌在"非选中序列"中的排名（0-based）
              // index < activeIndex 时排名不变，index > activeIndex 时排名减 1
              // 这样无论选哪张，其余牌始终按顺序向右下展开，偏移永远为正
              const rank = isFront ? 0 : (index < activeIndex ? index : index - 1);
              const offset = isHoverDeck && !isFront ? (rank + 1) * 20 : 0;

              return (
                <motion.div
                  key={chart.id}
                  layout // 内部卡片也要加 layout，实现尺寸平滑缩放
                  onMouseEnter={() => !isExpanded && setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => !isExpanded && setActiveIndex(index)}
                  animate={{
                    // 展开时所有属性归零，平铺；选中牌回原点，未选中牌依次向右下排开
                    zIndex: isExpanded ? 1 : (isFront ? 10 : 5 - rank),
                    x: isExpanded ? 0 : offset,
                    y: isExpanded ? 0 : offset * 0.4,
                    scale: isExpanded ? 1 : (isFront ? 1.02 : 1),
                  }}
                  className={styles.chartCardItem}
                  style={{
                    position: isExpanded ? 'relative' : 'absolute',
                    width: isExpanded ? '100%' : '100%',
                    height: isExpanded ? '100%' : '100%',
                  }}
                >
                  {/* 在叠放模式下，为非顶层且被悬停的卡片显示浮动标题 */}
                  <AnimatePresence>
                    {!isExpanded && !isFront && isCurrentlyHovered && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8, x: 10 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className={styles.hoverTitleTag}
                      >
                        <span className="iconify" data-icon="lucide:bar-chart-3" style={{ fontSize: '12px' }}></span>
                        {chart.title}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className={styles.chartHeader}>
                    <h4>{chart.title}</h4>
                  </div>
                  <div className={styles.chartContent}>
                    {/* 确保 ResponsiveContainer 存在于图表组件中 */}
                    {chart.component}
                  </div>
                </motion.div>
              );
            })}
          </div>
          {/* 展开/收起按钮 */}
          <button className={styles.expandToggleBtn} onClick={() => setIsExpanded(!isExpanded)}>
            <span className="iconify" data-icon={isExpanded ? "lucide:minimize-2" : "lucide:maximize-2"}></span>
            {isExpanded ? '收起视图' : '平铺展开'}
          </button>
        </motion.div>

        {/* 排行榜区域 */}
        <AnimatePresence>
          {
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40, transition: { duration: 0.3 } }}
              className={`${styles.topCard} ${styles.topCardGold}`}
              style={{ flex: 1 }}
            >
              <div className={styles.topCardHeader}>
                <div className={styles.titleGroup}>
                  <span className="iconify" data-icon="material-symbols:leaderboard" style={{ color: '#fbbf24', fontSize: '22px' }}></span>
                  <h3>年度 Agent 效能排行榜</h3>
                </div>
                <span className={styles.rankBadge}>2026 Annual</span>
              </div>

              <div className={styles.rankingList}>
                {rankingData.map((item) => {
                  const rc = rankColor(item.rank);
                  return (
                    <div key={item.rank} className={styles.rankingItem}>
                      <div
                        className={styles.rankNumber}
                        style={{ color: rc.color, borderColor: rc.border }}
                      >
                        {item.rank}
                      </div>
                      <div className={styles.rankInfo}>
                        <div className={styles.rankName}>{item.name}</div>
                        <div
                          className={styles.rankBizLine}
                          style={{
                            background: bizLineColors[item.bizLine]?.bg,
                            color: bizLineColors[item.bizLine]?.text,
                          }}
                        >
                          {item.bizLine}
                        </div>
                      </div>
                      <div className={styles.rankScoreArea}>
                        <div className={styles.rankBar}>
                          <div
                            className={styles.rankBarFill}
                            style={{
                              width: `${item.score}%`,
                              background: item.rank <= 3 ? '#fbbf24' : '#3b82f6',
                            }}
                          />
                        </div>
                        <span className={styles.rankScore}>{item.score}</span>
                        <span
                          className={styles.rankTrend}
                          style={{ color: item.trend.startsWith('+') ? '#10b981' : '#ef4444' }}
                        >
                          {item.trend}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          }
        </AnimatePresence>
      </div>

      {/* ── 下方 Agent 档案详情 ── */}
      <div className={styles.agentsSection}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionLine}></div>
          <h3 className={styles.sectionTitle}>Agent 档案详情 (Agent Profiles)</h3>
          <div className={styles.sectionLine}></div>
        </div>

        {/* 搜索与筛选栏 */}
        <div className={styles.searchBar}>
          <div className={styles.searchInputWrapper}>
            <span className="iconify" data-icon="material-symbols:search"></span>
            <input
              type="text"
              placeholder="搜索智能体名称..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.filterGroup}>
            <select value={filterBizLine} onChange={(e) => setFilterBizLine(e.target.value)}>
              <option value="全部">所有业务线</option>
              {Object.keys(bizLineColors).map(line => (
                <option key={line} value={line}>{line}</option>
              ))}
            </select>

            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="全部">所有状态</option>
              <option value="在岗运行">在岗运行</option>
              <option value="满负荷">满负荷</option>
              <option value="离线维护">离线维护</option>
            </select>
          </div>
        </div>

        {/* Agent 卡片网格 */}
        <div className={styles.agentsGrid}>
          {filteredAgents.map((agent, index) => {
            // 1. 获取当前卡片的专属颜色配置
            const colorTheme = rainbowColors[index % rainbowColors.length];

            // 2. 计算百分比
            const percentage = Math.min(
              Math.round((agent.performance.current / agent.performance.target) * 100),
              100
            );

            return (
              <motion.div
                key={agent.agent_name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
              >
                <MagicCard>

                  <span className={`${styles.statusTag} ${getStatusClass(agent.status)}`}>
                    {agent.status}
                  </span>

                  {/* 右上角总体达成率 */}
                  <div className={styles.mainRate}>
                    <span className={styles.mainRateValue} style={{ color: colorTheme.text }}>{percentage}%</span>
                    <span className={styles.mainRateLabel} style={{ color: colorTheme.text }}>总体达成率</span>
                  </div>

                  <div className={styles.cardHeader}>
                    <div className={styles.surnameIcon} style={{ backgroundColor: colorTheme.bg, color: colorTheme.text }}>
                      {agent.agent_name?.[0] ?? 'AI'}
                    </div>
                  </div>

                  <div className={styles.cardBody}>
                    <div className={styles.nameRow}>
                      <strong>{agent.agent_name}</strong>
                      <span
                        className={styles.bizLineTag}
                        style={{
                          background: bizLineColors[agent.bizLine]?.bg ?? 'rgba(255,255,255,0.08)',
                          color: bizLineColors[agent.bizLine]?.text ?? '#fff',
                        }}
                      >
                        {agent.bizLine}
                      </span>
                    </div>

                    {/* 核心修改：业绩进度条区域 */}
                    <div className={styles.performanceContainer}>
                      <div className={styles.perfHeader}>
                        <span className={styles.perfDesc}>{agent.performance.desc}</span>
                        <span className={styles.perfValue}>
                          {agent.performance.current.toLocaleString()} / {agent.performance.target.toLocaleString()}
                        </span>
                      </div>
                      <div className={styles.progressBarBg}>
                        <motion.div
                          className={styles.progressBarFill}
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          style={{
                            background: colorTheme.text, // 使用深色文字颜色作为主色
                            boxShadow: `0 0 10px ${colorTheme.bg}` // 使用浅色背景色作为发光阴影
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className={styles.cardFooter}>
                    <div className={styles.footerItem}>
                      <span>合规偏差</span>
                      <strong style={{ color: '#10b981' }}>&lt; 0.01%</strong>
                    </div>
                    <div className={styles.footerItem} style={{ textAlign: 'right' }}>
                      <span>平均处理时效</span>
                      <strong>1.2s / 份</strong>
                    </div>
                  </div>
                </MagicCard>
              </motion.div>
            );
          })}
        </div>

        {/* 搜索结果为空提示 */}
        {filteredAgents.length === 0 && (
          <div className={styles.noResult}>未找到符合条件的智能体</div>
        )}
      </div>

    </div>
  );
}

export default Performance;
