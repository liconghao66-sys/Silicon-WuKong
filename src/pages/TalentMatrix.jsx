import React from 'react';
import styles from './TalentMatrix.module.css';

// 示例数据
const employees = [
  {
    id: 1,
    name: 'AI助手-小智',
    joinDate: '2024-01-15',
    role: '客户服务专员',
    performance: '优秀',
    tokenUsage: '1,234,567',
    status: 'online'
  },
  {
    id: 2,
    name: 'AI助手-小慧',
    joinDate: '2024-02-20',
    role: '数据分析师',
    performance: '良好',
    tokenUsage: '987,654',
    status: 'online'
  },
  {
    id: 3,
    name: 'AI助手-小灵',
    joinDate: '2024-03-10',
    role: '内容创作专员',
    performance: '优秀',
    tokenUsage: '2,345,678',
    status: 'offline'
  },
  {
    id: 4,
    name: 'AI助手-小智',
    joinDate: '2024-01-15',
    role: '客户服务专员',
    performance: '优秀',
    tokenUsage: '1,234,567',
    status: 'online'
  },
  {
    id: 5,
    name: 'AI助手-小慧',
    joinDate: '2024-02-20',
    role: '数据分析师',
    performance: '良好',
    tokenUsage: '987,654',
    status: 'online'
  },
  {
    id: 6,
    name: 'AI助手-小灵',
    joinDate: '2024-03-10',
    role: '内容创作专员',
    performance: '优秀',
    tokenUsage: '2,345,678',
    status: 'offline'
  },
];

function TalentMatrix() {
  return (
    <div className={styles.talentMatrix}>
      <h1 className={styles.pageTitle}>人才矩阵</h1>
      <div className={styles.employeesGrid}>
        {employees.map((employee) => (
          <div key={employee.id} className={styles.employeeCard}>
            <div className={styles.employeeHeader}>
              <div className={styles.employeeName}>{employee.name}</div>
              <div className={`${styles.statusBadge} ${employee.status === 'online' ? styles.statusBadgeOnline : styles.statusBadgeOffline}`}>
                {employee.status === 'online' ? '在线' : '离线'}
              </div>
            </div>
            
            <div className={styles.employeeInfo}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>入职时间：</span>
                <span className={styles.infoValue}>{employee.joinDate}</span>
              </div>
              
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>岗位职责：</span>
                <span className={styles.infoValue}>{employee.role}</span>
              </div>
              
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>业绩情况：</span>
                <span className={`${styles.infoValue} ${employee.performance === '优秀' ? styles.performanceExcellent : styles.performanceGood}`}>
                  {employee.performance}
                </span>
              </div>
              
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>TOKEN消耗：</span>
                <span className={`${styles.infoValue} ${styles.tokenUsage}`}>{employee.tokenUsage}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TalentMatrix;

