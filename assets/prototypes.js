/* ===================================================================
   原型清单 —— 唯一数据源
   新增原型只需在这里加一条，门户页与悬浮切换器会自动同步。
   =================================================================== */
window.PROTOTYPES = [
  {
    id: 'coil-loading',
    name: '钢卷上料',
    file: 'coil-loading.html',
    desc: '焊管机组上料计划列表、筛选与执行状态跟踪。',
    module: '上料管理',
    status: '已评审',
    updated: '2026-12-16',
    owner: '产品组'
  },
  {
    id: 'plan-entry',
    name: '计划录入',
    file: 'plan-entry.html',
    desc: '焊管计划的新增、修改、行复制与删除，焊管重量自动计算。',
    module: '上料管理',
    status: '开发中',
    updated: '2026-12-18',
    owner: '产品组'
  },
  {
    id: 'inventory',
    name: '钢卷库存 · 纵剪',
    file: 'inventory.html',
    desc: '钢卷库存查询、纵剪分卷、子卷明细展开与撤销回滚。',
    module: '库存管理',
    status: '开发中',
    updated: '2026-12-17',
    owner: '产品组'
  }
];

/* 状态 → 徽标样式 */
window.PROTO_STATUS_CLASS = {
  '已评审': 'ok',
  '开发中': 'warn',
  '规划中': 'info',
  '已归档': 'off'
};
