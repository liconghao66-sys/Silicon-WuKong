import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Sector } from 'recharts';
import styles from './Dashboard.module.css';
import CountUp from '../components/Countup';
import { motion, AnimatePresence } from "motion/react";

const PAGE_SIZE = 20;

// 根据员工名字生成不同的背景颜色
function getAgentIcon(agent) {
  const name = agent.agent_name || '';
  const firstChar = name.charAt(0);
  
  // 6 种不同的渐变色方案
  const colors = [
    { icon: 'solar:chat-round-line-bold', bg: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)' }, // 蓝紫
    { icon: 'solar:palette-bold', bg: 'linear-gradient(135deg, #9333ea 0%, #a855f7 100%)' }, // 紫色
    { icon: 'solar:shield-check-bold', bg: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' }, // 绿色
    { icon: 'solar:trend-up-bold', bg: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)' }, // 橙色
    { icon: 'solar:cpu-bold', bg: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)' }, // 粉色
    { icon: 'solar:database-bold', bg: 'linear-gradient(135deg, #06b6d4 0%, #22d3ee 100%)' }, // 青色
  ];
  
  // 使用更复杂的哈希算法，让颜色分布更均匀
  let hash = 0;
  for (let i = 0; i < firstChar.length; i++) {
    hash = ((hash << 5) - hash) + firstChar.charCodeAt(i);
    hash = hash & hash; // 转换为 32 位整数
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

// 生成生动的状态描述
function getAgentStatus(agent) {
  const loadPercent = agent.load_percent || 0;
  
  // 根据负载率生成状态
  if (loadPercent >= 90) {
    return '高负载';
  } else if (loadPercent >= 70) {
    return '高效';
  } else if (loadPercent >= 40) {
    return '运行中';
  } else {
    return '待机';
  }
}

function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [agents, setAgents] = useState([]); // 用于展示的在线员工（最多 100 个）
  const [onlineCount, setOnlineCount] = useState(0); // 在线员工总数
  const [bizLines, setBizLines] = useState([]); // 业务线效能数据
  const [suggestionLine, setSuggestionLine] = useState(null); // 效能最低的业务线
  const [carbonCount, setCarbonCount] = useState(0); // 碳基员工数

  // 创建 Agent 弹窗状态
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showListModal, setShowListModal] = useState(false); // 全员清单弹窗
  const [allAgents, setAllAgents] = useState([]); // 全员列表
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCnt, setTotalCnt] = useState(0);
  const [createForm, setCreateForm] = useState({
    agent_name: '',
    buz_line: '',
    job_desc: '',
    access_token: '',
    access_key: '',
    homeland_id: '',
    agent_id: '',
    target_num: '',
    cust_type: '',
    buz_type: ''
  });

  const today = new Date();
  const dateString = `今天是 ${today.getFullYear()}年${String(today.getMonth() + 1).padStart(2, '0')}月${String(today.getDate()).padStart(2, '0')}日`;

  const baseUrl = import.meta.env.VITE_API_BASE_URL;

  // API helper
  const api = async (path, body) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return res.json();
  };

  const fetchMetrics = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${baseUrl}/api/dashboard/metric`);
      const result = await response.json();
      if (result.code === "0000") {
        setMetrics(result.data);
        // 从后端数据获取碳基员工数
        if (result.data.carbon_tot) {
          setCarbonCount(result.data.carbon_tot);
        }
      }
    } catch (error) {
      console.error("同步失败:", error);
    } finally {
      setLoading(false);
    }
  };

  // 获取硅基员工列表
  const fetchAgents = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const allAgents = [];
      let page = 1;
      const pageSize = 100;
      let hasMore = true;

      // 循环获取所有数据，统计在线员工总数
      while (hasMore) {
        const response = await fetch(`${baseUrl}/api/manage/list_agents`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ page: page, page_size: pageSize })
        });
        const result = await response.json();
        
        if (result.data && result.data.length > 0) {
          // 筛选在线员工
          const onlineAgents = result.data.filter(agent => agent.on_duty);
          allAgents.push(...onlineAgents);
          
          // 如果返回的数据少于 pageSize，说明已经是最后一页
          if (result.data.length < pageSize) {
            hasMore = false;
          }
          page++;
        } else {
          hasMore = false;
        }
      }

      // 设置在线员工总数
      setOnlineCount(allAgents.length);

      // 统计各业务线的效能数据
      const bizLineMap = {};
      allAgents.forEach(agent => {
        const buzLine = agent.buz_line || '其他业务线';
        if (!bizLineMap[buzLine]) {
          bizLineMap[buzLine] = {
            name: buzLine,
            agents: [],
            totalLoad: 0
          };
        }
        const load = agent.load_percent || 45;
        bizLineMap[buzLine].agents.push(agent);
        bizLineMap[buzLine].totalLoad += load;
      });

      // 转换为数组并设置固定效能值用于展示
      const bizLineData = Object.values(bizLineMap).map((line, index) => ({
        name: line.name,
        value: index === 0 ? 98 : index === 1 ? 85 : 100 // 固定效能值：98%、85%、100%
      })).slice(0, 3); // 只取前 3 条业务线

      setBizLines(bizLineData);

      // 找出效能最低的业务线，用于建议框
      if (bizLineData.length > 0) {
        const minLine = bizLineData.reduce((min, line) => line.value < min.value ? line : min, bizLineData[0]);
        setSuggestionLine(minLine);
      }

      // 只取前 100 个在线员工用于展示，并设置默认负载值
      const limitedAgents = allAgents.slice(0, 100).map((agent, index) => {
        if (agent.load_percent === undefined || agent.load_percent === null) {
          agent.load_percent = index === 0 ? 45 : index === 1 ? 92 : 45;
        }
        return agent;
      });
      
      setAgents(limitedAgents);
    } catch (error) {
      console.error("获取员工列表失败:", error);
    }
  };

  useEffect(() => {
    fetchMetrics();
    fetchAgents();
    const timer = setInterval(() => {
      fetchMetrics();
      fetchAgents();
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // 创建 Agent 相关函数
  const openCreateModal = () => setShowCreateModal(true);

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setCreateForm({
      agent_name: '',
      buz_line: '',
      job_desc: '',
      access_token: '',
      access_key: '',
      homeland_id: '',
      agent_id: '',
      target_num: '',
      cust_type: '',
      buz_type: ''
    });
  };

  // 全员清单相关函数
  const openListModal = async () => {
    setShowListModal(true);
    await loadAllAgents(1);
  };

  const closeListModal = () => {
    setShowListModal(false);
    setAllAgents([]);
    setCurrentPage(1);
  };

  const loadAllAgents = async (page) => {
    try {
      const result = await api('/api/manage/list_agents', {
        page: page,
        page_size: PAGE_SIZE
      });
      setTotalCnt(result.total_cnt || 0);
      setAllAgents(result.data || []);
      setCurrentPage(page);
    } catch (error) {
      console.error("加载全员列表失败:", error);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      loadAllAgents(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    const totalPages = Math.max(1, Math.ceil(totalCnt / PAGE_SIZE));
    if (currentPage < totalPages) {
      loadAllAgents(currentPage + 1);
    }
  };

  const submitCreate = async () => {
    const { agent_name, buz_line, job_desc, access_token, access_key } = createForm;
    if (!agent_name || !buz_line || !job_desc || !access_token || !access_key) {
      alert('请填写所有必填项');
      return;
    }

    const body = {
      agent_name,
      buz_line,
      job_desc,
      access_token,
      access_key
    };

    if (createForm.homeland_id) body.homeland_id = Number(createForm.homeland_id);
    if (createForm.agent_id) body.agent_id = Number(createForm.agent_id);
    if (createForm.target_num) body.target_num = Number(createForm.target_num);
    if (createForm.cust_type) body.cust_type = createForm.cust_type;
    if (createForm.buz_type) body.buz_type = createForm.buz_type;

    const res = await api('/api/manage/create_agent', body);
    if (res.status === 1) {
      closeCreateModal();
      fetchAgents(); // 刷新员工列表
    } else {
      alert('创建失败：' + res.info);
    }
  };

  const ratioData = metrics ? [
    { name: '硅基员工', value: metrics.onduty_si_tot, color: '#06B6D4', unit: 'Units' },
    { name: '碳基员工', value: metrics.carbon_tot, color: '#a855f7', unit: 'Humans' },
  ] : [];

  const renderActiveShape = (props) => {
    const RADIAN = Math.PI / 180;
    const {
      cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle,
      fill, payload, value
    } = props;

    const sin = Math.sin(-RADIAN * midAngle);
    const cos = Math.cos(-RADIAN * midAngle);
    const sx = cx + (outerRadius + 5) * cos;
    const sy = cy + (outerRadius + 5) * sin;
    const mx = cx + (outerRadius + 15) * cos;
    const my = cy + (outerRadius + 15) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 10;
    const ey = my;
    const textAnchor = cos >= 0 ? 'start' : 'end';

    return (
      <g>
        <Sector
          {...props}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 4}
          cornerRadius={5}
        />
        <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" className={styles.drawingLine} />
        <circle cx={ex} cy={ey} r={2} fill={fill} />
        <text x={ex + (cos >= 0 ? 1 : -1) * 8} y={ey} textAnchor={textAnchor} fill="#fff" fontSize="12px" className={styles.fadeInText}>{payload.name}</text>
        <text x={ex + (cos >= 0 ? 1 : -1) * 8} y={ey} dy={14} textAnchor={textAnchor} fill={fill} fontSize="11px" fontWeight="bold" className={styles.fadeInText}>
          {`${value} (${payload.unit})`}
        </text>
      </g>
    );
  };

  if (loading) {
    return (
      <div className={styles.dashboard} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#06B6D4' }}>
        <div className={styles.loadingPulse}>正在初始化硅碳协同链路...</div>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      <motion.h1
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={styles.pageTitle}
      >
        仪表盘
      </motion.h1>
      <p className={styles.subTitle}>{dateString}，系统运行良好。</p>

      <div className={styles.cardsGrid}>
        {/* 1. 总员工规模 */}
        <div className={styles.statCard}>
          <div className={styles.statCardHeader}>
            <div className={styles.iconWrapper}>
              <span className="iconify" data-icon="hugeicons:user-multiple" style={{ color: '#3b82f6' }}></span>
            </div>
            <span className={styles.engValue}>{onlineCount + carbonCount} Total</span>
          </div>
          <div className={styles.statInfo}>
            <p className={styles.statLabel}>总员工规模</p>
            <div className={styles.valueContainer}>
              <span className={styles.statValue}>{onlineCount + carbonCount}</span>
              <span className={styles.unit}>人</span>
            </div>
          </div>
        </div>

        {/* 2. 在线硅基员工数 */}
        <div className={`${styles.statCard} ${styles.statCardCyan}`}>
          <div className={styles.statCardHeader}>
            <div className={styles.iconWrapper}>
              <span className="iconify" data-icon="material-symbols:smart-toy-outline" style={{ color: '#06b6d4' }}></span>
            </div>
            <span className={styles.engValue} style={{ color: '#06b6d4' }}>{onlineCount} Units</span>
          </div>
          <div className={styles.statInfo}>
            <p className={styles.statLabel}>在线硅基员工数</p>
            <div className={styles.valueContainer}>
              <span className={styles.statValue} style={{ color: '#06b6d4' }}>{onlineCount}</span>
              <span className={styles.unit} style={{ color: '#06b6d4' }}>
                {metrics?.si_ratio_percent ? `占 ${metrics.si_ratio_percent}` : ''}
              </span>
            </div>
          </div>
        </div>

        {/* 3. 实有碳基员工 */}
        <div className={`${styles.statCard} ${styles.statCardPurple}`}>
          <div className={styles.statCardHeader}>
            <div className={styles.iconWrapper}>
              <span className="iconify" data-icon="ph:user-focus-duotone" style={{ color: '#a855f7' }}></span>
            </div>
            <span className={styles.engValue} style={{ color: '#a855f7' }}>118 Humans</span>
          </div>
          <div className={styles.statInfo}>
            <p className={styles.statLabel}>实有碳基员工</p>
            <div className={styles.valueContainer}>
              <span className={styles.statValue} style={{ color: '#a855f7' }}>118</span>
              <span className={styles.unit} style={{ color: '#a855f7' }}>人</span>
            </div>
          </div>
        </div>

        {/* 4. 构成硅碳比 */}
        <div className={`${styles.statCard} ${styles.statCardGreen} ${styles.ratioCard}`}>
          <div className={styles.statCardHeader}>
            <p className={styles.specialLabel}>构成硅碳比</p>
            <span className={styles.engValue} style={{ color: '#10b981' }}>1:13.1</span>
          </div>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className={styles.chartContainer}
          >
            <ResponsiveContainer width="100%" height={80}>
              <PieChart margin={{ top: 0, right: 70, bottom: 0, left: 70 }}>
                <Pie
                  activeIndex={activeIndex}
                  activeShape={renderActiveShape}
                  data={ratioData}
                  cx="50%" cy="50%"
                  innerRadius={28} outerRadius={38}
                  cornerRadius={6} paddingAngle={5}
                  dataKey="value" stroke="none"
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                >
                  {ratioData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </div>

      {/* 下方的大型操作区 */}
      <div className={styles.actionSection}>
        <div className={styles.rowContainer}>
          {/* 左侧：AI 硅基员工管理 */}
          <div className={`${styles.wideCard} ${styles.wideCardLeft}`}>
            <div className={styles.wideCardHeader}>
              <div className={styles.titleGroup}>
                <span className="iconify" data-icon="ph:sparkle-fill" style={{ color: '#FCD34D', fontSize: '20px' }}></span>
                <h3>AI 硅基员工管理</h3>
              </div>
              <div className={styles.headerActions}>
                <a href="#" className={styles.headerLink} onClick={(e) => { e.preventDefault(); openListModal(); }}>全员清单</a>
              </div>
            </div>

            {/* 信息卡片区 */}
            <div className={styles.infoSection}>
              <div className={styles.infoRow}>
                <div className={styles.infoItem}>
                  <div className={styles.infoIcon}>
                    <span className="iconify" data-icon="mdi:lightning-bolt-circle" style={{ color: '#F59E0B', fontSize: '18px' }}></span>
                  </div>
                  <div className={styles.infoText}>
                    <p className={styles.infoLabel}>核心指标：调用成功率/异常率、平均响应时长/时延、依赖资源健康度、异常恢复能力。</p>
                  </div>
                  <button className={styles.infoBtnOrange}>
                    查看监控大厅
                  </button>
                </div>
                <div className={styles.infoItem}>
                  <div className={styles.infoIcon}>
                    <span className="iconify" data-icon="solar:user-id-bold" style={{ color: '#3B82F6', fontSize: '18px' }}></span>
                  </div>
                  <div className={styles.infoText}>
                    <p className={styles.infoLabel}>硅基员工姓名、工号、部门归属、岗位名称、司龄、雇佣状态、核心职责、权限级别。</p>
                  </div>
                  <button className={styles.infoBtnBlue}>
                    配置入职信息
                  </button>
                </div>
              </div>
            </div>

            {/* 在线员工列表 */}
            <div className={styles.agentList}>
              {agents.length === 0 ? (
                <div className={styles.emptyAgents}>
                  <span className="iconify" data-icon="solar:robot-bold" style={{ fontSize: '32px', color: '#3f3f46' }}></span>
                  <p>暂无在线硅基员工</p>
                </div>
              ) : (
                agents.slice(0, 2).map((agent, index) => {
                  // 根据索引分配不同的颜色
                  const iconConfig = index === 0 
                    ? { icon: 'solar:chat-round-line-bold', bg: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)' }
                    : index === 1
                    ? { icon: 'solar:palette-bold', bg: 'linear-gradient(135deg, #9333ea 0%, #a855f7 100%)' }
                    : { icon: 'solar:shield-check-bold', bg: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' };
                  return (
                    <div key={index} className={styles.agentItem}>
                      <div className={styles.agentIcon} style={{ background: iconConfig.bg }}>
                        <span className={styles.agentIconText}>{agent.agent_name?.charAt(0) || 'A'}</span>
                      </div>
                      <div className={styles.agentInfo}>
                        <div className={styles.agentName}>{agent.agent_name}</div>
                        <div className={styles.agentDesc}>
                          <span className={styles.agentBuzType}>{agent.buz_type || agent.job_desc}</span>
                          <span className={styles.statusSeparator}> · </span>
                          <span className={styles.agentStatus}>{getAgentStatus(agent)}</span>
                        </div>
                      </div>
                      <div className={styles.agentLoad}>
                        <span className={styles.loadValue}>{agent.load_percent ?? 45}%</span>
                        <span className={styles.loadLabel}>负载</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <button className={styles.addAgentBtn} onClick={openCreateModal}>
              <span className="iconify" data-icon="material-symbols:add-circle-outline-rounded" style={{ marginRight: '6px', fontSize: '18px' }}></span>
              实例化新硅基员工
            </button>
          </div>

          {/* 右侧：业务线效能达成 */}
          <div className={`${styles.wideCard} ${styles.wideCardRight}`}>
            <div className={styles.wideCardHeader}>
              <div className={styles.titleGroup}>
                <span className="iconify" data-icon="solar:graph-up-bold" style={{ color: '#10b981', fontSize: '20px' }}></span>
                <h3>业务线效能达成</h3>
              </div>
              <a href="#" className={styles.headerLink}>效能视图</a>
            </div>

            <div className={styles.efficiencyList}>
              {bizLines.length === 0 ? (
                <div className={styles.emptyEfficiency}>暂无业务线数据</div>
              ) : (
                bizLines.map((line, index) => {
                  const colorConfig = index === 0 
                    ? { color: '#10b981', bg: 'linear-gradient(90deg, #10b981 0%, #34d399 100%)' }
                    : index === 1
                    ? { color: '#6366f1', bg: 'linear-gradient(90deg, #6366f1 0%, #818cf8 100%)' }
                    : { color: '#f59e0b', bg: 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)' };
                  return (
                    <div key={index} className={styles.efficiencyItem}>
                      <div className={styles.efficiencyHeader}>
                        <span className={styles.efficiencyName}>{line.name}</span>
                        <span className={styles.efficiencyValue} style={{ color: colorConfig.color }}>{line.value}%</span>
                      </div>
                      <div className={styles.progressBar}>
                        <div className={styles.progressFill} style={{ width: `${line.value}%`, background: colorConfig.bg }}></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className={styles.suggestionBox}>
              <span className="iconify" data-icon="solar:info-circle-bold" style={{ color: '#6366f1', fontSize: '18px', marginRight: '8px' }}></span>
              <span className={styles.suggestionText}>
                建议：{suggestionLine?.name || '某业务线'}压力趋紧，可从行政冗余中动态调度。
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 创建 Agent 弹窗 */}
      <AnimatePresence>
        {showCreateModal && (
          <div className={styles.modalBackdrop} onClick={closeCreateModal}>
            <motion.div
              className={styles.modal}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2>添加 Agent</h2>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>名称 <span className={styles.required}>*</span></label>
                  <input
                    value={createForm.agent_name}
                    onChange={(e) => setCreateForm({ ...createForm, agent_name: e.target.value })}
                    placeholder="请输入硅基员工名称"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>业务线 <span className={styles.required}>*</span></label>
                  <input
                    value={createForm.buz_line}
                    onChange={(e) => setCreateForm({ ...createForm, buz_line: e.target.value })}
                    placeholder="请输入业务线"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>岗位职责 <span className={styles.required}>*</span></label>
                  <input
                    value={createForm.job_desc}
                    onChange={(e) => setCreateForm({ ...createForm, job_desc: e.target.value })}
                    placeholder="请输入岗位职责"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Access Token <span className={styles.required}>*</span></label>
                  <input
                    value={createForm.access_token}
                    onChange={(e) => setCreateForm({ ...createForm, access_token: e.target.value })}
                    placeholder="请输入 Access Token"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Access Key <span className={styles.required}>*</span></label>
                  <input
                    value={createForm.access_key}
                    onChange={(e) => setCreateForm({ ...createForm, access_key: e.target.value })}
                    placeholder="请输入 Access Key"
                  />
                </div>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>空间 ID</label>
                    <input
                      type="number"
                      value={createForm.homeland_id}
                      onChange={(e) => setCreateForm({ ...createForm, homeland_id: e.target.value })}
                      placeholder="可选"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Agent ID</label>
                    <input
                      type="number"
                      value={createForm.agent_id}
                      onChange={(e) => setCreateForm({ ...createForm, agent_id: e.target.value })}
                      placeholder="可选"
                    />
                  </div>
                </div>
                <div className={styles.formRow3}>
                  <div className={styles.formGroup}>
                    <label>目标数</label>
                    <input
                      type="number"
                      value={createForm.target_num}
                      onChange={(e) => setCreateForm({ ...createForm, target_num: e.target.value })}
                      placeholder="可选"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>客户类型</label>
                    <input
                      value={createForm.cust_type}
                      onChange={(e) => setCreateForm({ ...createForm, cust_type: e.target.value })}
                      placeholder="可选"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>业务类型</label>
                    <input
                      value={createForm.buz_type}
                      onChange={(e) => setCreateForm({ ...createForm, buz_type: e.target.value })}
                      placeholder="可选"
                    />
                  </div>
                </div>
              </div>
              <div className={styles.modalActions}>
                <button onClick={closeCreateModal} className={styles.cancelBtn}>取消</button>
                <button onClick={submitCreate} className={styles.confirmBtn}>确认</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 全员清单弹窗 */}
      <AnimatePresence>
        {showListModal && (
          <div className={styles.modalBackdrop} onClick={closeListModal}>
            <motion.div
              className={`${styles.modal} ${styles.listModal}`}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.listModalHeader}>
                <h2>硅基员工全员清单</h2>
                <button className={styles.closeBtn} onClick={closeListModal}>
                  <span className="iconify" data-icon="material-symbols:close"></span>
                </button>
              </div>

              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>业务线</th>
                      <th>名称</th>
                      <th>职责</th>
                      <th>空间 ID</th>
                      <th>Agent ID</th>
                      <th>目标数</th>
                      <th>客户类型</th>
                      <th>业务类型</th>
                      <th>在线</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allAgents.length === 0 ? (
                      <tr>
                        <td colSpan="9" className={styles.emptyRow}>暂无数据</td>
                      </tr>
                    ) : (
                      allAgents.map((agent, index) => (
                        <motion.tr
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: index * 0.03 }}
                        >
                          <td>{agent.buz_line || '-'}</td>
                          <td className={styles.nameCell}>{agent.agent_name || '-'}</td>
                          <td>{agent.job_desc || '-'}</td>
                          <td>{agent.homeland_id ?? '-'}</td>
                          <td>{agent.agent_id ?? '-'}</td>
                          <td>{agent.target_num ?? '-'}</td>
                          <td>{agent.cust_type || '-'}</td>
                          <td>{agent.buz_type || '-'}</td>
                          <td>
                            <span className={`${styles.statusDot} ${agent.on_duty ? styles.online : styles.offline}`}></span>
                            {agent.on_duty ? '是' : '否'}
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className={styles.pagination}>
                <span>共 {totalCnt} 条，第 {currentPage} / {Math.max(1, Math.ceil(totalCnt / PAGE_SIZE))} 页</span>
                <div className={styles.pageButtons}>
                  <button
                    onClick={handlePrevPage}
                    disabled={currentPage <= 1}
                    className={styles.pageBtn}
                  >
                    上一页
                  </button>
                  <button
                    onClick={handleNextPage}
                    disabled={currentPage >= Math.max(1, Math.ceil(totalCnt / PAGE_SIZE))}
                    className={styles.pageBtn}
                  >
                    下一页
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Dashboard;
