import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { configApi } from '@/api/config'
import { activitiesApi } from '@/api/activities'
import { benefitsApi } from '@/api/benefits'
import type { LevelRule, Activity, Benefit, Stats } from '@/types'
import { fmtNumber } from '@/utils/format'
import { useLangStore } from '@/stores/langStore'

const LEVEL_COLORS = ['#7c7c6f', '#00bae2', '#0ae448', '#ff8709', '#fec5fb']

const STATIC_STATS: Stats = {
  totalMembers: 2418, activeMembers: 1832, approvedRecords: 5621, pendingRecords: 47,
  totalOrders: 890, pointsIssued: 37000, growthIssued: 12400,
  levelDistribution: { L1: 1200, L2: 650, L3: 380, L4: 140, L5: 48 },
}

const STATIC_LEVELS: LevelRule[] = [
  { level_code: 'L1', level_name: '见习会员', level_threshold: 0, display_order: 1, level_benefit_desc: '基础社区访问权限，参与公开活动' },
  { level_code: 'L2', level_name: '活跃会员', level_threshold: 500, display_order: 2, level_benefit_desc: '解锁进阶活动，获得专属积分加成' },
  { level_code: 'L3', level_name: '核心会员', level_threshold: 2000, display_order: 3, level_benefit_desc: '参与共建项目，获得导师资格申请权' },
  { level_code: 'L4', level_name: '资深会员', level_threshold: 5000, display_order: 4, level_benefit_desc: '专属线下活动，实体福利优先兑换' },
  { level_code: 'L5', level_name: '荣誉会员', level_threshold: 12000, display_order: 5, level_benefit_desc: '最高荣誉，参与社区治理与未来规划' },
]

