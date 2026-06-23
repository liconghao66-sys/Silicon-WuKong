import React, { useState, useEffect } from 'react';
import styles from './Regulations.module.css';
import { motion } from "motion/react";

function Regulations() {
  const [searchQuery, setSearchQuery] = useState('');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  // 当前日期
  const today = new Date();
  const dateString = `更新日期：${today.getFullYear()}年${String(today.getMonth() + 1).padStart(2, '0')}月${String(today.getDate()).padStart(2, '0')}日`;

  // 分类卡片数据
  const categories = [
    { id: 1, name: '监管准则', count: 24, unit: '份文档', icon: 'hugeicons:bank', color: '#3b82f6' },
    { id: 2, name: '内控管理', count: 11, unit: '份文档', icon: 'hugeicons:security-check', color: '#a855f7' },
    { id: 3, name: '员工手册', count: 5, unit: '份文档', icon: 'hugeicons:book-open-01', color: '#10b981' },
    { id: 4, name: '金融数据安保 2.0', subtitle: '即将实施新规', extra: '距生效：18天 12小时', icon: 'hugeicons:shield-01', color: '#f97316', isSpecial: true },
  ];

  // 模拟文档数据
  const mockDocuments = [
    {
      id: 1,
      title: '《XX银行硅基员工管理办法（2026版）》',
      version: '最新',
      versionType: 'latest',
      reviser: '法规合规部',
      publishTime: '2026-03-01',
      status: 'active',
    },
    {
      id: 2,
      title: '《XX银行硅基员工管理实施细则（2026版）》',
      version: '通用',
      versionType: 'normal',
      reviser: 'HR 运营部',
      publishTime: '2026-02-15',
      status: 'normal',
    },
    {
      id: 3,
      title: '《金融数据安全与隐私保护守则》',
      version: '紧急修订',
      versionType: 'urgent',
      reviser: '安全中心',
      publishTime: '2026-03-10',
      status: 'pending',
    },
    {
      id: 4,
      title: '《XX银行关于硅基员工算力津贴执行方案》',
      version: '修订',
      versionType: 'revised',
      reviser: '财务规划部',
      publishTime: '2025-12-28',
      status: 'normal',
    },
  ];

  useEffect(() => {
    // 模拟加载文档数据
    setLoading(true);
    setTimeout(() => {
      setDocuments(mockDocuments);
      setLoading(false);
    }, 500);
  }, []);

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleLoadMore = () => {
    // 模拟加载更多
    console.log('加载更多规章制度...');
  };

  const handleAcknowledge = (id) => {
    console.log('阅读并签收:', id);
  };

  const handleViewDetail = (id) => {
    console.log('查看详情:', id);
  };

  const getVersionTagClass = (type) => {
    switch (type) {
      case 'latest': return styles.tagLatest;
      case 'urgent': return styles.tagUrgent;
      case 'revised': return styles.tagRevised;
      default: return styles.tagNormal;
    }
  };

  return (
    <div className={styles.regulations}>
      {/* 页面标题区域 */}
      <div className={styles.headerSection}>
        <div className={styles.titleWrapper}>
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={styles.pageTitle}
          >
            规章制度 (Regulatory & Policy)
          </motion.h1>
          <p className={styles.subTitle}>{dateString}</p>
        </div>

        {/* 搜索和筛选区域 */}
        <div className={styles.searchSection}>
          <div className={styles.searchBox}>
            <span className="iconify" data-icon="hugeicons:search-01" style={{ color: '#666', fontSize: '16px' }}></span>
            <input
              type="text"
              placeholder="搜索制度关键词..."
              value={searchQuery}
              onChange={handleSearch}
              className={styles.searchInput}
            />
          </div>
          <button className={styles.filterBtn}>
            <span className="iconify" data-icon="hugeicons:filter-horizontal" style={{ fontSize: '16px' }}></span>
          </button>
        </div>
      </div>

      {/* 分类卡片区域 */}
      <div className={styles.categoriesGrid}>
        {categories.map((category, index) => (
          <motion.div
            key={category.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`${styles.categoryCard} ${category.isSpecial ? styles.specialCard : ''}`}
            style={{ borderTopColor: category.color }}
          >
            <div className={styles.categoryIcon} style={{ backgroundColor: `${category.color}20`, color: category.color }}>
              <span className="iconify" data-icon={category.icon} style={{ fontSize: '24px' }}></span>
            </div>
            <div className={styles.categoryInfo}>
              {category.subtitle && <p className={styles.categorySubtitle}>{category.subtitle}</p>}
              <h3 className={styles.categoryName}>{category.name}</h3>
              {category.extra && <p className={styles.categoryExtra}>{category.extra}</p>}
              {!category.isSpecial && (
                <p className={styles.categoryCount}>
                  <span style={{ color: category.color }}>{category.count}</span> {category.unit}
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* 制度文档列表区域 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className={styles.documentsSection}
      >
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>制度文档核心列表</h2>
          <button className={styles.viewHistoryBtn}>查阅历史版本</button>
        </div>

        <div className={styles.documentsList}>
          {loading ? (
            <div className={styles.loadingState}>加载中...</div>
          ) : (
            documents.map((doc, index) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className={styles.documentItem}
              >
                <div className={styles.docMain}>
                  <div className={styles.docIcon}>
                    <span className="iconify" data-icon="hugeicons:document-attachment" style={{ fontSize: '20px', color: '#3b82f6' }}></span>
                  </div>
                  <div className={styles.docInfo}>
                    <div className={styles.docTitleRow}>
                      <h4 className={styles.docTitle}>{doc.title}</h4>
                      <span className={`${styles.versionTag} ${getVersionTagClass(doc.versionType)}`}>
                        {doc.version}
                      </span>
                    </div>
                    <p className={styles.docMeta}>
                      修订人: {doc.reviser} | 发布时间: {doc.publishTime}
                    </p>
                  </div>
                </div>
                <div className={styles.docActions}>
                  {doc.status === 'active' ? (
                    <button
                      className={styles.acknowledgeBtn}
                      onClick={() => handleAcknowledge(doc.id)}
                    >
                      阅读并签收
                    </button>
                  ) : (
                    <button
                      className={styles.detailBtn}
                      onClick={() => handleViewDetail(doc.id)}
                    >
                      查看详情
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* 加载更多 */}
        <div className={styles.loadMoreWrapper}>
          <button className={styles.loadMoreBtn} onClick={handleLoadMore}>
            加载更多规章制度...
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default Regulations;
