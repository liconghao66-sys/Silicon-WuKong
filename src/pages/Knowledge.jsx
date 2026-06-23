import React, { useState } from 'react';
import styles from './Knowledge.module.css';
import { motion } from "motion/react";

function Knowledge() {
  const [activeTab, setActiveTab] = useState('all');

  const today = new Date();
  const dateString = `${today.getFullYear()}年${String(today.getMonth() + 1).padStart(2, '0')}月${String(today.getDate()).padStart(2, '0')}日`;

  const coreCourses = [
    {
      id: 1,
      title: '硅基员工基础操作指南',
      description: '涵盖信贷、财富、对公等不同场景管理的日常操作',
      lessons: 12,
      learners: '5.6k',
      tag: '基础入门',
      tagColor: '#10b981',
      icon: 'hugeicons:code',
      iconBg: '#eef2ff',
      iconColor: '#6366f1',
      url: 'https://alidocs.dingtalk.com/i/nodes/1DKw2zgV2vlXnK7BCBzawOEgVB5r9YAn?utm_scene=team_space',
    },
    {
      id: 2,
      title: 'AI Agent 配置与维护课程',
      description: '深度解读模型参数调优与业务逻辑注入',
      lessons: 8,
      learners: '3.2k',
      tag: '技术进阶',
      tagColor: '#3b82f6',
      icon: 'hugeicons:settings-02',
      iconBg: '#f0fdf4',
      iconColor: '#22c55e',
      url: 'https://alidocs.dingtalk.com/i/nodes/P0MALyR8knB9GzdkUQqXE0kRJ3bzYmDO?utm_scene=team_space',
    },
    {
      id: 3,
      title: '硅基员工绩效监控与优化',
      description: '通过数据看板提升ROI，实现漏斗精准转化',
      lessons: null,
      learners: null,
      tag: '完成复测',
      tagColor: '#a855f7',
      icon: 'hugeicons:chart-line-data-01',
      iconBg: '#faf5ff',
      iconColor: '#a855f7',
      progress: 80,
    },
  ];

  const specializedModules = [
    {
      id: 4,
      title: '数据安全与合规操作',
      description: '金融级隐私保护协议及硅基员工合规边界',
      status: 'completed',
      statusIcon: 'hugeicons:checkmark-circle-02',
      statusColor: '#10b981',
      borderColor: '#f59e0b',
    },
    {
      id: 5,
      title: '问题诊断与故障排除',
      description: '常见响应延迟、逻辑死循环及网络异常排查方法',
      status: 'attention',
      statusIcon: 'hugeicons:alert-circle',
      statusColor: '#ef4444',
      borderColor: '#ef4444',
    },
  ];

  const resources = [
    { id: 1, name: '信贷员工Q&A库.xlsx', icon: 'hugeicons:file-01', color: '#3b82f6' },
    { id: 2, name: '快速部署视频教程 (3min)', icon: 'hugeicons:play-circle', color: '#10b981' },
    { id: 3, name: '合规话术模板2026版', icon: 'hugeicons:book-02', color: '#a855f7' },
  ];

  return (
    <div className={styles.knowledge}>
      <div className={styles.headerSection}>
        <div className={styles.titleWrapper}>
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={styles.pageTitle}
          >
            悟空云学院 (Silicon-based Training)
          </motion.h1>
          <p className={styles.subTitle}>{dateString}，欢迎回来，开启您的智能体管理进阶之旅</p>
        </div>
        <button className={styles.certBtn}>
          <span className="iconify" data-icon="hugeicons:certificate-01" style={{ fontSize: '16px' }}></span>
          技能认证考试
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className={styles.heroBanner}
      >
        <div className={styles.heroContent}>
          <h2 className={styles.heroTitle}>硅基员工实操专家认证项目</h2>
          <p className={styles.heroDesc}>
            系统化掌握信贷、财富、对公等多类型AI Agent的配置与优化，全面提升数字劳动力管理效能。
          </p>
          <div className={styles.heroActions}>
            <button className={styles.heroStartBtn} onClick={() => window.open('https://brcc.zhixueyun.com/#/study/subject/detail/99@@131659786989259288', '_blank')}>开始学习</button>
            <button className={styles.heroOutlineBtn}>教学大纲</button>
          </div>
        </div>
        <div className={styles.heroDecoration}>
          <span className="iconify" data-icon="hugeicons:artificial-intelligence-04" style={{ fontSize: '120px', opacity: 0.15, color: '#fff' }}></span>
        </div>
      </motion.div>

      <div className={styles.mainLayout}>
        <div className={styles.leftColumn}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={styles.sectionBlock}
          >
            <div className={styles.sectionHeader}>
              <div className={styles.sectionTitleRow}>
                <span className={styles.sectionDot} style={{ background: '#3b82f6' }}></span>
                <h2 className={styles.sectionTitle}>核心操作课程</h2>
              </div>
              <button className={styles.viewAllBtn}>全部资源</button>
            </div>

            <div className={styles.courseGrid}>
              {coreCourses.map((course, index) => (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className={styles.courseCard}
                >
                  <div className={styles.courseTop}>
                    <div
                      className={styles.courseIcon}
                      style={{ backgroundColor: course.iconBg }}
                    >
                      <span
                        className="iconify"
                        data-icon={course.icon}
                        style={{ fontSize: '28px', color: course.iconColor }}
                      ></span>
                    </div>
                    <span
                      className={styles.courseTag}
                      style={{ background: `${course.tagColor}18`, color: course.tagColor }}
                    >
                      {course.tag}
                    </span>
                  </div>

                  <h3 className={styles.courseTitle}>
                    {course.id}. {course.title}
                  </h3>
                  <p className={styles.courseDesc}>{course.description}</p>

                  {course.progress != null ? (
                    <div className={styles.progressSection}>
                      <div className={styles.progressBar}>
                        <div
                          className={styles.progressFill}
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                      <span className={styles.progressText}>{course.progress}%</span>
                    </div>
                  ) : (
                    <div className={styles.courseMeta}>
                      <span className={styles.courseStats}>
                        {course.lessons} 课时 · {course.learners} 学习
                      </span>
                      <button className={styles.learnBtn} onClick={() => course.url && window.open(course.url, '_blank')}>立即学习</button>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className={styles.sectionBlock}
          >
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>专项进阶模块 (Specialized)</h2>
            </div>

            <div className={styles.moduleList}>
              {specializedModules.map((mod, index) => (
                <motion.div
                  key={mod.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className={styles.moduleItem}
                  style={{ borderLeftColor: mod.borderColor }}
                >
                  <div className={styles.moduleMain}>
                    <span
                      className="iconify"
                      data-icon={mod.statusIcon}
                      style={{ fontSize: '22px', color: mod.statusColor, flexShrink: 0 }}
                    ></span>
                    <div className={styles.moduleInfo}>
                      <h4 className={styles.moduleTitle}>
                        {mod.id}. {mod.title}
                      </h4>
                      <p className={styles.moduleDesc}>{mod.description}</p>
                    </div>
                  </div>
                  <button className={styles.enterBtn}>进入学习</button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className={styles.rightColumn}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={styles.resourcePanel}
          >
            <h3 className={styles.resourceTitle}>操作资源中心</h3>
            <div className={styles.resourceList}>
              {resources.map((res) => (
                <div key={res.id} className={styles.resourceItem}>
                  <div className={styles.resourceLeft}>
                    <span
                      className="iconify"
                      data-icon={res.icon}
                      style={{ fontSize: '18px', color: res.color }}
                    ></span>
                    <span className={styles.resourceName}>{res.name}</span>
                  </div>
                  <button className={styles.downloadBtn}>
                    <span className="iconify" data-icon="hugeicons:download-04" style={{ fontSize: '16px' }}></span>
                  </button>
                </div>
              ))}
            </div>

            <div className={styles.helpCard}>
              <p className={styles.helpTitle}>遇到使用问题？</p>
              <button className={styles.helpBtn}>咨询在线专家</button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Knowledge;
