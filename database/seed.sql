-- AI Community Membership System — Seed Data
USE ai_community;

-- ─────────────────────────────────────────────
-- Level rules (5 tiers)
-- ─────────────────────────────────────────────
INSERT INTO level_rule (level_code, level_name, level_threshold, level_benefit_desc, display_order) VALUES
('L1', '见习会员', 0,    '社区基础权限',          1),
('L2', '进阶会员', 100,  '专属徽章+月度资讯',     2),
('L3', '活跃会员', 500,  '优先报名+季度礼包',     3),
('L4', '资深会员', 2000, '导师推荐+年度周边',     4),
('L5', '核心会员', 5000, '全部权益+年度大礼',     5)
ON DUPLICATE KEY UPDATE
  level_name         = VALUES(level_name),
  level_threshold    = VALUES(level_threshold),
  level_benefit_desc = VALUES(level_benefit_desc),
  display_order      = VALUES(display_order);

-- ─────────────────────────────────────────────
-- Super admin account
-- password: Admin@123456  (bcrypt, cost=10)
-- member_id is fixed so foreign-key references remain stable
-- ─────────────────────────────────────────────
INSERT INTO member (
  member_id, email, nickname, password,
  role, member_level, growth_value, points, member_status
) VALUES (
  'admin000000000000000000000000001',
  'admin@ai-community.com',
  '超级管理员',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'admin', 'L5', 9999, 9999, 'active'
)
ON DUPLICATE KEY UPDATE
  email    = VALUES(email),
  nickname = VALUES(nickname),
  role     = VALUES(role);
