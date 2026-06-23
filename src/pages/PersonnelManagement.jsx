import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, ComposedChart, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { motion } from 'motion/react';
import CountUp from '../components/Countup';
import styles from './PersonnelManagement.module.css';

// 岗位结构分布颜色（支持最多 12 种）
const POSITION_COLORS = ['#3B82F6', '#60A5FA', '#93C5FD', '#10B981', '#34D399', '#6EE7B7', '#F59E0B', '#FBBF24', '#FCD34D', '#EF4444', '#F87171', '#FB923C'];

function PersonnelManagement() {
  const [metrics, setMetrics] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [positionData, setPositionData] = useState([]);
  const [salaryData, setSalaryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePieIndex, setActivePieIndex] = useState(null);

  // 人员结构分布 - 当前选中的维度
  const [activeStructureTab, setActiveStructureTab] = useState('position'); // position, level, tenure, age

  // 月度统计分析数据
  const [turnoverData, setTurnoverData] = useState([]); // 月度离职率
  const [conversionData, setConversionData] = useState([]); // 月度转正率
  const [attendanceData, setAttendanceData] = useState([]); // 月度考勤
  const [joinRateData, setJoinRateData] = useState([]); // 入职率
  const [leaveRateData, setLeaveRateData] = useState([]); // 离职率
  const [headcountData, setHeadcountData] = useState([]); // 在编/定编人数
  const [budgetData, setBudgetData] = useState([]); // 预算使用数据

  // 总人数（与仪表盘保持一致）
  const [totalEmployees, setTotalEmployees] = useState(0);

  // 获取人员管理数据
  const fetchPersonnelData = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${baseUrl}/api/personnel/metrics`);
      const result = await response.json();
      if (result.code === "0000") {
        setMetrics(result.data.metrics);
        setTrendData(result.data.trendData || []);
        setPositionData(result.data.positionData || []);
        setSalaryData(result.data.salaryData || []);
        setTurnoverData(result.data.turnoverData || []);
        setConversionData(result.data.conversionData || []);
        setAttendanceData(result.data.attendanceData || []);
        setJoinRateData(result.data.joinRateData || []);
        setLeaveRateData(result.data.leaveRateData || []);
        setHeadcountData(result.data.headcountData || []);
      }
    } catch (error) {
      console.error("获取人员管理数据失败:", error);
    } finally {
      setLoading(false);
    }
  };

  // 获取仪表盘总人数数据（与仪表盘保持一致）
  const fetchDashboardMetrics = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${baseUrl}/api/dashboard/metric`);
      const result = await response.json();
      if (result.code === "0000") {
        const onlineCount = result.data.onduty_si_tot || 0;
        const carbonCount = result.data.carbon_tot || 0;
        const total = onlineCount + carbonCount;
        setTotalEmployees(total);
      }
    } catch (error) {
      console.error("获取仪表盘数据失败:", error);
    }
  };

  useEffect(() => {
    fetchPersonnelData();
    fetchDashboardMetrics();
    // 每 30 秒刷新一次
    const timer = setInterval(() => {
      fetchPersonnelData();
      fetchDashboardMetrics();
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // 动态生成近 12 个月（从当前月份往前推 11 个月）
  // 包含人数和比率数据
  const generateLast12Months = () => {
    const months = [];
    const now = new Date();
    // 原始数据：入职和离职的人数（单位：人）
    // 注意：最后一个月（当前月）的数据需要与顶部卡片保持一致
    const currentMonthJoin = metrics?.newJoiners || 28; // 与"本月新入职"卡片一致
    const currentMonthLeave = metrics?.resignations || 5; // 与"本月离职人数"卡片一致
    const joinBase = [12, 15, 11, 23, 21, 18, 15, 12, 8, 25, 21, currentMonthJoin];
    const leaveBase = [8, 9, 10, 7, 8, 9, 10, 11, 13, 6, 7, currentMonthLeave];
    // 使用动态总人数（与仪表盘保持一致，与"在岗总人数"卡片一致）
    const baseTotalEmployees = totalEmployees || 1248;

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const index = 11 - i;
      months.push({
        month: `${d.getMonth() + 1}月`,
        join: joinBase[index],
        leave: leaveBase[index],
        joinRate: parseFloat(((joinBase[index] / baseTotalEmployees) * 100).toFixed(1)),
        leaveRate: parseFloat(((leaveBase[index] / baseTotalEmployees) * 100).toFixed(1))
      });
    }
    return months;
  };

  const defaultTrendData = generateLast12Months();

  // 动态生成近 12 个月在编/定编人数数据
  const generateLast12MonthsHeadcount = () => {
    const months = [];
    const now = new Date();
    // 当前月实际在岗人数（与"在岗总人数"卡片一致）
    const currentMonthActual = totalEmployees || 1248;
    // 当前月入职和离职人数（与顶部卡片一致）
    const currentMonthJoin = metrics?.newJoiners || 28;
    const currentMonthLeave = metrics?.resignations || 5;

    // 入/离职趋势的基准数据（与 generateLast12Months 保持一致）
    const joinBase = [12, 15, 11, 23, 21, 18, 15, 12, 8, 25, 21, currentMonthJoin];
    const leaveBase = [8, 9, 10, 7, 8, 9, 10, 11, 13, 6, 7, currentMonthLeave];

    // 从当前月（第 12 个月）倒推各月在编人数
    // 逻辑：上月人数 = 本月人数 - 本月入职 + 本月离职
    let actualHeadcountBase = new Array(12);
    actualHeadcountBase[11] = currentMonthActual; // 当前月使用实际值

    // 从第 11 个月倒推到第 0 个月
    for (let i = 10; i >= 0; i--) {
      // 上月人数 = 本月人数 - 本月入职 + 本月离职
      actualHeadcountBase[i] = actualHeadcountBase[i + 1] - joinBase[i + 1] + leaveBase[i + 1];
    }

    // 定编人数（相对稳定）- 根据在编人数动态设置，确保编制使用率保持在 75% 以上
    // 编制使用率 = 在编人数 / 定编人数，目标 80%-95%
    const plannedHeadcountBase = [];
    const currentMonthIndex = now.getMonth(); // 当前月份（0-11）
    
    for (let i = 0; i < 12; i++) {
      // 计算实际月份（0=1 月，11=12 月）
      const actualMonth = (currentMonthIndex - 11 + i + 12) % 12;
      
      if (i === 11 || i === 10) {
        // 当前月和上月：定编小于在编，制造超编（使用率 > 100%）
        const planned = Math.round(actualHeadcountBase[i] * 0.92);  // 定编 = 在编 × 0.92，使用率约 108.7%
        plannedHeadcountBase.push(planned);
      } else {
        // 其他月份：定编 = 在编 / 目标使用率 (80%-91%)，确保使用率不低于 75%
        const targetUtilization = 0.80 + (i * 0.01); // 从 80% 逐月递增到 90%
        const planned = Math.round(actualHeadcountBase[i] / targetUtilization);
        plannedHeadcountBase.push(planned);
      }
    }
    // 说明：4 月空编 170 人，7 月空编 5 人，12 月超编 35 人
    
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const index = 11 - i;
      const planned = plannedHeadcountBase[index];
      const actual = actualHeadcountBase[index];
      const isOverstaffed = actual > planned;
      
      months.push({
        month: `${d.getMonth() + 1}月`,
        planned: planned,
        actual: actual,
        vacancy: isOverstaffed ? 0 : planned - actual, // 空编人数（超编时为 0）
        overstaffed: isOverstaffed ? actual - planned : 0, // 超编人数（未超编时为 0）
        utilization: parseFloat(((actual / planned) * 100).toFixed(1))
      });
    }
    return months;
  };

  const defaultHeadcountData = generateLast12MonthsHeadcount();

  // 动态生成近 12 个月预算使用数据
  const generateLast12MonthsBudget = () => {
    const months = [];
    const now = new Date();

    // 基准预算数据（单位：百万元）- 逐月递增，符合年度预算规律
    const baseBudget = [150, 155, 160, 165, 170, 175, 180, 185, 190, 195, 200, 205];
    // 基准实际支出数据（单位：百万元）- 有波动，部分月份超支，部分有剩余
    // 设计逻辑：年初控制较好有剩余，年中有波动，年末冲刺可能超支
    // 使用率分布：92%~98%（有剩余），101%~103%（超支）
    const baseActual = [138, 143, 152, 158, 166, 179, 184, 181, 188, 194, 197, 212];

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const index = 11 - i;
      // 使用固定数据，不缩放
      const budget = baseBudget[index];
      const actual = baseActual[index];
      const isOverBudget = actual > budget;
      const usageRate = parseFloat(((actual / budget) * 100).toFixed(1));

      months.push({
        month: `${d.getMonth() + 1}月`,
        budget: budget,
        actual: actual,
        remaining: isOverBudget ? 0 : budget - actual, // 剩余预算（超支时为 0）
        overBudget: isOverBudget ? actual - budget : 0, // 超支金额（未超支时为 0）
        usageRate: usageRate // 预算使用率
      });
    }
    return months;
  };

  const defaultBudgetData = generateLast12MonthsBudget();

  const defaultPositionData = [
    { name: '前台业务', value: 45 },
    { name: '中台合规', value: 30 },
    { name: '后台支持', value: 25 }
  ];

  // 职级结构数据
  const defaultLevelData = [
    { name: '高层', value: 5 },
    { name: '中层', value: 25 },
    { name: '基层', value: 55 },
    { name: '操作层', value: 15 }
  ];

  // 司龄结构数据
  const defaultTenureData = [
    { name: '1 年以下', value: 20 },
    { name: '1-3 年', value: 35 },
    { name: '3-5 年', value: 25 },
    { name: '5-10 年', value: 15 },
    { name: '10 年以上', value: 5 }
  ];

  // 年龄结构数据
  const defaultAgeData = [
    { name: '25 岁以下', value: 15 },
    { name: '25-30 岁', value: 35 },
    { name: '30-40 岁', value: 30 },
    { name: '40-50 岁', value: 15 },
    { name: '50 岁以上', value: 5 }
  ];

  // 根据当前选中的维度返回对应的数据
  const getStructureData = () => {
    switch (activeStructureTab) {
      case 'level':
        return positionData.length > 0 ? positionData : defaultLevelData;
      case 'tenure':
        return positionData.length > 0 ? positionData : defaultTenureData;
      case 'age':
        return positionData.length > 0 ? positionData : defaultAgeData;
      default:
        return positionData.length > 0 ? positionData : defaultPositionData;
    }
  };

  // 各维度颜色配置
  const getStructureColors = () => {
    switch (activeStructureTab) {
      case 'level':
        return ['#1E3A8A', '#3B82F6', '#60A5FA', '#93C5FD']; // 深蓝到浅蓝
      case 'tenure':
        return ['#059669', '#10B981', '#34D399', '#6EE7B7', '#A7F3D0']; // 绿色系
      case 'age':
        return ['#7C3AED', '#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE']; // 紫色系
      default:
        return POSITION_COLORS;
    }
  };

  // 动态生成近 6 个月薪酬数据
  const generateLast6MonthsSalary = () => {
    const salaryBase = [15, 16, 22, 18, 17.5, 19.5];
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const index = 5 - i;
      months.push({
        month: `${d.getMonth() + 1}月`,
        salary: salaryBase[index]
      });
    }
    return months;
  };

  const defaultSalaryData = generateLast6MonthsSalary();

  // 动态生成近 6 个月离职率数据
  const generateLast6MonthsTurnover = () => {
    const turnoverBase = [2.1, 1.8, 3.2, 2.5, 1.9, 2.3];
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const index = 5 - i;
      months.push({
        month: `${d.getMonth() + 1}月`,
        turnover: turnoverBase[index]
      });
    }
    return months;
  };

  const defaultTurnoverData = generateLast6MonthsTurnover();

  // 动态生成近 6 个月转正率数据
  const generateLast6MonthsConversion = () => {
    const conversionBase = [92, 94, 89, 91, 93, 95];
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const index = 5 - i;
      months.push({
        month: `${d.getMonth() + 1}月`,
        conversion: conversionBase[index]
      });
    }
    return months;
  };

  const defaultConversionData = generateLast6MonthsConversion();

  // 动态生成近 6 个月考勤数据
  const generateLast6MonthsAttendance = () => {
    const attendanceBase = [98.5, 97.8, 96.2, 98.1, 97.5, 98.3];
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const index = 5 - i;
      months.push({
        month: `${d.getMonth() + 1}月`,
        attendance: attendanceBase[index]
      });
    }
    return months;
  };

  const defaultAttendanceData = generateLast6MonthsAttendance();

  // 副标题：当日日期
  const today = new Date();
  const dateString = `${today.getFullYear()}年${String(today.getMonth() + 1).padStart(2, '0')}月${String(today.getDate()).padStart(2, '0')}日`;

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingText}>正在加载人员管理数据...</div>
      </div>
    );
  }

  return (
    <div className={styles.personnelManagement}>
      {/* 页面头部 */}
      <div className={styles.pageHeader}>
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={styles.pageTitle}
          >
            人员管理 (Personnel)
          </motion.h1>
          <p className={styles.subTitle}>HR 指挥中心 | {dateString} 数据更新</p>
        </div>
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className={styles.onboardBtn}
        >
          <span className="iconify" data-icon="solar:user-add-bold"></span>
          发起入职流程
        </motion.button>
      </div>

      {/* 顶部指标卡片 */}
      <div className={styles.cardsGrid}>
        {/* 在岗总人数 - 与仪表盘总员工规模保持一致 */}
        <motion.div className={`${styles.statCard}`} whileHover="hover">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className={styles.statLine1}>
              <span className="iconify" data-icon="hugeicons:user-multiple"></span>
              <span className={styles.statLabel}>在岗总人数</span>
            </div>
            <div className={styles.statLine2}><CountUp to={totalEmployees || (metrics?.totalOnDuty?.toLocaleString() || 1248)} /></div>
            <div className={styles.statLine3}>
              <span className="iconify" data-icon="solar:arrow-line-up-right"></span>
              +5% 同比
            </div>
          </div>
        </motion.div>

        {/* 本月新入职 */}
        <motion.div className={`${styles.statCard} ${styles.statCardBlue}`} whileHover="hover">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className={styles.statLine1}>
              <span className="iconify" data-icon="solar:user-plus-bold"></span>
              <span className={styles.statLabel}>本月新入职</span>
            </div>
            <div className={styles.statLine2}><CountUp to={metrics?.newJoiners?.toLocaleString() || 28} /></div>
            <div className={styles.statLine3Link}>点击查看名单</div>
          </div>
        </motion.div>

        {/* 本月离职人数 */}
        <motion.div className={`${styles.statCard} ${styles.statCardRed}`} whileHover="hover">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className={styles.statLine1}>
              <span className="iconify" data-icon="solar:logout-bold"></span>
              <span className={styles.statLabel}>本月离职人数</span>
            </div>
            <div className={styles.statLine2}><CountUp to={metrics?.resignations?.toLocaleString() || 5} /></div>
            <div className={styles.statLine3Alert}>
              <span className="iconify" data-icon="solar:danger-circle-bold"></span>
              异常离职 1
            </div>
          </div>
        </motion.div>

        {/* 人才储备缺口 */}
        <motion.div className={`${styles.statCard} ${styles.statCardOrange}`} whileHover="hover">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className={styles.statLine1}>
              <span className="iconify" data-icon="solar:users-group-rounded-bold"></span>
              <span className={styles.statLabel}>人才储备缺口</span>
            </div>
            <div className={styles.statLine2}><CountUp to={metrics?.talentGap?.toLocaleString() || 10} /></div>
            <div className={styles.statLine3}>AI 预测中...</div>
          </div>
        </motion.div>
      </div>

      {/* 中间图表区域 */}
      <div className={styles.chartsRow}>
        {/* 入/离职趋势 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className={styles.chartCard}
        >
          <h3 className={styles.chartTitle}>入/离职趋势 (12 个月)</h3>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={trendData.length > 0 ? trendData : defaultTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
                <YAxis 
                  yAxisId="left" 
                  stroke="#6B7280" 
                  fontSize={12} 
                  label={{ value: '人数', angle: -90, position: 'insideLeft', fill: '#6B7280' }} 
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right" 
                  stroke="#6B7280" 
                  fontSize={12} 
                  unit="%"
                  label={{ value: '比率', angle: 90, position: 'insideRight', fill: '#6B7280' }} 
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value, name) => {
                    if (name === '入职率' || name === '离职率') {
                      return [`${value}%`, name];
                    }
                    return [value, name];
                  }}
                />
                <Legend />
                {/* 入职人数 - 柱状图 */}
                <Bar
                  yAxisId="left"
                  dataKey="join"
                  fill="#3B82F6"
                  name="入职"
                  radius={[4, 4, 0, 0]}
                />
                {/* 离职人数 - 柱状图 */}
                <Bar
                  yAxisId="left"
                  dataKey="leave"
                  fill="#EF4444"
                  name="离职"
                  radius={[4, 4, 0, 0]}
                />
                {/* 入职率 - 折线图 */}
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="joinRate"
                  stroke="#60A5FA"
                  strokeWidth={2}
                  dot={{ fill: '#60A5FA', r: 3 }}
                  activeDot={{ r: 5 }}
                  name="入职率"
                />
                {/* 离职率 - 折线图 */}
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="leaveRate"
                  stroke="#F87171"
                  strokeWidth={2}
                  dot={{ fill: '#F87171', r: 3 }}
                  activeDot={{ r: 5 }}
                  name="离职率"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* 人员结构分布 */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className={styles.chartCard}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 className={styles.chartTitle} style={{ margin: 0 }}>人员结构分布</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setActiveStructureTab('position')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  background: activeStructureTab === 'position' ? '#3B82F6' : '#374151',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                岗位
              </button>
              <button
                onClick={() => setActiveStructureTab('level')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  background: activeStructureTab === 'level' ? '#3B82F6' : '#374151',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                职级
              </button>
              <button
                onClick={() => setActiveStructureTab('tenure')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  background: activeStructureTab === 'tenure' ? '#3B82F6' : '#374151',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                司龄
              </button>
              <button
                onClick={() => setActiveStructureTab('age')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  background: activeStructureTab === 'age' ? '#3B82F6' : '#374151',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                年龄
              </button>
            </div>
          </div>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={getStructureData()}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name}`}
                  labelLine={false}
                  activeIndex={activePieIndex}
                  activeShape={{ outerRadius: 105 }}
                  onMouseEnter={(_, index) => setActivePieIndex(index)}
                  onMouseLeave={() => setActivePieIndex(null)}
                >
                  {getStructureData().map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getStructureColors()[index % getStructureColors().length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* 在编/定编人数趋势 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className={styles.chartCardFull}
      >
        <h3 className={styles.chartTitle}>在编/定编人数趋势 (12 个月)</h3>
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={headcountData.length > 0 ? headcountData : defaultHeadcountData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
              <YAxis
                yAxisId="left"
                stroke="#6B7280"
                fontSize={12}
                label={{ value: '人数', angle: -90, position: 'insideLeft', fill: '#6B7280' }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6B7280"
                fontSize={12}
                unit="%"
                label={{ value: '编制使用率', angle: 90, position: 'insideRight', fill: '#6B7280' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value, name) => {
                  if (name === '编制使用率') {
                    return [`${value}%`, name];
                  }
                  // 值为 0 时不显示
                  if (value === 0) {
                    return null;
                  }
                  return [value, name];
                }}
              />
              <Legend />
              {/* 在编人数 - 柱状图（蓝色，底部） */}
              <Bar
                yAxisId="left"
                dataKey="actual"
                stackId="a"
                fill="#3B82F6"
                name="在编人数"
              />
              {/* 空编人数 - 柱状图（灰色，堆叠在蓝色上方） */}
              <Bar
                yAxisId="left"
                dataKey="vacancy"
                stackId="a"
                fill="#4B5563"
                name="空编人数"
              />
              {/* 超编人数 - 柱状图（红色，堆叠在上方，与空编互斥） */}
              <Bar
                yAxisId="left"
                dataKey="overstaffed"
                stackId="a"
                fill="#EF4444"
                name="超编人数"
              />
              {/* 编制使用率 - 折线图 */}
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="utilization"
                stroke="#F59E0B"
                strokeWidth={2}
                dot={{ fill: '#F59E0B', r: 3 }}
                activeDot={{ r: 5 }}
                name="编制使用率"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* 月度统计分析图表行 */}
      <div className={styles.chartsRow}>
        {/* 月度转正率趋势 */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className={styles.chartCard}
        >
          <h3 className={styles.chartTitle}>月度转正率趋势 (%)</h3>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={conversionData.length > 0 ? conversionData : defaultConversionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
                <YAxis stroke="#6B7280" fontSize={12} unit="%" domain={[80, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value) => [`${value}%`, '转正率']}
                />
                <Line
                  type="monotone"
                  dataKey="conversion"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ fill: '#10B981', r: 4 }}
                  activeDot={{ r: 6 }}
                  name="转正率"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* 月度出勤率趋势 */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className={styles.chartCard}
        >
          <h3 className={styles.chartTitle}>月度出勤率趋势 (%)</h3>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={attendanceData.length > 0 ? attendanceData : defaultAttendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
                <YAxis stroke="#6B7280" fontSize={12} unit="%" domain={[90, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1F2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value) => [`${value}%`, '出勤率']}
                />
                <Line
                  type="monotone"
                  dataKey="attendance"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  dot={{ fill: '#8B5CF6', r: 4 }}
                  activeDot={{ r: 6 }}
                  name="出勤率"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* 成本分析标题 */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6 }}
        className={styles.costSectionHeader}
      >
        <div className={styles.dividerLine}></div>
        <h2 className={styles.sectionTitleCapsule}>
          成本分析
        </h2>
        <div className={styles.dividerLine}></div>
      </motion.div>

      {/* 底部薪酬成本趋势 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className={styles.chartCardFull}
      >
        <h3 className={styles.chartTitle}>薪酬成本趋势 (百万/月)</h3>
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={salaryData.length > 0 ? salaryData : defaultSalaryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
              <YAxis stroke="#6B7280" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value) => [`${value} 百万`, '薪酬成本']}
              />
              <Bar
                dataKey="salary"
                fill="#3B82F6"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* 预算使用趋势 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className={styles.chartCardFull}
      >
        <h3 className={styles.chartTitle}>预算使用趋势 (12 个月)</h3>
        <div className={styles.chartContainer}>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={budgetData.length > 0 ? budgetData : defaultBudgetData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#6B7280" fontSize={12} />
              <YAxis
                yAxisId="left"
                stroke="#6B7280"
                fontSize={12}
                label={{ value: '百万元', angle: -90, position: 'insideLeft', fill: '#6B7280' }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6B7280"
                fontSize={12}
                unit="%"
                label={{ value: '预算使用率', angle: 90, position: 'insideRight', fill: '#6B7280' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff'
                }}
                formatter={(value, name) => {
                  if (name === '预算使用率') {
                    return [`${value}%`, name];
                  }
                  // 值为 0 时不显示
                  if (value === 0) {
                    return null;
                  }
                  return [`${value} 百万元`, name];
                }}
              />
              <Legend />
              {/* 实际支出 - 柱状图（绿色，底部） */}
              <Bar
                yAxisId="left"
                dataKey="actual"
                fill="#10B981"
                name="实际支出"
                stackId="a"
                radius={[4, 4, 0, 0]}
              />
              {/* 剩余预算 - 柱状图（灰色，堆叠在实际支出上方） */}
              <Bar
                yAxisId="left"
                dataKey="remaining"
                fill="#4B5563"
                name="剩余预算"
                stackId="a"
                radius={[4, 4, 0, 0]}
              />
              {/* 超支金额 - 柱状图（红色，堆叠在上方，与剩余互斥） */}
              <Bar
                yAxisId="left"
                dataKey="overBudget"
                fill="#EF4444"
                name="超支金额"
                stackId="a"
                radius={[4, 4, 0, 0]}
              />
              {/* 预算使用率 - 折线图 */}
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="usageRate"
                stroke="#F59E0B"
                strokeWidth={2}
                dot={{ fill: '#F59E0B', r: 3 }}
                activeDot={{ r: 5 }}
                name="预算使用率"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}

export default PersonnelManagement;
