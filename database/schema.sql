-- AI Community Membership System — Database Schema
-- Engine: InnoDB | Charset: utf8mb4 | MySQL 8.0

CREATE DATABASE IF NOT EXISTS ai_community DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ai_community;

-- ─────────────────────────────────────────────
-- 1. member
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS member (
  member_id      VARCHAR(32)  NOT NULL PRIMARY KEY COMMENT '会员唯一标识(UUID)',
  email          VARCHAR(100) NOT NULL UNIQUE       COMMENT '邮箱',
  phone          VARCHAR(20)  UNIQUE                COMMENT '手机号(AES-256加密)',
  nickname       VARCHAR(50)  NOT NULL              COMMENT '昵称',
  password       VARCHAR(255) NOT NULL              COMMENT '密码(bcrypt)',
  role           VARCHAR(20)  NOT NULL DEFAULT 'member'  COMMENT 'member/mentor/operator/admin',
  member_level   VARCHAR(10)  NOT NULL DEFAULT 'L1'      COMMENT '当前等级 L1-L5',
  growth_value   INT          NOT NULL DEFAULT 0         COMMENT '累计成长值(只增不减)',
  points         INT          NOT NULL DEFAULT 0         COMMENT '积分余额',
  member_status  VARCHAR(20)  NOT NULL DEFAULT 'active'  COMMENT 'active/frozen',
  register_time  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_level  (member_level),
  INDEX idx_status (member_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会员表';

-- ─────────────────────────────────────────────
-- 2. activity
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity (
  activity_id      VARCHAR(32)  NOT NULL PRIMARY KEY,
  title            VARCHAR(100) NOT NULL,
  description      TEXT,
  activity_type    VARCHAR(20)  NOT NULL COMMENT 'checkin/cobuilding/sharing/submission/qa',
  settle_mode      VARCHAR(10)  NOT NULL COMMENT 'auto/audit',
  growth_reward    INT          NOT NULL DEFAULT 0,
  points_reward    INT          NOT NULL DEFAULT 0,
  start_time       DATETIME     NOT NULL,
  end_time         DATETIME     NOT NULL,
  creator_id       VARCHAR(32)  NOT NULL,
  activity_status  VARCHAR(20)  NOT NULL DEFAULT 'pending' COMMENT 'pending/active/ended/rejected',
  create_time      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (creator_id) REFERENCES member(member_id),
  INDEX idx_type_status_time (activity_type, activity_status, start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动表';

-- ─────────────────────────────────────────────
-- 3. activity_record
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_record (
  record_id       VARCHAR(32)  NOT NULL PRIMARY KEY,
  member_id       VARCHAR(32)  NOT NULL,
  activity_id     VARCHAR(32)  NOT NULL,
  submit_time     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  submit_content  TEXT                  COMMENT '产出内容(链接/截图路径/文字)',
  audit_status    VARCHAR(20)  NOT NULL DEFAULT 'pending' COMMENT 'pending/approved/rejected',
  audit_remark    VARCHAR(500),
  auditor_id      VARCHAR(32),
  audit_time      DATETIME,
  FOREIGN KEY (member_id)   REFERENCES member(member_id),
  FOREIGN KEY (activity_id) REFERENCES activity(activity_id),
  UNIQUE KEY uk_member_activity (member_id, activity_id),
  INDEX idx_audit_status (audit_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='活动参与记录表';

-- ─────────────────────────────────────────────
-- 4. benefit
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS benefit (
  benefit_id     VARCHAR(32)  NOT NULL PRIMARY KEY,
  benefit_name   VARCHAR(100) NOT NULL,
  description    TEXT,
  image_url      VARCHAR(500),
  benefit_type   VARCHAR(10)  NOT NULL COMMENT 'virtual/physical',
  pool_type      VARCHAR(20)  NOT NULL COMMENT 'level/exchange',
  points_cost    INT                   COMMENT '兑换积分(exchange必填)',
  level_code     VARCHAR(10)           COMMENT '等级福利对应等级(level必填)',
  stock          INT          NOT NULL DEFAULT 0,
  per_limit      INT                   DEFAULT 1 COMMENT '单人限购数,NULL不限',
  benefit_status VARCHAR(20)  NOT NULL DEFAULT 'on' COMMENT 'on/off',
  create_time    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pool_status (pool_type, benefit_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='福利项目表';

-- ─────────────────────────────────────────────
-- 5. exchange_order
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS exchange_order (
  order_id          VARCHAR(32)  NOT NULL PRIMARY KEY,
  member_id         VARCHAR(32)  NOT NULL,
  benefit_id        VARCHAR(32)  NOT NULL,
  benefit_type      VARCHAR(10)  NOT NULL,
  source            VARCHAR(20)  NOT NULL COMMENT 'level_grant/points_exchange',
  points_cost       INT          NOT NULL DEFAULT 0,
  create_time       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  redeem_code       VARCHAR(512)          COMMENT '虚拟福利兑换码(AES-256加密)',
  shipping_name     VARCHAR(50)           COMMENT '收货人',
  shipping_phone    VARCHAR(100)          COMMENT '收货电话(AES-256加密)',
  shipping_address  VARCHAR(1000)         COMMENT '收货地址(AES-256加密)',
  order_status      VARCHAR(20)           COMMENT 'pending/shipped/delivered',
  tracking_no       VARCHAR(50),
  ship_time         DATETIME,
  deliver_time      DATETIME,
  FOREIGN KEY (member_id)  REFERENCES member(member_id),
  FOREIGN KEY (benefit_id) REFERENCES benefit(benefit_id),
  INDEX idx_member (member_id),
  INDEX idx_status (order_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='兑换订单表';

-- ─────────────────────────────────────────────
-- 6. level_rule
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS level_rule (
  level_code           VARCHAR(10)  NOT NULL PRIMARY KEY,
  level_name           VARCHAR(50)  NOT NULL,
  level_threshold      INT          NOT NULL COMMENT '晋升所需最低成长值',
  level_benefit_desc   VARCHAR(500),
  display_order        INT          NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='等级规则表';

-- ─────────────────────────────────────────────
-- 7. score_detail
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS score_detail (
  detail_id     VARCHAR(32)  NOT NULL PRIMARY KEY,
  member_id     VARCHAR(32)  NOT NULL,
  change_type   VARCHAR(20)  NOT NULL COMMENT 'growth/points',
  change_value  INT          NOT NULL COMMENT '正数增加,负数扣减',
  source_type   VARCHAR(20)  NOT NULL COMMENT 'activity/exchange/admin_adjust',
  source_id     VARCHAR(32)           COMMENT '来源 activity_id 或 order_id',
  balance_after INT          NOT NULL COMMENT '变动后余额',
  create_time   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  remark        VARCHAR(200),
  FOREIGN KEY (member_id) REFERENCES member(member_id),
  INDEX idx_member_time (member_id, create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分成长值变动明细表';
