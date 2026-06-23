import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

function Sidebar() {
  const location = useLocation();

  const menuItems = [
    {
      path: '/',
      label: '仪表盘',
      iconName: 'hugeicons:dashboard-square-01'
    },
    {
      path: '/personnel-management',
      label: '人员管理',
      iconName: 'hugeicons:user-multiple'
    },
    {
      path: '/performance',
      label: '业绩表现',
      iconName: 'hugeicons:dashboard-square-01'
    },
    {
      path: '/regulations',
      label: '规章制度',
      iconName: 'hugeicons:dashboard-square-01'
    },
    {
      path: '/framework',
      label: '百融硅基员工库',
      iconName: 'hugeicons:structure-02'
    },
    {
      path: '/knowledge',
      label: '业务知识',
      iconName: 'hugeicons:dashboard-square-01'
    },
    {
      path: '/manage',
      label: '设置中心',
      iconName: 'hugeicons:dashboard-square-01'
    }
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="iconify" data-icon="material-symbols:AIGenerated-outline" style={{ fontSize: '24px', color: '#ffffff' }}></span>
        </div>
        <h2 className="sidebar-title">悟空</h2>
      </div>
      
      <nav className="sidebar-nav">
        <ul className="nav-menu">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path} className="nav-item">
                <Link
                  to={item.path}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                >
                  <span 
                    className="nav-icon iconify" 
                    data-icon={item.iconName}
                  />
                  <span className="nav-label">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export default Sidebar;