export default function Landing() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { lang } = useLangStore()
  const [stats, setStats] = useState<Stats>(STATIC_STATS)
  const [levels, setLevels] = useState<LevelRule[]>(STATIC_LEVELS)
  const [activities, setActivities] = useState<Activity[]>([])
  const [benefits, setBenefits] = useState<Benefit[]>([])
  const [activeLevel, setActiveLevel] = useState(2)

  useEffect(() => {
    configApi.stats().then(r => setStats(r.data.data)).catch(() => {})
    configApi.levels().then(r => { if (r.data.data?.length) setLevels(r.data.data) }).catch(() => {})
    activitiesApi.list({ activity_status: 'active', pageSize: 5 }).then(r => setActivities(r.data.data?.list || [])).catch(() => {})
    benefitsApi.listExchange({ pageSize: 6 }).then(r => setBenefits(r.data.data?.list || [])).catch(() => {})
  }, [])

  const curLevel = levels[activeLevel] || STATIC_LEVELS[2]

  return (
    <>
      {/* HERO */}
      <section className="hero" id="top">
        <div className="pillars" aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => <div key={i} className="pillar" />)}
        </div>
        <div className="container">
          <div className="hero-eyebrow">
            <span className="pulse" />
            <span className="eyebrow">PantheonX · Edition I · MMXXVI</span>
            <span className="eyebrow" style={{ marginLeft: 'auto' }}>// Where AI meets humanity</span>
          </div>
          <h1>Where AI<br />meets <em>humanity</em><span className="amp">.</span></h1>
          <div className="hero-grid">
            <div>
              <p className="hero-lede">
                An AI community for anyone willing to learn — five tiers, two reward currencies, and a system that counts every contribution you make.
              </p>
              <div className="hero-cta">
                <button className="btn btn-primary" onClick={() => navigate('/register')}>
                  Join the movement <span className="arrow">→</span>
                </button>
                <button className="btn" onClick={() => navigate('/login')}>Sign in</button>
                <a href="#members" className="btn btn-ghost">Explore the system <span className="arrow">↓</span></a>
              </div>
            </div>
            <aside className="hero-side">
              <div className="row"><span>Edition</span><b>I · 2026</b></div>
              <div className="row"><span>Tiers</span><b>L1 → L5</b></div>
              <div className="row"><span>Currencies</span><b>Growth · Credits</b></div>
              <div className="row"><span>Activity types</span><b>5</b></div>
              <div className="row"><span>Requirement</span><b>Curiosity</b></div>
            </aside>
          </div>
          <div className="hero-meta">
            <div className="stat">
              <div className="num">{fmtNumber(stats.totalMembers, lang)}</div>
              <div className="lbl">Members across 5 tiers</div>
            </div>
            <div className="stat">
              <div className="num">{fmtNumber(Math.round(stats.growthIssued / 1000), lang)}<span style={{ color: 'var(--color-fiery-orange)', fontStyle: 'italic' }}>k</span></div>
              <div className="lbl">Growth points · this season</div>
            </div>
            <div className="stat">
              <div className="num">{stats.approvedRecords}</div>
              <div className="lbl">Co-built projects · live</div>
            </div>
            <div className="stat">
              <div className="num">∞</div>
              <div className="lbl">Doors open · until they're not</div>
            </div>
          </div>
        </div>
      </section>

      {/* MEMBERSHIP */}
      <section className="section" id="members">
        <div className="container">
          <div className="section-head">
            <div className="chapter-mark">I<small>// Members</small></div>
            <h2 className="section-title">Five tiers, <em>one system</em>.</h2>
            <p className="section-meta">Start at L1. Every contribution counts. Levels are earned, never granted.</p>
          </div>
          <div className="tier-track">
            <div className="tier-axis" />
            <div className="tier-nodes">
              {levels.map((lv, i) => (
                <button
                  key={lv.level_code}
                  className={`tier-node ${i === activeLevel ? 'active' : ''}`}
                  onClick={() => setActiveLevel(i)}
                >
                  <div className="tier-glyph" style={i === activeLevel ? { background: LEVEL_COLORS[i], borderColor: LEVEL_COLORS[i] } : { borderColor: LEVEL_COLORS[i] }}>
                    {lv.level_code}
                  </div>
                  <div className="tier-label-row">
                    <div className="tier-roman">{['I','II','III','IV','V'][i]}</div>
                    <div className="tier-name">{lv.level_name}</div>
                    <div className="tier-thresh">{lv.level_threshold === 0 ? 'Start' : `${fmtNumber(lv.level_threshold, lang)} growth`}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div className="tier-detail">
            <div className="tier-detail-l">
              <h3>{curLevel.level_name} <em>·</em> {curLevel.level_code}</h3>
              <p>{curLevel.level_benefit_desc || 'Unlock exclusive benefits at this level.'}</p>
              <div style={{ marginTop: 24 }}>
                <button className="btn btn-ember" onClick={() => navigate('/register')}>
                  Start at L1 <span className="arrow">→</span>
                </button>
              </div>
            </div>
            <ul className="tier-perks">
              {[
                { icon: '◈', label: 'Level badge', val: curLevel.level_code },
                { icon: '◉', label: 'Min growth', val: `${fmtNumber(curLevel.level_threshold, lang)} pts` },
                { icon: '◎', label: 'Members', val: fmtNumber(stats.levelDistribution[curLevel.level_code] || 0, lang) },
              ].map(p => (
                <li key={p.label}>
                  <span style={{ color: LEVEL_COLORS[activeLevel] }}>{p.icon}</span>
                  <span>{p.label}</span>
                  <b>{p.val}</b>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ACTIVITIES */}
      <section className="section dark" id="activities">
        <div className="container">
          <div className="section-head">
            <div className="chapter-mark" style={{ color: 'var(--color-fiery-orange)' }}>II<small>// Activities</small></div>
            <h2 className="section-title">Five types, <em>one goal</em>.</h2>
            <p className="section-meta">Every form of contribution counts. Show up in any way you can.</p>
          </div>
          <div className="act-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
            {(activities.length > 0 ? activities.slice(0, 5) : []).map((a, i) => (
              <div key={a.activity_id} className="act-card" onClick={() => navigate('/activities')}
                style={{ border: '1px solid var(--color-deep-graphite)', borderRadius: 12, padding: 24, cursor: 'pointer', transition: 'border-color .2s' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-faded-steel)', marginBottom: 12 }}>
                  {['I','II','III','IV','V'][i]} · {a.activity_type}
                </div>
                <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 8 }}>{a.title}</div>
                <div style={{ display: 'flex', gap: 10, marginTop: 'auto', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-mint-burst)' }}>
                  <span>+{a.growth_reward} growth</span>
                  <span>+{a.points_reward} pts</span>
                </div>
              </div>
            ))}
            {activities.length === 0 && [
              { t: 'Check-in', d: 'Daily presence matters. Mark your attendance.', icon: '◈' },
              { t: 'Co-building', d: 'Contribute to community projects.', icon: '◉' },
              { t: 'Sharing', d: 'Share knowledge, insights, and resources.', icon: '◎' },
              { t: 'Submission', d: 'Submit original work and creations.', icon: '◆' },
              { t: 'Q&A', d: 'Answer questions. Teach what you know.', icon: '◇' },
            ].map((a, i) => (
              <div key={i} style={{ border: '1px solid var(--color-deep-graphite)', borderRadius: 12, padding: 24 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-fiery-orange)', marginBottom: 12 }}>
                  {['I','II','III','IV','V'][i]} · {a.t}
                </div>
                <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 8 }}>{a.t}</div>
                <div style={{ fontSize: 14, color: 'var(--color-faded-steel)', lineHeight: 1.5 }}>{a.d}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 48, textAlign: 'center' }}>
            <button className="btn btn-ghost" onClick={() => navigate('/activities')}>
              View all activities <span className="arrow">→</span>
            </button>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="section" id="benefits">
        <div className="container">
          <div className="section-head">
            <div className="chapter-mark" style={{ color: 'var(--color-neon-pink)' }}>III<small>// Benefits</small></div>
            <h2 className="section-title">Real perks, <em>real value</em>.</h2>
            <p className="section-meta">Spend your points on things that matter. Virtual or physical — it's yours.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
            {(benefits.length > 0 ? benefits : [
              { benefit_id: '1', benefit_name: 'Exclusive Merch Drop', benefit_type: 'physical', pool_type: 'exchange', points_cost: 500, stock: 12, benefit_status: 'on', create_time: '' },
              { benefit_id: '2', benefit_name: 'Premium AI Tool License', benefit_type: 'virtual', pool_type: 'exchange', points_cost: 300, stock: 50, benefit_status: 'on', create_time: '' },
              { benefit_id: '3', benefit_name: 'Mentor Session (1h)', benefit_type: 'virtual', pool_type: 'exchange', points_cost: 800, stock: 5, benefit_status: 'on', create_time: '' },
            ] as Benefit[]).slice(0, 6).map(b => (
              <div key={b.benefit_id} style={{ border: '1px solid var(--color-deep-graphite)', borderRadius: 12, padding: 24, cursor: 'pointer' }} onClick={() => navigate('/benefits')}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  <span className="tag" style={{ color: b.benefit_type === 'virtual' ? '#9d95ff' : '#ff8709', borderColor: 'currentColor', fontSize: 10 }}>
                    {b.benefit_type}
                  </span>
                </div>
                <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>{b.benefit_name}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--color-mint-burst)', fontWeight: 600 }}>
                  {b.points_cost} pts
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 48, textAlign: 'center' }}>
            <button className="btn btn-ember" onClick={() => navigate('/register')}>
              Join to redeem <span className="arrow">→</span>
            </button>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="section" id="about">
        <div className="container">
          <div className="section-head">
            <div className="chapter-mark" style={{ color: 'var(--color-digital-violet)' }}>IV<small>// About</small></div>
            <h2 className="section-title">Built for <em>everyone</em>.</h2>
            <p className="section-meta">PantheonX is a community-first AI platform where contributions are measured, recognized, and rewarded.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
            <div>
              <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-faded-steel)', marginBottom: 24 }}>
                We believe that AI should be accessible to everyone — not just those with credentials or connections. PantheonX is where that belief becomes a system.
              </p>
              <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--color-faded-steel)' }}>
                Five levels. Two reward currencies. One requirement: show up and contribute. Every action is tracked, every contribution is rewarded.
              </p>
              <div style={{ marginTop: 32 }}>
                <button className="btn btn-ember" onClick={() => navigate('/register')}>
                  Join the community <span className="arrow">→</span>
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { label: 'Founded', val: 'MMXXVI · 2026' },
                { label: 'Members', val: fmtNumber(stats.totalMembers, lang) },
                { label: 'Activities', val: `${stats.approvedRecords}+ completed` },
                { label: 'Philosophy', val: 'Anyone willing to learn' },
              ].map(({ label, val }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', borderBottom: '1px solid var(--color-deep-graphite)', fontSize: 15 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-faded-steel)' }}>{label}</span>
                  <b>{val}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta" style={{ padding: '108px 24px', textAlign: 'center', borderTop: '1px solid var(--color-deep-graphite)', background: 'var(--color-absolute-zero)' }}>
        <div className="eyebrow" style={{ marginBottom: 24 }}>Ready?</div>
        <h2 style={{ fontFamily: 'var(--font-mori)', fontWeight: 600, fontSize: 'clamp(40px, 6vw, 80px)', lineHeight: 1.05, letterSpacing: '-1.6px', margin: '0 0 24px', color: 'var(--color-frosted-canvas)' }}>
          The only missing piece <em style={{ fontStyle: 'normal', color: 'var(--color-shocking-green)' }}>is you</em>.
        </h2>
        <p style={{ fontSize: 18, color: 'var(--color-faded-steel)', maxWidth: '50ch', margin: '0 auto 40px', lineHeight: 1.5 }}>
          You don't need a background in AI. You don't need a portfolio. You need to be curious. You need to show up.
        </p>
        <div style={{ display: 'inline-flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn btn-primary" style={{ padding: '16px 28px', fontSize: 14 }} onClick={() => navigate('/register')}>
            Join the community <span className="arrow">→</span>
          </button>
          <button className="btn" style={{ padding: '16px 28px', fontSize: 14 }} onClick={() => navigate('/login')}>
            I'm already a member
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid var(--color-deep-graphite)', padding: '60px 24px' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 40, marginBottom: 48 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 20, marginBottom: 12 }}>Panthe<em style={{ fontStyle: 'normal', color: 'var(--color-mint-burst)' }}>onX</em></div>
              <p style={{ fontSize: 14, color: 'var(--color-faded-steel)', lineHeight: 1.6 }}>Where AI meets humanity. An AI community built on contribution, recognition, and the belief that anyone willing to learn belongs.</p>
            </div>
            {[
              { title: 'Modules', links: [['#members', 'I · Members'], ['#activities', 'II · Activities'], ['#benefits', 'III · Benefits'], ['#about', 'IV · About']] },
              { title: 'Member', links: [['/login', 'Sign in'], ['/register', 'Create account'], ['/score-details', 'Growth ledger'], ['/orders', 'My orders']] },
              { title: 'Community', links: [['#', 'Edition I, 2026'], ['#', 'Code of conduct'], ['#', 'Mentor program'], ['#', 'Contact']] },
            ].map(({ title, links }) => (
              <div key={title}>
                <h6 style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--color-faded-steel)', marginBottom: 16, fontWeight: 400 }}>{title}</h6>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {links.map(([href, label]) => (
                    <li key={label}><a href={href} style={{ fontSize: 14, color: 'var(--color-frosted-canvas)', opacity: 0.7, textDecoration: 'none', transition: 'opacity .2s' }}>{label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 24, borderTop: '1px solid var(--color-deep-graphite)', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--color-faded-steel)' }}>
            <span>© MMXXVI · PantheonX AI Community</span>
            <span>WHERE · AI · MEETS · HUMANITY</span>
          </div>
        </div>
      </footer>
    </>
  )
}
