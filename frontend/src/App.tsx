import { useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clipboard,
  CloudCog,
  Code2,
  Copy,
  Database,
  Download,
  FileCheck2,
  FileText,
  Layers3,
  Menu,
  MessageSquareText,
  PackageCheck,
  PanelsTopLeft,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import './styles.css'

type SolutionKey = 'park' | 'retail' | 'ai'

type Solution = {
  key: SolutionKey
  short: string
  industry: string
  title: string
  description: string
  modules: string[]
  icon: LucideIcon
}

const blueprintStages = [
  { name: '需求梳理', en: 'Discover', description: '走进业务现场，把模糊的想法整理成清晰、可执行的需求边界。', output: '需求清单 · 业务流程', icon: Search },
  { name: '产品原型', en: 'Define', description: '用可交互原型提前验证流程，让每一项功能都有据可依。', output: '产品原型 · 功能说明', icon: PanelsTopLeft },
  { name: 'UI 设计', en: 'Design', description: '兼顾品牌气质与使用效率，让复杂系统也能简单、好用。', output: '视觉设计 · 设计规范', icon: Sparkles },
  { name: '敏捷开发', en: 'Develop', description: '按优先级拆分迭代，阶段成果可见，项目进展始终透明。', output: '迭代版本 · 阶段演示', icon: Code2 },
  { name: '测试验收', en: 'Verify', description: '覆盖功能、兼容性与关键业务路径，把问题留在上线之前。', output: '测试报告 · 验收清单', icon: FileCheck2 },
  { name: '部署上线', en: 'Deliver', description: '完成环境部署、数据迁移与使用培训，平稳切换到新系统。', output: '正式系统 · 交付文档', icon: PackageCheck },
  { name: '持续运维', en: 'Evolve', description: '持续响应使用反馈，让软件跟随业务一起迭代、长期生长。', output: '运行保障 · 版本迭代', icon: CloudCog },
]

const services = [
  { icon: Blocks, title: '企业管理系统', description: '围绕实际业务流程，定制 ERP、CRM、OA、进销存与项目管理平台，让信息流转更顺畅。', tags: ['流程数字化', '权限管理', '数据协同'] },
  { icon: Smartphone, title: '小程序与移动应用', description: '覆盖微信小程序、iOS 与 Android 应用，从用户触点到底层业务，打造一致的移动体验。', tags: ['微信小程序', 'APP 开发', '公众号'] },
  { icon: Store, title: '网站与电商平台', description: '建设品牌官网、会员商城与多渠道交易平台，兼顾视觉表达、交易转化和运营管理。', tags: ['品牌官网', 'B2B / B2C', '会员营销'] },
  { icon: Bot, title: 'AI 应用集成', description: '将大模型接入真实业务，落地知识库问答、智能客服、内容生成与业务自动化助手。', tags: ['知识库问答', '智能客服', '业务自动化'] },
  { icon: Database, title: '数据整合与可视化', description: '打通分散的数据来源，建立统一的数据口径与业务看板，让经营情况看得清、用得上。', tags: ['数据治理', '业务看板', '系统集成'] },
  { icon: Wrench, title: '系统运维与升级', description: '为存量系统提供问题排查、性能优化、功能扩展与技术升级，延长数字资产生命周期。', tags: ['性能优化', '功能迭代', '安全维护'] },
]

const solutions: Solution[] = [
  {
    key: 'park', short: '园区管理', industry: '空间与资产数字化', title: '智慧园区运营管理平台',
    description: '把楼宇、资产、巡检与报修放进同一套工作流。管理者掌握全局，执行人员清楚下一步，减少重复登记与信息遗漏。',
    modules: ['资产台账', '工单流转', '移动巡检', '运营看板'], icon: Building2,
  },
  {
    key: 'retail', short: '零售商城', industry: '用户与交易数字化', title: '品牌新零售会员商城',
    description: '连接线上商城、会员与门店业务，统一商品、订单和权益。让用户买得方便，让运营团队看得明白、管得高效。',
    modules: ['小程序商城', '会员中心', '营销工具', '订单管理'], icon: ShoppingBag,
  },
  {
    key: 'ai', short: 'AI 知识助手', industry: '知识与效率数字化', title: '企业 AI 知识助手',
    description: '把分散的制度、产品资料与项目文档变成可检索、可追问的企业知识库，并保留权限边界与答案来源。',
    modules: ['文档解析', '语义检索', '权限控制', '答案溯源'], icon: Bot,
  },
]

const processSteps = [
  ['需求梳理', '业务访谈\n需求清单'], ['产品原型', '流程确认\n交互原型'], ['UI 设计', '页面设计\n视觉规范'],
  ['敏捷开发', '迭代交付\n阶段演示'], ['测试验收', '全面测试\n问题闭环'], ['部署上线', '环境部署\n操作培训'], ['持续运维', '运行保障\n版本升级'],
]

const faqs = [
  { q: '我只有初步想法，可以开始沟通吗？', a: '可以。我们会先了解你的业务目标、使用对象和现有流程，再一起梳理功能边界与优先级。你不需要先准备专业的技术文档，一张草图或一次业务描述都可以成为起点。' },
  { q: '定制开发一套软件需要多久？', a: '周期取决于功能范围、系统复杂度和外部接口数量。完成需求梳理后，我们会拆分功能与迭代计划，给出对应的排期。通常建议先交付核心流程，再依据实际使用反馈逐步扩展。' },
  { q: '项目如何收费，会不会中途加价？', a: '报价基于确认后的需求范围，并明确功能清单、交付内容和变更规则。若开发中出现新需求，会先评估对费用和工期的影响，经双方确认后再执行，不做不透明的追加。' },
  { q: '系统交付后，源码和文档归谁？', a: '项目交付范围会在合同中明确，包括源代码、设计文件、部署说明与相关文档。具体知识产权和使用权约定以双方签署的合同为准，确保你的数字资产边界清晰。' },
  { q: '已有系统可以接着开发或升级吗？', a: '可以。我们会先评估现有技术架构、代码质量与数据结构，再建议局部优化、功能扩展或分阶段重构，尽量避免影响正在运行的业务。' },
]

function BrandMark({ small = false }: { small?: boolean }) {
  return (
    <span className={`brand-mark ${small ? 'brand-mark--small' : ''}`} aria-hidden="true">
      {Array.from({ length: 7 }).map((_, index) => <i key={index} style={{ transform: `rotate(${index * (360 / 7)}deg)` }} />)}
      <b />
    </span>
  )
}

function Blueprint() {
  const [active, setActive] = useState(0)
  const stage = blueprintStages[active]
  const StageIcon = stage.icon

  return (
    <div className="blueprint-wrap">
      <div className="blueprint-note blueprint-note--top"><span>好软件</span><span>始于好理解</span></div>
      <div className="blueprint">
        <div className="blueprint-topbar">
          <div className="window-dots"><i /><i /><i /></div>
          <span>七橙产品蓝图</span>
          <span className="blueprint-version">V 1.0</span>
        </div>
        <div className="blueprint-body">
          <div className="stage-list" role="tablist" aria-label="软件交付阶段">
            {blueprintStages.map((item, index) => (
              <button
                key={item.name}
                role="tab"
                aria-selected={active === index}
                aria-controls="blueprint-panel"
                className={active === index ? 'active' : ''}
                onClick={() => setActive(index)}
                onMouseEnter={() => setActive(index)}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>{item.name}
              </button>
            ))}
          </div>
          <div className="blueprint-canvas" id="blueprint-panel" role="tabpanel" aria-live="polite">
            <div className="canvas-grid" aria-hidden="true" />
            <div className="stage-icon"><StageIcon size={29} strokeWidth={1.7} /></div>
            <p className="stage-en">{stage.en} / {String(active + 1).padStart(2, '0')}</p>
            <h3>{stage.name}</h3>
            <p className="stage-description">{stage.description}</p>
            <div className="stage-output"><FileText size={15} />{stage.output}</div>
            <div className="canvas-status"><span><i />阶段已就绪</span><span>{active + 1} / 7</span></div>
          </div>
        </div>
        <div className="blueprint-progress"><i style={{ width: `${((active + 1) / 7) * 100}%` }} /></div>
      </div>
      <div className="blueprint-note blueprint-note--bottom"><CheckCircle2 size={18} /><span>每一步，都有明确交付</span></div>
      <svg className="hero-orbit" viewBox="0 0 100 100" aria-hidden="true"><path d="M12 79C-2 34 30 5 65 13C98 20 104 65 77 86" /><path d="M76 74L77 86L65 84" /></svg>
    </div>
  )
}

function SolutionVisual({ type }: { type: SolutionKey }) {
  if (type === 'retail') {
    return (
      <div className="solution-visual retail-visual" aria-label="新零售商城界面示意">
        <div className="retail-orb retail-orb-one" /><div className="retail-orb retail-orb-two" />
        <div className="phone-shell">
          <div className="phone-top"><span>9:41</span><i /></div>
          <div className="shop-greeting"><div><small>七橙生活馆</small><strong>发现日常好物</strong></div><ShoppingBag size={20} /></div>
          <div className="shop-search"><Search size={13} />搜索你喜欢的商品</div>
          <div className="shop-products">
            <div><span className="product-art product-art-one"><PackageCheck size={28} /></span><b>轻盈随行杯</b><small>简约设计 · 持久保温</small><strong>¥ 129</strong></div>
            <div><span className="product-art product-art-two"><Sparkles size={28} /></span><b>香氛礼盒</b><small>自然香气 · 日常仪式</small><strong>¥ 199</strong></div>
          </div>
          <div className="phone-nav"><Store size={16} /><Layers3 size={16} /><MessageSquareText size={16} /><Users size={16} /></div>
        </div>
        <div className="floating-order"><span><Check size={17} /></span><div><b>新订单已支付</b><small>订单与库存已同步</small></div></div>
        <div className="floating-member"><Users size={17} /><span>会员权益已更新</span></div>
      </div>
    )
  }

  if (type === 'ai') {
    return (
      <div className="solution-visual ai-visual" aria-label="企业 AI 知识助手界面示意">
        <div className="ai-window">
          <div className="ai-sidebar"><div className="mock-logo"><BrandMark small /></div><MessageSquareText size={17} /><FileText size={17} /><Users size={17} /><span /><CloudCog size={17} /></div>
          <div className="ai-main">
            <div className="ai-top"><div><b>企业知识助手</b><small><i />知识库已连接</small></div><span>内部试用</span></div>
            <div className="chat-area">
              <div className="chat-user">新员工如何申请开通系统权限？</div>
              <div className="chat-answer"><span className="bot-avatar"><Sparkles size={16} /></span><div>你可以在 OA 系统中提交「账号与权限申请」，选择所需系统并由直属负责人审批。<small><FileText size={11} />来源：员工入职指引 3.2 节</small></div></div>
              <div className="source-docs"><span><FileText size={14} />信息安全规范</span><span><FileText size={14} />OA 操作手册</span></div>
            </div>
            <div className="chat-input">继续追问<ArrowUpRight size={16} /></div>
          </div>
        </div>
        <div className="ai-badge"><ShieldCheck size={17} /><span>权限范围内回答</span></div>
      </div>
    )
  }

  return (
    <div className="solution-visual park-visual" aria-label="智慧园区管理平台界面示意">
      <div className="park-window">
        <div className="park-sidebar"><div className="mock-logo"><BrandMark small /></div><PanelsTopLeft size={17} /><Building2 size={17} /><Clipboard size={17} /><Users size={17} /><span /><CloudCog size={17} /></div>
        <div className="park-main">
          <div className="park-top"><div><small>园区运营中心</small><b>早上好，今天一切正常</b></div><span>管理视图<ChevronDown size={12} /></span></div>
          <div className="park-stats"><div><span>在管资产</span><b>1,286</b><small>统一资产台账</small></div><div><span>今日工单</span><b>24</b><small><i />18 项处理中</small></div><div><span>巡检完成</span><b>36<span>/ 42</span></b><small>移动巡检同步</small></div></div>
          <div className="park-content">
            <div className="building-panel"><div className="mock-title"><b>楼宇运行状态</b><span>实时</span></div><div className="building-art"><Building2 size={70} strokeWidth={1} /><span className="building-dot dot-one" /><span className="building-dot dot-two" /><span className="building-dot dot-three" /></div><div className="building-legend"><span><i />运行正常</span><span>6 栋楼宇</span></div></div>
            <div className="task-panel"><div className="mock-title"><b>待办工单</b><span>查看全部</span></div>{[['空调设备巡检', '进行中'], ['3 号楼照明报修', '待接单'], ['消防设施月检', '已完成']].map(([name, status]) => <div className="task-row" key={name}><i /><div><b>{name}</b><small>工程维修组</small></div><span>{status}</span></div>)}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [solutionIndex, setSolutionIndex] = useState(0)
  const [openFaq, setOpenFaq] = useState(0)
  const [brief, setBrief] = useState('')
  const [copied, setCopied] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [formValues, setFormValues] = useState({ name: '', contact: '', type: '', budget: '', detail: '' })
  const currentSolution = solutions[solutionIndex]

  const closeMenu = () => setMenuOpen(false)

  const handleSolutionKeys = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      const next = (index + 1) % solutions.length
      setSolutionIndex(next)
      document.getElementById(`solution-tab-${next}`)?.focus()
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      const next = (index - 1 + solutions.length) % solutions.length
      setSolutionIndex(next)
      document.getElementById(`solution-tab-${next}`)?.focus()
    }
  }

  const generateBrief = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') || '')
    const contact = String(form.get('contact') || '')
    const type = String(form.get('type') || '')
    const budget = String(form.get('budget') || '')
    const detail = String(form.get('detail') || '')
    setFormValues({ name, contact, type, budget, detail })
    setSubmitError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/project-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, contact, project_type: type, budget, detail }),
      })
      const result = await response.json().catch(() => ({})) as { id?: string; message?: string }
      if (!response.ok || !result.id) {
        throw new Error(result.message || '服务暂时不可用，请稍后重试。你填写的内容已保留。')
      }
      const date = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
      setBrief(`七橙科技 · 项目需求单\n需求编号：${result.id}\n提交日期：${date}\n\n联系人：${name}\n联系方式：${contact}\n项目类型：${type}\n预算范围：${budget || '待沟通'}\n\n需求描述：\n${detail}\n\n建议下一步：\n1. 准备现有业务流程或参考资料；\n2. 确认核心用户与必须优先实现的功能；\n3. 与产品顾问进行一次需求梳理沟通。\n\n本需求已提交至七橙科技项目需求系统。`)
      setCopied(false)
    } catch (error) {
      setSubmitError(error instanceof Error && !(error instanceof TypeError) ? error.message : '无法连接到服务器，请检查网络后重试。你填写的内容已保留。')
    } finally {
      setIsSubmitting(false)
    }
  }

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(brief)
      setCopied(true)
    } catch {
      const textArea = document.createElement('textarea')
      textArea.value = brief
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      textArea.remove()
      setCopied(true)
    }
  }

  const downloadBrief = () => {
    const blob = new Blob([brief], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '七橙科技-项目需求单.txt'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <a className="skip-link" href="#main">跳到主要内容</a>
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#home" aria-label="七橙科技首页" onClick={closeMenu}><BrandMark /><span><b>七橙科技</b><small>QICHENG TECH</small></span></a>
          <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="主导航">
            <a href="#services" onClick={closeMenu}>服务能力</a>
            <a href="#solutions" onClick={closeMenu}>解决方案</a>
            <a href="#process" onClick={closeMenu}>合作流程</a>
            <a href="#about" onClick={closeMenu}>关于七橙</a>
            <a className="mobile-contact" href="#contact" onClick={closeMenu}>聊聊你的项目<ArrowUpRight size={17} /></a>
          </nav>
          <a className="button button--dark header-cta" href="#contact">聊聊你的项目<ArrowUpRight size={17} /></a>
          <button className="menu-toggle" aria-label={menuOpen ? '关闭导航菜单' : '打开导航菜单'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="home">
          <div className="hero-pattern" aria-hidden="true" />
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-kicker"><span><i />北京 · 软件定制开发</span><span>让技术真正服务业务</span></div>
              <h1>把想法，<br />做成<span className="headline-mark">好软件<i>。</i></span></h1>
              <p className="hero-description">不止交付代码，更理解你的业务。<br className="desktop-break" />从需求梳理、产品设计到开发运维，<br className="desktop-break" />七橙科技陪你走好数字化每一步。</p>
              <div className="hero-actions"><a className="button button--orange" href="#contact">开始你的项目<ArrowRight size={18} /></a><a className="text-link" href="#solutions">看看我们能做什么<ArrowDown size={17} /></a></div>
              <div className="hero-assurances"><span><Check size={15} />需求先行</span><span><Check size={15} />透明协作</span><span><Check size={15} />源码交付</span></div>
            </div>
            <Blueprint />
          </div>
          <div className="container hero-foot">
            <div><strong>全流程服务</strong><span>一个团队，从想法陪跑到上线</span></div>
            <div><strong>源代码交付</strong><span>核心资产清晰，迭代不受限</span></div>
            <div><strong>灵活合作</strong><span>支持全新开发与存量系统升级</span></div>
            <span className="hero-foot-note">Build software.<br />Grow business.</span>
          </div>
        </section>

        <section className="services section" id="services">
          <div className="container">
            <div className="section-heading services-heading"><div><span className="section-index">我们能做什么</span><h2>软件不该让你迁就，<br />它应该配合你的业务。</h2></div><p>拒绝功能堆砌，从真实的业务问题出发。<br />用合适的技术，做恰到好处的数字化。</p></div>
            <div className="service-grid">
              {services.map((service) => {
                const Icon = service.icon
                return <article className="service-item" key={service.title}><div className="service-icon"><Icon size={27} strokeWidth={1.6} /></div><h3>{service.title}</h3><p>{service.description}</p><div className="service-tags">{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div></article>
              })}
            </div>
            <div className="service-bottom"><span><Zap size={18} />没找到完全匹配的服务？</span><a href="#contact">定制开发，本就没有标准答案<ArrowUpRight size={17} /></a></div>
          </div>
        </section>

        <section className="solutions section" id="solutions">
          <div className="container">
            <div className="section-heading"><div><span className="section-index">典型解决方案</span><h2>从一个业务场景，<br />看见数字化的可能。</h2></div><p>以下为可定制的方案示例，<br />我们会根据你的实际业务重新设计。</p></div>
            <div className="solution-tabs" role="tablist" aria-label="典型解决方案">
              {solutions.map((solution, index) => {
                const Icon = solution.icon
                return <button id={`solution-tab-${index}`} key={solution.key} role="tab" aria-selected={solutionIndex === index} aria-controls="solution-panel" tabIndex={solutionIndex === index ? 0 : -1} className={solutionIndex === index ? 'active' : ''} onClick={() => setSolutionIndex(index)} onKeyDown={event => handleSolutionKeys(event, index)}><Icon size={20} /><span>{solution.short}</span><ArrowUpRight size={17} /></button>
              })}
            </div>
            <div className="solution-panel" id="solution-panel" role="tabpanel" aria-labelledby={`solution-tab-${solutionIndex}`} key={currentSolution.key}>
              <SolutionVisual type={currentSolution.key} />
              <div className="solution-copy"><span className="solution-industry">{currentSolution.industry}</span><h3>{currentSolution.title}</h3><p>{currentSolution.description}</p><div className="solution-modules">{currentSolution.modules.map(module => <span key={module}><Check size={14} />{module}</span>)}</div><a className="text-link" href="#contact">聊聊类似的业务场景<ArrowRight size={17} /></a></div>
            </div>
          </div>
        </section>

        <section className="process section" id="process">
          <div className="container">
            <div className="section-heading process-heading"><div><span className="section-index">合作流程</span><h2>七步，把不确定<br />变成可交付。</h2></div><p>每一步都有成果，每一阶段都可确认。<br />过程透明，结果才更可靠。</p></div>
            <ol className="process-list">
              {processSteps.map(([title, detail], index) => <li key={title}><span className="process-number">{String(index + 1).padStart(2, '0')}</span><span className="process-dot"><i /></span><h3>{title}</h3><p>{detail.split('\n').map(line => <span key={line}>{line}</span>)}</p></li>)}
            </ol>
            <div className="process-note"><MessageSquareText size={21} /><span>项目进行中，你将获得明确的对接人、定期的进度同步和可查看的阶段成果。</span></div>
          </div>
        </section>

        <section className="about section" id="about">
          <div className="container about-grid">
            <div className="about-brand-card">
              <div className="about-card-top"><BrandMark /><span>七种专业能力<br />一个可靠伙伴</span></div>
              <div className="about-quote">认真理解，<br />才会做得更好。</div>
              <div className="about-card-bottom"><span>北京七橙科技有限公司</span><span>BEIJING · CHINA</span></div>
            </div>
            <div className="about-copy"><span className="section-index">关于七橙</span><h2>技术是手段，<br />业务结果才是目的。</h2><p>北京七橙科技有限公司专注于软件定制开发与企业数字化服务。我们愿意花时间理解业务，也尊重每一次交付——因为一套真正好用的软件，应该让工作更简单，而不是制造新的负担。</p><div className="about-values"><div><strong>说人话</strong><span>减少技术黑话，沟通清楚直接</span></div><div><strong>做实事</strong><span>聚焦关键问题，不做无效堆砌</span></div><div><strong>负责任</strong><span>重视代码质量，也重视长期体验</span></div><div><strong>共成长</strong><span>跟上业务变化，持续迭代优化</span></div></div></div>
          </div>
        </section>

        <section className="faq section">
          <div className="container faq-grid"><div className="faq-heading"><span className="section-index">常见问题</span><h2>开始之前，<br />你可能想问。</h2><p>还有其他问题？<a href="#contact">整理需求，一起聊聊<ArrowUpRight size={15} /></a></p></div><div className="faq-list">{faqs.map((faq, index) => <div className={`faq-item ${openFaq === index ? 'is-open' : ''}`} key={faq.q}><h3><button aria-expanded={openFaq === index} aria-controls={`faq-answer-${index}`} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}><span>{faq.q}</span><ChevronDown size={20} /></button></h3><div className="faq-answer" id={`faq-answer-${index}`} hidden={openFaq !== index}><p>{faq.a}</p></div></div>)}</div></div>
        </section>

        <section className="contact section" id="contact">
          <div className="contact-pattern" aria-hidden="true" />
          <div className="container contact-grid">
            <div className="contact-copy"><span className="section-index">开始一个项目</span><h2>下一个好软件，<br />从一次认真沟通开始。</h2><p>不用准备完整的需求文档。告诉我们你的想法、遇到的问题，或正在使用的系统，先迈出第一步。</p><div className="contact-points"><span><CheckCircle2 size={20} />梳理核心需求与优先级</span><span><CheckCircle2 size={20} />明确适合的实现路径</span><span><CheckCircle2 size={20} />形成清晰的项目沟通材料</span></div><div className="contact-location"><Building2 size={20} /><div><b>北京七橙科技有限公司</b><span>立足北京 · 面向全国提供服务</span></div></div></div>
            <div className="brief-card">
              {!brief ? <form onSubmit={generateBrief}><div className="brief-card-heading"><div><span>项目需求单</span><h3>先简单介绍一下你的项目</h3></div><FileText size={27} /></div><div className="form-row"><label>怎么称呼你<input name="name" required autoComplete="name" placeholder="你的称呼" defaultValue={formValues.name} /></label><label>如何联系你<input name="contact" required autoComplete="tel" placeholder="手机号或邮箱" defaultValue={formValues.contact} /></label></div><div className="form-row"><label>项目类型<select name="type" required defaultValue={formValues.type}><option value="" disabled>请选择项目类型</option><option>企业管理系统</option><option>小程序 / 移动应用</option><option>网站 / 电商平台</option><option>AI 应用集成</option><option>数据整合与可视化</option><option>现有系统升级</option><option>其他定制需求</option></select></label><label>预算范围（选填）<select name="budget" defaultValue={formValues.budget}><option value="">暂不确定</option><option>5 万元以内</option><option>5–10 万元</option><option>10–30 万元</option><option>30–50 万元</option><option>50 万元以上</option></select></label></div><label>想解决什么问题？<textarea name="detail" required minLength={10} rows={4} defaultValue={formValues.detail} placeholder="例如：我们目前用表格管理客户和订单，希望做一套支持多人协作、权限管理的系统……" /></label>{submitError && <p className="form-error" role="alert">{submitError}</p>}<button className="button button--orange brief-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? '正在提交…' : '提交项目需求'}<ArrowRight size={18} /></button><p className="form-note"><ShieldCheck size={14} />提交后将保存至项目需求系统，用于后续项目沟通。</p></form> : <div className="brief-result"><span className="result-icon"><Check size={30} /></span><span className="section-index">需求单已生成</span><h3>好的开始，已经成功一半。</h3><p>需求已提交至项目需求系统。你可以复制或下载需求单，用于后续项目沟通。</p><pre>{brief}</pre><div className="result-actions"><button className="button button--orange" onClick={copyBrief}>{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? '已复制需求单' : '复制需求单'}</button><button className="button button--outline" onClick={downloadBrief}><Download size={17} />下载需求单</button></div><button className="edit-brief" onClick={() => setBrief('')}>返回修改需求</button></div>}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer"><div className="container footer-top"><a className="brand brand--footer" href="#home"><BrandMark /><span><b>七橙科技</b><small>QICHENG TECH</small></span></a><p>用合适的技术，解决真实的问题。</p><nav aria-label="页脚导航"><a href="#services">服务能力</a><a href="#solutions">解决方案</a><a href="#process">合作流程</a><a href="#about">关于七橙</a></nav><a className="footer-top-link" href="#home" aria-label="返回顶部"><ArrowUpRight size={20} /></a></div><div className="container footer-bottom"><span>© 2026 北京七橙科技有限公司</span><span>软件定制开发 · 企业数字化 · AI 应用集成</span></div></footer>
    </>
  )
}

export default App
