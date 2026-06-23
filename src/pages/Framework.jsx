import React, { useState, useEffect, useRef } from 'react';
import styles from './Framework.module.css';
import CountUp from '../components/Countup';
import { motion } from "motion/react";
import TiltedCard from '../components/TiltedCard';

// ══════════════════════════════════════════════════
// 辅助函数：从智能体数组中提取某个字段的所有不重复值
// ══════════════════════════════════════════════════
const getUniqueOptions = (agents, field, defaultLabel) => {
  if (!agents || agents.length === 0) return [defaultLabel];
  const values = agents.map(agent => agent[field]).filter(Boolean);
  return [defaultLabel, ...new Set(values)];
};

// ══════════════════════════════════════════════════
// 自定义下拉组件（替代原生 <select>，实现"极客黑"风格）
// ══════════════════════════════════════════════════
const CustomDropdown = ({ options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  // 点击外部时自动收起
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div
      ref={wrapperRef}
      className={styles.customSelectWrapper}
      onClick={() => setIsOpen(prev => !prev)}
    >
      {/* 触发器 */}
      <div className={`${styles.selectTrigger} ${isOpen ? styles.selectTriggerActive : ''}`}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</span>
        <span className={`${styles.selectArrow} ${isOpen ? styles.selectArrowOpen : ''}`}>▼</span>
      </div>

      {/* 展开的选项列表 */}
      {isOpen && (
        <div className={styles.selectMenu}>
          {options.map(opt => (
            <div
              key={opt}
              className={`${styles.selectOption} ${value === opt ? styles.selectOptionSelected : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onChange(opt);
                setIsOpen(false);
              }}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

function Framework() {

  // ══════════════════════════════════════════════════
  // 销售代表列表
  // ══════════════════════════════════════════════════
  const SALES_REPRESENTATIVES = [
    { name: "王**", region: "华北RU" },
    { name: "杨**", region: "华东RU" },
    { name: "黄**", region: "华西南RU" }
  ];

  // 专门为销售代表定制的精简版渲染函数
  const renderSalesRep = (person) => {
    const avatarStyle = {
      backgroundColor: 'rgba(59, 130, 246, 0.15)', // 淡蓝色半透明背景
      color: '#60a5fa',                           // 亮蓝色文字
      border: '1px solid rgba(59, 130, 246, 0.2)',
      fontSize: '18px',
      fontWeight: '600'
    };

    return (
      // 使用一个新的 class 或者直接控制样式，确保没有分割线
      <div className={styles.salesCardContent}>
        <div className={styles.financeMain} style={{ border: 'none', paddingBottom: 0 }}>
          <div className={styles.financeLeft}>
            <div className={styles.surnameIcon} style={avatarStyle}>
              {person.name[0]}
            </div>
          </div>
          <div className={styles.financeRight}>
            <div className={styles.nameRow}>
              <strong style={{ fontSize: '16px', color: '#fff' }}>{person.name}</strong>
            </div>
            <div style={{
              color: '#868e96',
              fontSize: '13px',
              marginTop: '6px',
              background: 'rgba(255,255,255,0.05)',
              padding: '2px 8px',
              borderRadius: '4px',
              display: 'inline-block'
            }}>
              {person.region}
            </div>
          </div>
        </div>
        {/* 这里不再添加任何 footer 或 divider 元素 */}
      </div>
    );
  };

  // ══════════════════════════════════════════════════
  // 搜索框状态管理（每条业务线各自独立）
  // ══════════════════════════════════════════════════

  // 对外业务线：各业务线独立的搜索词 { "信贷业务线": "关键词", ... }
  const [lineQueries, setLineQueries] = useState({});
  // 对外业务线：各业务线独立的筛选条件 { "信贷业务线": { cust_type, buz_type, status }, ... }
  const [lineFilters, setLineFilters] = useState({});

  // 对内业务线：独立的搜索词与筛选条件
  const [internalQuery, setInternalQuery] = useState("");
  const [internalFilters, setInternalFilters] = useState({
    cust_type: "全部客户",
    buz_type: "全部业务",
    status: "全部状态"
  });

  // ══════════════════════════════════════════════════
  // 新增：存储从接口获取的动态筛选选项
  // ══════════════════════════════════════════════════
  const [filterOptions, setFilterOptions] = useState({
    cust_types: ["全部客户"],
    buz_types: ["全部业务"],
    statuses: ["全部状态"]
  });

  // 全量数据缓存：搜索激活时一次性拉取整条业务线所有 agents
  const [allAgentsCache, setAllAgentsCache] = useState({}); // { "信贷业务线": [...] }

  // ══════════════════════════════════════════════════
  // 数据状态管理
  // ══════════════════════════════════════════════════

  // 1. 顶部统计指标
  const [metrics, setMetrics] = useState(null);

  // 2. 存储所有业务线的配置信息（名称、总数、颜色等）
  const [externalLines, setExternalLines] = useState([]);   // 对外业务线列表
  const [internalLineInfo, setInternalLineInfo] = useState(null); // 对内业务线信息

  // 3. 存储各业务线当前页的智能体数据 (key: 业务线名称)
  //    格式: { "信贷业务线": [agent1, agent2...], "金融AI": [...] }
  const [agentsData, setAgentsData] = useState({});

  // 4. 存储各业务线的 Agent 总数（用于分页控件计算总页数）
  const [lineTotals, setLineTotals] = useState({});

  // 5. 翻页状态 (key: 业务线名称，值: 当前页码 0-indexed)
  const [currentPages, setCurrentPages] = useState({});
  const [internalPage, setInternalPage] = useState(0);

  // 每页显示卡片数
  const ITEMS_PER_PAGE = 4;

  // 业务线颜色预设（按索引循环分配）
  const PRESET_COLORS = ['#3b82f6', '#a855f7', '#10b981', '#f97316', '#ec4899'];


  // ══════════════════════════════════════════════════
  // 取数函数
  // ══════════════════════════════════════════════════

  // 获取顶部统计指标
  const fetchFrameworkMetrics = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${baseUrl}/api/silicon_structure/metrics`);
      const result = await response.json();
      if (result.code === "0000") {
        setMetrics(result.data);
      }
    } catch (error) {
      console.error("Framework指标获取失败:", error);
    }
  };

  // 获取业务线列表并初始化各业务线第一页数据
  const fetchBusinessLines = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${baseUrl}/api/silicon_structure/buz_lines`);
      const result = await response.json();
      if (result.code === "0000") {
        const allLines = result.data;

        // 分离对内和对外
        const internal = allLines.find(l => l.buz_line_name === "对内支持阵列");
        const external = allLines.filter(l => l.buz_line_name !== "对内支持阵列");

        setInternalLineInfo(internal);
        setExternalLines(external);

        // 初始化：为每个业务线抓取第一页数据
        external.forEach(line => fetchAgents(line.buz_line_name, 1));
        if (internal) fetchAgents(internal.buz_line_name, 1);
      }
    } catch (error) {
      console.error("业务线列表获取失败:", error);
    }
  };

  // 根据业务线名称和页码获取 Agent 详情（后端 page 从 1 开始）
  const fetchAgents = async (lineName, page) => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(
        `${baseUrl}/api/silicon_structure/agents?buz_line=${encodeURIComponent(lineName)}&page=${page}&page_size=${ITEMS_PER_PAGE}`
      );
      const result = await response.json();
      if (result.code === "0000") {
        setAgentsData(prev => ({
          ...prev,
          [lineName]: result.data.agents
        }));
        // 存储该业务线 Agent 总数（供分页计算）
        if (result.data.total !== undefined) {
          setLineTotals(prev => ({
            ...prev,
            [lineName]: result.data.total
          }));
        }
      }
    } catch (error) {
      console.error(`${lineName} 数据获取失败:`, error);
    }
  };


  // 一次性抓取某业务线全量数据（搜索/筛选时使用）
  const loadAllAgentsForSearch = async (lineName) => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(
        `${baseUrl}/api/silicon_structure/agents?buz_line=${encodeURIComponent(lineName)}&page=1&page_size=1000`
      );
      const result = await response.json();
      if (result.code === "0000") {
        setAllAgentsCache(prev => ({
          ...prev,
          [lineName]: result.data.agents
        }));
      }
    } catch (error) {
      console.error(`${lineName} 全量数据获取失败:`, error);
    }
  };


  // ══════════════════════════════════════════════════
  // 初始化 & 定时轮询
  // ══════════════════════════════════════════════════

  useEffect(() => {
    fetchFrameworkMetrics();
    fetchBusinessLines();

    // 每 5 秒刷新顶部统计指标
    const timer = setInterval(() => {
      fetchFrameworkMetrics();
    }, 5000);

    return () => clearInterval(timer);
  }, []);


  // ── 对外：判断某业务线是否处于搜索激活状态 ──
  const getLineIsSearching = (lineName) => {
    const q = lineQueries[lineName] || "";
    const f = lineFilters[lineName] || {};
    return (
      q !== "" ||
      (f.cust_type && f.cust_type !== "全部客户") ||
      (f.buz_type && f.buz_type !== "全部业务") ||
      (f.status && f.status !== "全部状态")
    );
  };

  // ── 对内：是否处于搜索激活状态 ──
  const isInternalSearching =
    internalQuery !== "" ||
    internalFilters.cust_type !== "全部客户" ||
    internalFilters.buz_type !== "全部业务" ||
    internalFilters.status !== "全部状态";

  // ── 对外：按该业务线自己的搜索条件过滤 agents ──
  const getLineFilteredAgents = (lineName, agents = []) => {
    const q = lineQueries[lineName] || "";
    const f = lineFilters[lineName] || {};
    return agents.filter(agent => {
      const matchQuery = !q || agent.agent_name?.toLowerCase().includes(q.toLowerCase());
      const matchCust = !f.cust_type || f.cust_type === "全部客户" || agent.cust_type === f.cust_type;
      const matchBuz = !f.buz_type || f.buz_type === "全部业务" || agent.buz_type === f.buz_type;
      const matchStatus = !f.status || f.status === "全部状态" || agent.status === f.status;
      return matchQuery && matchCust && matchBuz && matchStatus;
    });
  };

  // ── 对内：按对内搜索条件过滤 agents ──
  const getInternalFilteredAgents = (agents = []) => {
    return agents.filter(agent => {
      const matchQuery = !internalQuery || agent.agent_name?.toLowerCase().includes(internalQuery.toLowerCase());
      const matchCust = internalFilters.cust_type === "全部客户" || agent.cust_type === internalFilters.cust_type;
      const matchBuz = internalFilters.buz_type === "全部业务" || agent.buz_type === internalFilters.buz_type;
      const matchStatus = internalFilters.status === "全部状态" || agent.status === internalFilters.status;
      return matchQuery && matchCust && matchBuz && matchStatus;
    });
  };

  // ── 更新对外业务线的搜索词 / 筛选条件的辅助函数 ──
  const DEFAULT_FILTERS = { cust_type: "全部客户", buz_type: "全部业务", status: "全部状态" };

  const updateLineQuery = (lineName, query) => {
    setLineQueries(prev => ({ ...prev, [lineName]: query }));
  };

  const updateLineFilter = (lineName, key, val) => {
    setLineFilters(prev => ({
      ...prev,
      [lineName]: { ...DEFAULT_FILTERS, ...(prev[lineName] || {}), [key]: val },
    }));
  };


  // ══════════════════════════════════════════════════
  // 翻页状态管理
  // ══════════════════════════════════════════════════

  // 读取某业务线当前页码（0-indexed）
  const getCurrentPage = (lineName) => currentPages[lineName] || 0;

  // 对外业务线翻页：更新状态 + 重新请求该页数据
  const handlePageChange = (lineName, newPage) => {
    setCurrentPages(prev => ({ ...prev, [lineName]: newPage }));
    fetchAgents(lineName, newPage + 1); // 后端是 1-indexed
  };

  // 对内业务线翻页
  const handleInternalPageChange = (newPage) => {
    setInternalPage(newPage);
    if (internalLineInfo) {
      fetchAgents(internalLineInfo.buz_line_name, newPage + 1);
    }
  };


  // ══════════════════════════════════════════════════
  // 工具函数
  // ══════════════════════════════════════════════════

  // 根据状态文字返回对应 CSS 颜色类（绿 / 橙 / 灰）
  const getStatusClass = (status) => {
    if (status === '在岗运行') return styles.statusGreen;
    if (status === '满负荷') return styles.statusOrange;
    return styles.statusGray;
  };

  // 定义赤、橙、黄、绿、青、蓝、紫的半透明色
  const rainbowColors = [
    { bg: 'rgba(168, 85, 247, 0.2)', text: '#b37feb' }, // 紫
    { bg: 'rgba(59, 130, 246, 0.2)', text: '#60a5fa' }, // 蓝
    { bg: 'rgba(0, 255, 0, 0.2)', text: '#73d13d' },    // 绿
    { bg: 'rgba(0, 255, 255, 0.2)', text: '#36cfc9' },  // 青
  ];

  // 获取颜色的辅助函数
  const getRainbowStyle = (index) => {
    const color = rainbowColors[index % rainbowColors.length];
    return { backgroundColor: color.bg, color: color.text };
  };

  // ── 页面加载完业务线列表后，立即为每条业务线拉取全量数据（用于生成下拉框选项）；
  //    同时，当搜索条件变化时若缓存仍未就绪也会补充拉取。──
  useEffect(() => {
    externalLines.forEach(line => {
      const lineName = line.buz_line_name;
      if (!allAgentsCache[lineName]) {
        loadAllAgentsForSearch(lineName);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalLines]);

  // ── 搜索条件变化时，若缓存仍未就绪则补充拉取 ──
  useEffect(() => {
    externalLines.forEach(line => {
      const lineName = line.buz_line_name;
      if (getLineIsSearching(lineName) && !allAgentsCache[lineName]) {
        loadAllAgentsForSearch(lineName);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lineQueries, lineFilters]);

  // ── 对内业务线就绪后立即拉取全量数据（用于生成下拉框选项）；
  //    搜索条件变化时若缓存未就绪也会补充拉取。──
  useEffect(() => {
    const lineName = internalLineInfo?.buz_line_name;
    if (lineName && !allAgentsCache[lineName]) {
      loadAllAgentsForSearch(lineName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [internalLineInfo]);

  useEffect(() => {
    if (!isInternalSearching) return;
    const lineName = internalLineInfo?.buz_line_name;
    if (lineName && !allAgentsCache[lineName]) {
      loadAllAgentsForSearch(lineName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [internalQuery, internalFilters]);


  // ══════════════════════════════════════════════════
  // 动画配置
  // ══════════════════════════════════════════════════

  // 流光边框组件：鼠标悬停时激活，颜色可通过 color prop 配置
  const BorderBeam = ({ color = "#3b82f6" }) => (
    <motion.div
      className={styles.borderBeam}
      initial={{ opacity: 0 }}
      variants={{ hover: { opacity: 1 } }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className={styles.borderBeamInner}
        style={{ "--beam-color": color }}
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      />
    </motion.div>
  );


  // ══════════════════════════════════════════════════
  // 对外业务线布局逻辑
  // ══════════════════════════════════════════════════

  const totalLines = externalLines.length;

  // 末尾奇数项独占整行（grid-column span 2）
  const isLastOddItem = (index) => totalLines % 2 !== 0 && index === totalLines - 1;

  // 根据位置决定卡片风格类型：
  //   'grid'       → 田字格（2×2），高卡片
  //   'list'       → 纵向列表，扁卡片
  //   'horizontal' → 满行横排，扁卡片，末尾奇数项专用
  const getCardStyleType = (index) => {
    if (isLastOddItem(index)) return 'horizontal';
    const row = Math.floor(index / 2);
    return (row + index) % 2 === 0 ? 'grid' : 'list';
  };

  // Grid / Horizontal 布局在卡片数量不足整页时，覆盖 gridTemplateColumns
  const getGridContainerStyle = (count, styleType) => {
    if (styleType === 'grid' && (count === 1 || count === 2)) {
      return { gridTemplateColumns: '1fr' };
    }
    if (styleType === 'horizontal') {
      return { gridTemplateColumns: `repeat(${count}, 1fr)` };
    }
    return {};
  };


  // ══════════════════════════════════════════════════
  // 对内业务线布局逻辑
  // ══════════════════════════════════════════════════

  // 根据当前页实际卡片数量返回宽度类（撑满 / 各半 / 三等分 / 四等分）
  const getInternalCardWidthClass = (count) => {
    if (count === 1) return styles.cardFull;
    if (count === 2) return styles.cardHalf;
    if (count === 3) return styles.cardThird;
    return styles.cardQuarter;
  };


  // ══════════════════════════════════════════════════
  // 翻页控件组件
  // ══════════════════════════════════════════════════
  const PaginationControls = ({ total, perPage, current, onChange }) => {
    const totalPages = Math.ceil(total / perPage);
    if (totalPages <= 1) return null;

    // 页码省略逻辑：超过 5 页时折叠中间部分
    const getVisiblePages = () => {
      if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i);
      if (current <= 2) return [0, 1, 2, '...', totalPages - 1];
      if (current >= totalPages - 3) return [0, '...', totalPages - 3, totalPages - 2, totalPages - 1];
      return [0, '...', current - 1, current, current + 1, '...', totalPages - 1];
    };

    return (
      <div className={styles.paginationControls}>
        {/* 上一页 */}
        <button
          className={`${styles.pageBtn} ${current === 0 ? styles.pageBtnDisabled : ''}`}
          onClick={() => current > 0 && onChange(current - 1)}
          disabled={current === 0}
        >
          ‹
        </button>

        {/* 页码按钮 / 省略号 */}
        {getVisiblePages().map((p, idx) =>
          p === '...' ? (
            <span key={`e-${idx}`} className={styles.pageEllipsis}>···</span>
          ) : (
            <button
              key={p}
              className={`${styles.pageBtn} ${current === p ? styles.pageBtnActive : ''}`}
              onClick={() => onChange(p)}
            >
              {p + 1}
            </button>
          )
        )}

        {/* 下一页 */}
        <button
          className={`${styles.pageBtn} ${current === totalPages - 1 ? styles.pageBtnDisabled : ''}`}
          onClick={() => current < totalPages - 1 && onChange(current + 1)}
          disabled={current === totalPages - 1}
        >
          ›
        </button>
      </div>
    );
  };


  // ══════════════════════════════════════════════════
  // 卡片内容渲染函数
  //   renderExternalGrid       → 对外 Grid 型（高卡片，田字格布局）
  //   renderExternalList       → 对外 List 型（扁卡片，纵向列表布局）
  //   renderExternalHorizontal → 对外 Horizontal 型（扁卡片，满行横排布局）
  //   renderInternal           → 对内（扁卡片，灵活宽度布局）
  // 后端字段映射：agent_name / job_desc / answer_cnt / useful_rate / status
  // ══════════════════════════════════════════════════

  // ── 对外 Grid 型卡片（高 220px）──
  const renderExternalGrid = (agent, index) => {
    // 获取当前索引的颜色方案
    const rainbow = getRainbowStyle(index);
    const tagStyle = {
      color: rainbow.color,
      backgroundColor: `${rainbow.color}20`,
      borderColor: `${rainbow.color}40`,
    };

    return (
      <div className={styles.externalGridCardContent}>
        <div className={styles.cardHeader}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div className={styles.surnameIcon} style={getRainbowStyle(index)}>
              {agent.agent_name?.[0] || 'AI'}
            </div>
            {/* 新增标签组：上下排列 */}
            <div className={styles.tagGroupVertical}>
              <span className={styles.blueTag} style={tagStyle}>{agent.cust_type}</span>
              <span className={styles.blueTag} style={tagStyle}>{agent.buz_type}</span>
            </div>
          </div>
          <span className={`${styles.statusTag} ${getStatusClass(agent.status)}`}>{agent.status}</span>
        </div>
        <div className={styles.cardBody}>
          <div className={styles.nameRow}>
            <strong>{agent.agent_name}</strong>
          </div>
          <p>{agent.job_desc?.length > 30
            ? `${agent.job_desc.slice(0, 30)}...`
            : agent.job_desc}
          </p>
        </div>
        <div className={styles.cardFooter}>
          <div className={styles.footerItem}>
            <span>近 30 天回答总数</span>
            <strong>{agent.answer_cnt?.toLocaleString()}</strong>
          </div>
          <div className={styles.footerItem} style={{ textAlign: 'right' }}>
            <span>采纳率/有用率</span>
            <strong className={styles.blueText}>{agent.useful_rate}</strong>
          </div>
        </div>
      </div>
    );
  };
  // ── 对外 List 型卡片（高 120px）──
  const renderExternalList = (agent, index) => {
    // 获取当前索引的颜色方案
    const rainbow = getRainbowStyle(index);
    const tagStyle = {
      color: rainbow.color,
      backgroundColor: `${rainbow.color}20`,
      borderColor: `${rainbow.color}40`,
    };
    return (
      <div className={styles.externalListCardContent}>
        <div className={styles.financeMain}>
          <div className={styles.financeLeft}>
            <div className={styles.surnameIcon} style={getRainbowStyle(index)}>
              {agent.agent_name?.[0] || 'AI'}
            </div>
          </div>
          <div className={styles.financeRight}>
            <div className={styles.nameRow}>
              <strong>{agent.agent_name}</strong>
              <div className={styles.tagGroupHorizontal}>
                <span className={styles.blueTag} style={tagStyle}>{agent.cust_type}</span>
                <span className={styles.blueTag} style={tagStyle}>{agent.buz_type}</span>
              </div>
            </div>
            <p>{agent.job_desc?.length > 30
              ? `${agent.job_desc.slice(0, 30)}...`
              : agent.job_desc}
            </p>
          </div>
          <span className={`${styles.statusTagSmall} ${getStatusClass(agent.status)}`}>{agent.status}</span>
        </div>
        <div className={styles.cardFooter}>
          <div className={styles.footerItem}>
            <span>近 30 天回答总数</span>
            <strong>{agent.answer_cnt?.toLocaleString()}</strong>
          </div>
          <div className={styles.footerItem} style={{ textAlign: 'right' }}>
            <span>采纳率/有用率</span>
            <strong className={styles.blueText}>{agent.useful_rate}</strong>
          </div>
        </div>
      </div>
    );
  };
  // ── 对外 Horizontal 型卡片（高 120px）──
  const renderExternalHorizontal = (agent, index) => {
    // 获取当前索引的颜色方案
    const rainbow = getRainbowStyle(index);
    const tagStyle = {
      color: rainbow.color,
      backgroundColor: `${rainbow.color}20`,
      borderColor: `${rainbow.color}40`,
    };
    return (
      <div className={styles.externalHorizontalCardContent}>
        <div className={styles.financeMain}>
          <div className={styles.financeLeft}>
            <div className={styles.surnameIcon} style={getRainbowStyle(index)}>
              {agent.agent_name?.[0] || 'AI'}
            </div>
          </div>
          <div className={styles.financeRight}>
            <div className={styles.nameRow}>
              <strong>{agent.agent_name}</strong>
            </div>
            <p>{agent.job_desc?.length > 12
              ? `${agent.job_desc.slice(0, 12)}...`
              : agent.job_desc}
            </p>
          </div>
          <span className={`${styles.statusTagSmall} ${getStatusClass(agent.status)}`}>{agent.status}</span>
        </div>
        <div className={styles.cardFooter}>
          <div className={styles.footerItem}>
            <span>近 30 天回答总数</span>
            <strong>{agent.answer_cnt?.toLocaleString()}</strong>
          </div>
          <div className={styles.footerItem} style={{ textAlign: 'right' }}>
            <span>采纳率/有用率</span>
            <strong className={styles.blueText}>{agent.useful_rate}</strong>
          </div>
        </div>
      </div>
    );
  };
  // ── 对内卡片（高 120px）──
  const renderInternal = (agent, index) => {
    // 获取当前索引的颜色方案
    const rainbow = getRainbowStyle(index);
    const tagStyle = {
      color: rainbow.color,
      backgroundColor: `${rainbow.color}20`,
      borderColor: `${rainbow.color}40`,
    };
    return (
      <div className={styles.internalCardContent}>
        <div className={styles.financeMain}>
          <div className={styles.financeLeft}>
            <div className={styles.surnameIcon} style={getRainbowStyle(index)}>
              {agent.agent_name?.[0] || 'AI'}
            </div>
          </div>
          <div className={styles.financeRight}>
            <div className={styles.nameRow}>
              <strong>{agent.agent_name}</strong>
              <div className={styles.tagGroupHorizontal}>
                <span className={styles.blueTag} style={tagStyle}>{agent.cust_type}</span>
                <span className={styles.blueTag} style={tagStyle}>{agent.buz_type}</span>
              </div>
            </div>
            <p>
              {agent.job_desc?.length > 12
                ? `${agent.job_desc.slice(0, 12)}...`
                : agent.job_desc}
            </p>
          </div>
          <span className={`${styles.employeeStatusTag} ${getStatusClass(agent.status)}`}>{agent.status}</span>
        </div>
        <div className={styles.cardFooter}>
          <div className={styles.footerItem}>
            <span>近 30 天回答总数</span>
            <strong>{agent.answer_cnt?.toLocaleString()}</strong>
          </div>
          <div className={styles.footerItem} style={{ textAlign: 'right' }}>
            <span>采纳率/有用率</span>
            <strong className={styles.blueText}>{agent.useful_rate}</strong>
          </div>
        </div>
      </div>
    );
  };
  // 副标题：当日日期
  const today = new Date();
  const dateString = `今天是 ${today.getFullYear()}年${String(today.getMonth() + 1).padStart(2, '0')}月${String(today.getDate()).padStart(2, '0')}日`;


  // ══════════════════════════════════════════════════
  // 渲染
  // ══════════════════════════════════════════════════
  return (
    <div className={styles.framework}>

      {/* 页面标题 */}
      <motion.h1
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={styles.pageTitle}
      >
        硅基编制框架 (Silicon Structure)
      </motion.h1>
      <p className={styles.subTitle}>{dateString}，系统运行良好。</p>

      {/* ══════════════════════════════════════════════════
          统计卡片区域（4 张顶部数据概览卡）
      ══════════════════════════════════════════════════ */}
      <div className={styles.cardsGrid}>

        {/* 在岗硅基员工 */}
        <motion.div className={styles.statCard} whileHover="hover">
          <BorderBeam color="#3b82f6" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className={styles.statLine1}>
              <span className="iconify" data-icon="material-symbols:smart-toy-outline"></span>
              <span className={styles.statLabel}>在岗硅基员工</span>
            </div>
            <div className={styles.statLine2}><CountUp to={metrics?.active_agents} /> Agents</div>
            <div className={styles.statLine3}>覆盖 <CountUp to={metrics?.covered_buz_lines} /> 大核心业务线</div>
          </div>
        </motion.div>

        {/* 近 30 天总处理量 */}
        <motion.div className={`${styles.statCard} ${styles.statCardGreen}`} whileHover="hover">
          <BorderBeam color="#10b981" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className={styles.statLine1}>
              <span className="iconify" data-icon="material-symbols:trending-up"></span>
              <span className={styles.statLabel}>近 30 天总处理量</span>
            </div>
            <div className={styles.statLine2}><CountUp to={metrics?.total_answers?.toLocaleString()} />k</div>
            <div className={styles.statLine3}>数量环比提升 <CountUp to="12.5" decimals={1} />%</div>
          </div>
        </motion.div>

        {/* 近 30 天服务总人数 */}
        <motion.div className={`${styles.statCard} ${styles.statCardPurple}`} whileHover="hover">
          <BorderBeam color="#a855f7" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className={styles.statLine1}>
              <span className="iconify" data-icon="hugeicons:user-multiple"></span>
              <span className={styles.statLabel}>近 30 天服务总人数</span>
            </div>
            <div className={styles.statLine2}><CountUp to={metrics?.total_users?.toLocaleString()} /> k</div>
            <div className={styles.statLine3}>数量环比提升 <CountUp to="12.5" decimals={1} />%</div>
          </div>
        </motion.div>

        {/* 平均回答成功率 */}
        <motion.div className={`${styles.statCard} ${styles.statCardOrange}`} whileHover="hover">
          <BorderBeam color="#f97316" />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className={styles.statLine1}>
              <span className="iconify" data-icon="material-symbols:verified-outline"></span>
              <span className={styles.statLabel}>平均回答成功率</span>
            </div>
            <div className={styles.statLine2}><CountUp to={metrics?.avg_success_rate} decimals={2} /></div>
            <div className={styles.statLine3}>实时容灾备份中</div>
          </div>
        </motion.div>

      </div>

      {/* ══════════════════════════════════════════════════
          对客服务阵列（对外业务线）
          布局规则：业务线数量为奇数时末尾一条独占整行（horizontal），
          其余条目按偶数索引 → grid、奇数索引 → list 交替排列。
          颜色由 PRESET_COLORS 按索引循环分配。
      ══════════════════════════════════════════════════ */}
      <div className={`${styles.businessCategory} ${styles.categoryCenter}`}>
        <div className={styles.categoryHeader}>
          <div className={styles.line}></div>
          <h3 className={styles.categoryTitleCapsule}>
            对客服务阵列 (Client-Facing Agents)
          </h3>
          <div className={styles.line}></div>
        </div>

        <div className={styles.dynamicGrid}>
          {externalLines.map((line, index) => {
            const lineName = line.buz_line_name;
            const lineColor = PRESET_COLORS[index % PRESET_COLORS.length];

            // 该业务线是否处于搜索激活状态
            const lineIsSearching = getLineIsSearching(lineName);

            // 搜索模式：从全量缓存过滤；普通模式：使用分页数据
            const rawAgents = lineIsSearching
              ? getLineFilteredAgents(lineName, allAgentsCache[lineName] || [])
              : agentsData[lineName] || [];

            const total = lineTotals[lineName] || 0;
            const currentPage = getCurrentPage(lineName);

            // 动态生成下拉框选项（优先使用全量缓存，保证选项覆盖所有分类）
            const sourceData = allAgentsCache[lineName] || agentsData[lineName] || [];
            const dynamicCustTypes = getUniqueOptions(sourceData, 'cust_type', '全部客户');
            const dynamicBuzTypes = getUniqueOptions(sourceData, 'buz_type', '全部业务');
            const dynamicStatuses = getUniqueOptions(sourceData, 'status', '全部状态');

            // 计算当前业务线的卡片风格类型
            const styleType = getCardStyleType(index);
            const isFullWidth = styleType === 'horizontal';
            const count = rawAgents.length;

            // 根据 styleType 选择：卡片容器类 / TiltedCard 高度 / overlay 渲染函数
            const wrapperClass =
              styleType === 'grid' ? styles.externalGridWrapper :
                styleType === 'list' ? styles.externalListWrapper :
              /* horizontal */         styles.externalHorizontalWrapper;

            const cardHeight =
              styleType === 'grid' ? '220px' : '120px';

            const renderOverlay =
              styleType === 'grid' ? renderExternalGrid :
                styleType === 'list' ? renderExternalList :
              /* horizontal */         renderExternalHorizontal;

            return (
              <div
                key={lineName}
                className={`${styles.bizColumn} ${isFullWidth ? styles.fullWidth : ''}`}
              >
                {/* 业务线标题（颜色由 PRESET_COLORS 动态分配） */}
                <div className={styles.lineHeader}>
                  <span className={styles.lineTitle} style={{ color: lineColor }}>{lineName}</span>
                </div>

                {/* 该业务线独立搜索栏（仅过滤本业务线的智能体） */}
                <div className={styles.searchFilterBar}>
                  <input
                    className={styles.stealthInput}
                    placeholder={`在 ${lineName} 中搜索智能体...`}
                    value={lineQueries[lineName] || ""}
                    onChange={(e) => updateLineQuery(lineName, e.target.value)}
                  />
                  <CustomDropdown
                    options={dynamicCustTypes}
                    value={(lineFilters[lineName] || DEFAULT_FILTERS).cust_type}
                    onChange={(v) => updateLineFilter(lineName, 'cust_type', v)}
                  />
                  <CustomDropdown
                    options={dynamicBuzTypes}
                    value={(lineFilters[lineName] || DEFAULT_FILTERS).buz_type}
                    onChange={(v) => updateLineFilter(lineName, 'buz_type', v)}
                  />
                  <CustomDropdown
                    options={dynamicStatuses}
                    value={(lineFilters[lineName] || DEFAULT_FILTERS).status}
                    onChange={(v) => updateLineFilter(lineName, 'status', v)}
                  />
                </div>

                {/* 数据未就绪时显示占位提示 */}
                {rawAgents.length === 0 ? (
                  <div className={styles.loadingPlaceholder}>
                    {lineIsSearching ? '无匹配结果' : '加载中…'}
                  </div>
                ) : (
                  /* 卡片列表容器：grid / list / fullWidthLayout 三种布局切换 */
                  <div
                    className={
                      styleType === 'grid' ? styles.creditGrid :
                        styleType === 'list' ? styles.financeList :
                      /* horizontal */        styles.fullWidthLayout
                    }
                    style={getGridContainerStyle(count, styleType)}
                  >
                    {rawAgents.map((agent, agentIndex) => {
                      // Grid 布局 3 张卡片时，第 3 张横跨两列（L 形排列）
                      const spanFull = styleType === 'grid' && count === 3 && agentIndex === 2;
                      return (
                        <div
                          key={agent.agent_id ?? agentIndex}
                          className={wrapperClass}
                          style={spanFull ? { gridColumn: '1 / span 2' } : {}}
                        >
                          <TiltedCard
                            imageSrc="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                            containerHeight={cardHeight}
                            imageHeight={cardHeight}
                            imageWidth="100%"
                            rotateAmplitude={20}
                            scaleOnHover={styleType === 'grid' ? 1.03 : 1.05}
                            showTooltip={false}
                            displayOverlayContent={true}
                            overlayContent={renderOverlay(agent, agentIndex)}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 翻页控件：该业务线搜索激活时隐藏，否则按需显示 */}
                {!lineIsSearching && (
                  <PaginationControls
                    total={total}
                    perPage={ITEMS_PER_PAGE}
                    current={currentPage}
                    onChange={(p) => handlePageChange(lineName, p)}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════
          对内支持阵列（对内业务线）
          每页最多 4 张，不满页时卡片宽度自动扩展。
      ══════════════════════════════════════════════════ */}
      <div className={`${styles.businessCategory} ${styles.categoryCenter}`}>
        <div className={styles.categoryHeader}>
          <div className={styles.line}></div>
          <h3 className={styles.categoryTitleCapsule}>
            对内支持阵列 (Internal Support)
          </h3>
          <div className={styles.line}></div>
        </div>

        {/* 对内支持阵列独立搜索栏（仅过滤本阵列的智能体） */}
        {(() => {
          const internalSourceData = allAgentsCache[internalLineInfo?.buz_line_name]
            || (internalLineInfo && agentsData[internalLineInfo.buz_line_name])
            || [];
          const internalDynamicCustTypes = getUniqueOptions(internalSourceData, 'cust_type', '全部客户');
          const internalDynamicBuzTypes = getUniqueOptions(internalSourceData, 'buz_type', '全部业务');
          const internalDynamicStatuses = getUniqueOptions(internalSourceData, 'status', '全部状态');
          return (
            <div className={styles.searchFilterBar}>
              <input
                className={styles.stealthInput}
                placeholder="在对内支持阵列中搜索智能体..."
                value={internalQuery}
                onChange={(e) => setInternalQuery(e.target.value)}
              />
              <CustomDropdown
                options={internalDynamicCustTypes}
                value={internalFilters.cust_type}
                onChange={(v) => setInternalFilters(prev => ({ ...prev, cust_type: v }))}
              />
              <CustomDropdown
                options={internalDynamicBuzTypes}
                value={internalFilters.buz_type}
                onChange={(v) => setInternalFilters(prev => ({ ...prev, buz_type: v }))}
              />
              <CustomDropdown
                options={internalDynamicStatuses}
                value={internalFilters.status}
                onChange={(v) => setInternalFilters(prev => ({ ...prev, status: v }))}
              />
            </div>
          );
        })()}

        {(() => {
          const internalLineName = internalLineInfo?.buz_line_name;

          // 搜索模式：从全量缓存过滤；普通模式：使用分页数据
          const internalAgents = isInternalSearching
            ? getInternalFilteredAgents(allAgentsCache[internalLineName] || [])
            : (internalLineName && agentsData[internalLineName]) || [];

          const internalTotal = (internalLineName && lineTotals[internalLineName]) || 0;
          const internalCount = internalAgents.length;
          const internalCardWidthClass = getInternalCardWidthClass(internalCount);

          return (
            <>
              {/* 数据未就绪时显示占位提示 */}
              {internalAgents.length === 0 ? (
                <div className={styles.loadingPlaceholder}>
                  {isInternalSearching ? '无匹配结果' : '加载中…'}
                </div>
              ) : (
                <div className={styles.internalDynamicGrid}>
                  {internalAgents.map((agent, index) => (
                    // internalCardWrapper 控制高度，internalCardWidthClass 控制宽度
                    <div
                      key={agent.agent_id ?? index}
                      className={`${styles.internalCardWrapper} ${internalCardWidthClass}`}
                    >
                      <TiltedCard
                        imageSrc="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                        containerHeight="120px"
                        imageHeight="120px"
                        imageWidth="100%"
                        rotateAmplitude={12}
                        scaleOnHover={1.05}
                        showTooltip={false}
                        displayOverlayContent={true}
                        overlayContent={renderInternal(agent, index)}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* 翻页控件：搜索激活时隐藏，否则按需显示 */}
              {!isInternalSearching && (
                <PaginationControls
                  total={internalTotal}
                  perPage={ITEMS_PER_PAGE}
                  current={internalPage}
                  onChange={handleInternalPageChange}
                />
              )}
            </>
          );
        })()}
      </div>

      {/* ══════════════════════════════════════════════════
          各区域销售代表区域
      ══════════════════════════════════════════════════ */}
      <div className={`${styles.businessCategory} ${styles.categoryCenter}`} style={{ marginTop: '40px' }}>
        <div className={styles.categoryHeader}>
          <div className={styles.line}></div>
          <div className={styles.categoryTitleCapsule}>
            <span className={styles.titleIcon}>✦</span>
            各区域销售代表
          </div>
          <div className={styles.line}></div>
        </div>

        <div className={styles.internalDynamicGrid}>
          {SALES_REPRESENTATIVES.map((person, index) => (
            <div key={index} className={`${styles.internalCardWrapper} ${styles.cardThird}`}>
              <TiltedCard
                imageSrc="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
                containerHeight="100px" // 既然内容少了，可以适当缩短高度，100px-110px 比较精致
                imageHeight="100px"
                imageWidth="100%"
                rotateAmplitude={10}
                scaleOnHover={1.05}
                showTooltip={false}
                displayOverlayContent={true}
                overlayContent={renderSalesRep(person)} // 调用新的渲染函数
              />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default Framework;
