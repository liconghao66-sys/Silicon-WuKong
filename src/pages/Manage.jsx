import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import styles from './Manage.module.css';

const PAGE_SIZE = 20;

function Manage() {
  const [agents, setAgents] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCnt, setTotalCnt] = useState(0);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Form states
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

  const [editForm, setEditForm] = useState({
    access_token: '',
    access_key: '',
    agent_name: '',
    buz_line: '',
    job_desc: '',
    homeland_id: '',
    agent_id: '',
    target_num: '',
    cust_type: '',
    buz_type: ''
  });

  const [confirmAction, setConfirmAction] = useState(null);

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

  // Load agents list
  const loadAgents = async () => {
    setLoading(true);
    try {
      const data = await api('/api/manage/list_agents', {
        page: currentPage,
        page_size: PAGE_SIZE
      });
      setTotalCnt(data.total_cnt || 0);
      setAgents(data.data || []);
    } catch (error) {
      console.error('加载失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgents();
  }, [currentPage]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(totalCnt / PAGE_SIZE));

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  // Create Agent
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
      loadAgents();
    } else {
      alert('创建失败：' + res.info);
    }
  };

  // Edit Agent
  const openEditModal = (agent) => {
    setEditForm({
      access_token: agent.access_token,
      access_key: agent.access_key,
      agent_name: agent.agent_name || '',
      buz_line: agent.buz_line || '',
      job_desc: agent.job_desc || '',
      homeland_id: agent.homeland_id ?? '',
      agent_id: agent.agent_id ?? '',
      target_num: agent.target_num ?? '',
      cust_type: agent.cust_type || '',
      buz_type: agent.buz_type || ''
    });
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditForm({
      access_token: '',
      access_key: '',
      agent_name: '',
      buz_line: '',
      job_desc: '',
      homeland_id: '',
      agent_id: '',
      target_num: '',
      cust_type: '',
      buz_type: ''
    });
  };

  const submitEdit = async () => {
    const fields = {};
    if (editForm.agent_name) fields.agent_name = editForm.agent_name;
    if (editForm.buz_line) fields.buz_line = editForm.buz_line;
    if (editForm.job_desc) fields.job_desc = editForm.job_desc;
    if (editForm.homeland_id) fields.homeland_id = Number(editForm.homeland_id);
    if (editForm.agent_id) fields.agent_id = Number(editForm.agent_id);
    if (editForm.target_num) fields.target_num = Number(editForm.target_num);
    if (editForm.cust_type) fields.cust_type = editForm.cust_type;
    if (editForm.buz_type) fields.buz_type = editForm.buz_type;

    if (!Object.keys(fields).length) {
      alert('未填写任何字段');
      return;
    }

    const res = await api('/api/manage/update_agent', {
      access_token: editForm.access_token,
      access_key: editForm.access_key,
      update_fields: fields
    });

    if (res.status === 1) {
      closeEditModal();
      loadAgents();
    } else {
      alert('更新失败：' + res.info);
    }
  };

  // Confirm Modal
  const openConfirm = (title, msg, action) => {
    setConfirmAction({ title, msg, action });
    setShowConfirmModal(true);
  };

  const closeConfirm = () => {
    setShowConfirmModal(false);
    setConfirmAction(null);
  };

  const handleConfirmOk = async () => {
    if (confirmAction && confirmAction.action) {
      await confirmAction.action();
    }
    closeConfirm();
  };

  // Duty actions
  const confirmDuty = (token, key, goOnline) => {
    const action = goOnline ? '上线' : '下线';
    openConfirm(`确认${action}`, `是否将该 Agent ${action}？`, async () => {
      const endpoint = goOnline ? '/api/manage/on_duty' : '/api/manage/off_duty';
      const res = await api(endpoint, { access_token: token, access_key: key });
      if (res.status !== 1) alert(`${action}失败：` + res.info);
      loadAgents();
    });
  };

  // Delete Agent
  const confirmDelete = (token, key) => {
    openConfirm('确认删除', '该操作不可恢复，是否确认删除该 Agent？', async () => {
      const res = await api('/api/manage/delete_agent', { access_token: token, access_key: key });
      if (res.status !== 1) alert('删除失败：' + res.info);
      loadAgents();
    });
  };

  if (loading) {
    return (
      <div className={styles.manage}>
        <div className={styles.loading}>正在加载 Agent 列表...</div>
      </div>
    );
  }

  return (
    <div className={styles.manage}>
      <motion.h1
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={styles.pageTitle}
      >
        Agent 管理
      </motion.h1>
      <p className={styles.subTitle}>管理和配置 AI 硅基员工</p>

      <div className={styles.header}>
        <motion.button
          onClick={openCreateModal}
          className={styles.addButton}
          whileHover={{ scale: 0.98 }}
          whileTap={{ scale: 0.95 }}
        >
          添加 Agent
        </motion.button>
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
              <th>上下线</th>
              <th>编辑</th>
              <th>删除</th>
            </tr>
          </thead>
          <tbody>
            {agents.length === 0 ? (
              <tr>
                <td colSpan="12" className={styles.emptyRow}>暂无数据</td>
              </tr>
            ) : (
              agents.map((agent, index) => (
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
                  <td>
                    {agent.on_duty ? (
                      <button
                        onClick={() => confirmDuty(agent.access_token, agent.access_key, false)}
                        className={styles.offlineBtn}
                      >
                        下线
                      </button>
                    ) : (
                      <button
                        onClick={() => confirmDuty(agent.access_token, agent.access_key, true)}
                        className={styles.onlineBtn}
                      >
                        上线
                      </button>
                    )}
                  </td>
                  <td>
                    <button onClick={() => openEditModal(agent)} className={styles.editBtn}>编辑</button>
                  </td>
                  <td>
                    <button
                      onClick={() => confirmDelete(agent.access_token, agent.access_key)}
                      className={styles.deleteBtn}
                    >
                      删除
                    </button>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <span>共 {totalCnt} 条，第 {currentPage} / {totalPages} 页</span>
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
            disabled={currentPage >= totalPages}
            className={styles.pageBtn}
          >
            下一页
          </button>
        </div>
      </div>

      {/* Create Modal */}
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
                />
              </div>
              <div className={styles.formGroup}>
                <label>业务线 <span className={styles.required}>*</span></label>
                <input
                  value={createForm.buz_line}
                  onChange={(e) => setCreateForm({ ...createForm, buz_line: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label>岗位职责 <span className={styles.required}>*</span></label>
                <input
                  value={createForm.job_desc}
                  onChange={(e) => setCreateForm({ ...createForm, job_desc: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Access Token <span className={styles.required}>*</span></label>
                <input
                  value={createForm.access_token}
                  onChange={(e) => setCreateForm({ ...createForm, access_token: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Access Key <span className={styles.required}>*</span></label>
                <input
                  value={createForm.access_key}
                  onChange={(e) => setCreateForm({ ...createForm, access_key: e.target.value })}
                />
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>空间 ID</label>
                  <input
                    type="number"
                    value={createForm.homeland_id}
                    onChange={(e) => setCreateForm({ ...createForm, homeland_id: e.target.value })}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Agent ID</label>
                  <input
                    type="number"
                    value={createForm.agent_id}
                    onChange={(e) => setCreateForm({ ...createForm, agent_id: e.target.value })}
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
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>客户类型</label>
                  <input
                    value={createForm.cust_type}
                    onChange={(e) => setCreateForm({ ...createForm, cust_type: e.target.value })}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>业务类型</label>
                  <input
                    value={createForm.buz_type}
                    onChange={(e) => setCreateForm({ ...createForm, buz_type: e.target.value })}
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

      {/* Edit Modal */}
      {showEditModal && (
        <div className={styles.modalBackdrop} onClick={closeEditModal}>
          <motion.div
            className={styles.modal}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>编辑 Agent</h2>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>名称</label>
                <input
                  value={editForm.agent_name}
                  onChange={(e) => setEditForm({ ...editForm, agent_name: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label>业务线</label>
                <input
                  value={editForm.buz_line}
                  onChange={(e) => setEditForm({ ...editForm, buz_line: e.target.value })}
                />
              </div>
              <div className={styles.formGroup}>
                <label>岗位职责</label>
                <input
                  value={editForm.job_desc}
                  onChange={(e) => setEditForm({ ...editForm, job_desc: e.target.value })}
                />
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>空间 ID</label>
                  <input
                    type="number"
                    value={editForm.homeland_id}
                    onChange={(e) => setEditForm({ ...editForm, homeland_id: e.target.value })}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Agent ID</label>
                  <input
                    type="number"
                    value={editForm.agent_id}
                    onChange={(e) => setEditForm({ ...editForm, agent_id: e.target.value })}
                  />
                </div>
              </div>
              <div className={styles.formRow3}>
                <div className={styles.formGroup}>
                  <label>目标数</label>
                  <input
                    type="number"
                    value={editForm.target_num}
                    onChange={(e) => setEditForm({ ...editForm, target_num: e.target.value })}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>客户类型</label>
                  <input
                    value={editForm.cust_type}
                    onChange={(e) => setEditForm({ ...editForm, cust_type: e.target.value })}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>业务类型</label>
                  <input
                    value={editForm.buz_type}
                    onChange={(e) => setEditForm({ ...editForm, buz_type: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className={styles.modalActions}>
              <button onClick={closeEditModal} className={styles.cancelBtn}>取消</button>
              <button onClick={submitEdit} className={styles.confirmBtn}>确认</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Confirm Modal */}
      {showConfirmModal && (
        <div className={styles.modalBackdrop} onClick={closeConfirm}>
          <motion.div
            className={`${styles.modal} ${styles.confirmModal}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{confirmAction?.title}</h2>
            <p>{confirmAction?.msg}</p>
            <div className={styles.modalActions}>
              <button onClick={closeConfirm} className={styles.cancelBtn}>取消</button>
              <button onClick={handleConfirmOk} className={styles.confirmBtn}>确认</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default Manage;