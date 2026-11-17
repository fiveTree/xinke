import type { Dictionary } from './en';

export const zh: Dictionary = {
  meta: {
    title: '生物质颗粒机与整线交钥匙工程 | GRANDPELLET',
    description:
      'GRANDPELLET 机械专业生产颗粒机、锤片粉碎机、烘干机及成套生物质颗粒生产线。27 年以上行业经验，项目交付全球 80 多个国家。',
  },
  nav: {
    home: '首页',
    products: '产品中心',
    solutions: '解决方案',
    about: '关于我们',
    news: '新闻动态',
    contact: '联系我们',
  },
  header: {
    getQuote: '获取报价',
    openMenu: '打开菜单',
    closeMenu: '关闭菜单',
    languageLabel: '语言',
    topEmail: 'sales@grandpellet.com',
    topPhone: '+86-531-8888-6666',
  },
  hero: {
    slides: [
      {
        eyebrow: '第八代颗粒机',
        title: '专利设计，为长期稳定制粒而生',
        points: ['双层模具，高效制粒', '耐磨合金压辊', '自动润滑，除尘冷却控制'],
        cta: '了解更多',
        href: '/products/pellet-machine',
        image: '/hero-2.jpg',
      },
      {
        eyebrow: '整线交钥匙工程',
        title: '从原料到成品颗粒的一站式交付',
        points: ['完整工艺链工程设计', '根据现场定制布局', '安装、调试与培训'],
        cta: '查看解决方案',
        href: '/solutions',
        image: '/hero-1.jpg',
      },
      {
        eyebrow: '高效锤片粉碎机',
        title: '稳定粉碎，精工制造',
        points: ['动平衡检测，运行平稳', 'CNC 加工，精度稳定', '出料粒度灵活，除尘系统完善'],
        cta: '了解更多',
        href: '/products/hammer-mill',
        image: '/product-hammer-mill.jpg',
      },
    ],
  },
  strengths: {
    items: [
      {
        title: '工程经验与全球交付',
        description: '27 年以上行业经验，拥有丰富的全球颗粒生产线项目执行经验。',
      },
      {
        title: '先进制造与质量保障',
        description: '4 大现代化制造基地，配备 CNC 加工中心与独立质量检测中心。',
      },
      {
        title: '交钥匙方案与项目管控',
        description: '提供定制化整线交钥匙方案，标准化流程，项目执行可靠。',
      },
    ],
  },
  about: {
    eyebrow: '关于 GRANDPELLET',
    heading: '成立于 1998 年，领先的颗粒成型设备制造商',
    paragraphs: [
      'GRANDPELLET 机械专注于中大型生物质颗粒生产线的交钥匙工程，涵盖设计、制造、安装与调试。',
      '核心产品包括颗粒机、锤片粉碎机、破碎机、烘干机、颗粒冷却机、包装机及辅助设备，广泛应用于生物质颗粒生产线与物料致密成型系统。',
    ],
    cta: '了解更多',
    stats: [
      { value: '27+', label: '年行业经验' },
      { value: '4', label: '大制造基地' },
      { value: '80+', label: '服务国家' },
      { value: '500+', label: '交付项目' },
    ],
  },
  hotProduct: {
    eyebrow: '热销产品',
    title: '第八代颗粒机',
    description:
      '专利高效制粒方案，专为连续工业化运行设计。适用于木屑、锯末、秸秆、竹屑等农林废弃物，同时支持固废资源化、活性炭生产及锂电池负极材料加工。',
    features: [
      '高精度耐磨合金钢压辊，使用寿命长',
      '硬齿面减速机，动力传输稳定',
      '风冷系统支持 24 小时连续运行',
      '加粗锻造主轴，强度与可靠性更高',
      'SKF 进口主轴轴承，运行稳定',
    ],
    cta: '了解更多',
    image: '/product-pellet-mill.jpg',
  },
  products: {
    eyebrow: '我们的产品',
    heading: '颗粒生产整线设备',
    description:
      '核心产品涵盖颗粒机、锤片粉碎机、破碎机、烘干机、颗粒冷却机、包装机及辅助设备，广泛应用于中大型生物质颗粒生产线。',
    cta: '查看全部产品',
    readMore: '了解更多',
    items: [
      {
        slug: 'pellet-machine',
        name: '颗粒机',
        image: '/product-pellet-mill.jpg',
        description: '专利双层模具与耐磨合金压辊，生物质物料连续高效制粒。',
        features: [
          '双层环模设计，产量高',
          '耐磨合金钢压辊，使用寿命长',
          '自动润滑系统，带除尘与冷却控制',
          '支持 24 小时连续工业化运行',
        ],
      },
      {
        slug: 'hammer-mill',
        name: '锤片粉碎机',
        image: '/product-hammer-mill.jpg',
        description: '通过动平衡检测与全 CNC 加工，运行平稳、效率高、长期稳定。',
        features: [
          '动平衡检测认证，运行平稳',
          '全 CNC 加工，精度与稳定性兼备',
          '可更换筛网，出料粒度灵活可调',
          '完善除尘系统，车间清洁环保',
        ],
      },
      {
        slug: 'wood-chipper',
        name: '木材削片机',
        image: '/product-chipper.jpg',
        description: '重型一体化结构，智能液压进料，大产能连续稳定削片。',
        features: [
          '重型焊接钢结构，长期运行稳定',
          '智能液压进料系统，自动适应物料',
          '大产能削片，适用原木、枝桠与板皮',
          '耐磨合金刀片，更换维护便捷',
        ],
      },
      {
        slug: 'double-roller-shredder',
        name: '双辊撕碎机',
        image: '/product-shredder.jpg',
        description: '大功率行星减速机与强化切削部件，撕碎性能稳定可靠。',
        features: [
          '大功率行星减速机，扭矩输出强劲',
          '强化切削部件，应对坚硬物料',
          '低速大扭矩撕碎，低噪音低粉尘',
          '可处理托盘、废木材与大块生物质',
        ],
      },
      {
        slug: 'rotary-drum-dryer',
        name: '滚筒烘干机',
        image: '/product-dryer.jpg',
        description: '面向生物质的扬料板结构，物料分散均匀，烘干高效稳定。',
        features: [
          '生物质专用扬料板，物料分散均匀',
          '换热面积大，烘干效率高',
          '水分控制稳定，保障后端制粒',
          '适用锯末、木片、秸秆及纤维物料',
        ],
      },
      {
        slug: 'pellet-cooler',
        name: '颗粒冷却机',
        image: '/product-cooler.jpg',
        description: '逆流冷却设计，快速降低颗粒温度与水分，保障储存包装品质。',
        features: [
          '逆流冷却原理，颗粒不裂纹',
          '快速降低温度与水分',
          '出料均匀，残留率低',
          '保障颗粒硬度，利于储存运输',
        ],
      },
    ],
  },
  solutions: {
    eyebrow: '原料解决方案',
    heading: '面向多种生物质与固废的可靠制粒方案',
    description:
      '凭借 27 年以上经验，我们处理多种生物质与废弃物，为全球客户交付可靠、高品质的制粒方案。从破碎、烘干、粉碎到制粒、冷却、包装的完整工艺链，均按物料特性定制。',
    cta: '查看解决方案',
    readMore: '了解更多',
    materials: [
      {
        name: '原木与大径木材',
        image: '/material-log.jpg',
        description: '来自林场与锯木厂的大径原木，材质坚实、尺寸均匀。',
      },
      {
        name: '木材锯末',
        image: '/material-sawdust.jpg',
        description: '木材加工副产物，颗粒细小、粒度一致。',
      },
      {
        name: '农业废弃物',
        image: '/material-straw.jpg',
        description: '各类作物的秸秆、稻壳与茎秆，天然纤维丰富。',
      },
      {
        name: '含钉木材',
        image: '/material-nail-wood.jpg',
        description: '含金属件的建筑模板与拆除木料。',
      },
      {
        name: 'EFB 与软质生物质',
        image: '/material-efb.jpg',
        description: '棕榈丝等柔软纤维类植物残余物。',
      },
      {
        name: 'RDF 与特殊物料',
        image: '/material-rdf.jpg',
        description: '成分复杂多样的工业或城市固废。',
      },
    ],
    process: {
      heading: '完整的颗粒生产工艺',
      description:
        '每条生产线均按物料特性进行工程设计，确保高效运行、颗粒品质均匀，实现安全、可扩展、环保的燃料生产。',
      steps: [
        { name: '破碎', description: '削片与撕碎，将原料处理至均匀尺寸。' },
        { name: '烘干', description: '滚筒烘干至理想含水率。' },
        { name: '粉碎', description: '锤片粉碎机精细粉碎，达到制粒要求。' },
        { name: '制粒', description: '颗粒机高压致密成型。' },
        { name: '冷却', description: '逆流冷却，稳定颗粒硬度。' },
        { name: '包装', description: '自动称重、装袋与码垛。' },
      ],
    },
  },
  tech: {
    eyebrow: '技术实力',
    heading: '八代制粒技术的持续演进',
    points: [
      '从 2009 年推出第一代颗粒机，到 2020 年发布第八代离心高效机型，每一次迭代都由真正的技术进步驱动，而非外观更新。',
      '2010 年，我们获得全国首个颗粒机发明专利，实现制粒技术的基础性突破，确立了长期创新路径。',
      '依托数十年的工程积累与多项专利技术，我们的颗粒机为满足不断变化的物料、工业化规模生产与长期稳定运行而设计。',
    ],
    image: '/about-factory.jpg',
  },
  news: {
    eyebrow: '新闻与案例',
    heading: 'GRANDPELLET 最新动态',
    readMore: '了解更多',
    viewAll: '查看全部新闻',
    items: [
      {
        slug: 'indonesia-6-8tph-waste-wood',
        category: '项目案例',
        title: '印尼 6–8 吨/时废木料生物质颗粒生产线',
        date: '2024-11-11',
        image: '/news-1.jpg',
        excerpt:
          '一条完整的 6–8 吨/时废木料颗粒生产线在印尼成功投产，涵盖削片、烘干、粉碎、制粒、冷却与包装。',
      },
      {
        slug: 'thailand-120000-ton-rubber-wood',
        category: '项目案例',
        title: '泰国年产 12 万吨橡胶木颗粒生产线',
        date: '2025-05-12',
        image: '/news-2.jpg',
        excerpt: '泰国大型橡胶木颗粒项目实现稳定运行，为出口市场交付优质燃料颗粒。',
      },
      {
        slug: '100000-ton-industrial-pellet-line',
        category: '公司新闻',
        title: '年产 10 万吨生物质颗粒生产线配套工业级颗粒机',
        date: '2024-09-30',
        image: '/news-3.jpg',
        excerpt:
          '我们的工程团队交付了一条年产 10 万吨的生物质颗粒生产线，配备多台第八代工业级颗粒机。',
      },
    ],
  },
  contactCta: {
    heading: '获取免费咨询',
    description: '留下您的联系方式，我们的团队将与您沟通物料、产能与项目需求。',
    phoneLabel: '电话',
    phone: '+86-531-8888-6666',
    emailLabel: '邮箱',
    email: 'sales@grandpellet.com',
    whatsappLabel: 'WhatsApp',
    whatsapp: '+86-138-0000-0000',
  },
  form: {
    name: '您的姓名',
    namePlaceholder: '请输入姓名',
    email: '电子邮箱',
    emailPlaceholder: 'name@company.com',
    phone: '电话 / WhatsApp',
    phonePlaceholder: '+86 138 0000 0000',
    country: '国家',
    countryPlaceholder: '您所在的国家',
    message: '留言内容',
    messagePlaceholder: '请告诉我们您的物料、产能与项目需求……',
    submit: '发送询盘',
    submitting: '发送中……',
    success: '感谢您的咨询！询盘已发送，我们的团队将在 24 小时内联系您。',
    error: '抱歉，发送失败，请重试或直接发送邮件给我们。',
    required: '请填写姓名、邮箱与留言内容。',
  },
  footer: {
    description:
      'GRANDPELLET 机械是领先的致密成型与制粒设备制造商，专注于中大型生物质颗粒生产线的交钥匙工程。',
    quickLinks: '快速链接',
    productsTitle: '产品中心',
    contactTitle: '联系我们',
    address: '中国山东省济南市工业园区',
    rights: '版权所有。',
  },
  productsPage: {
    title: '产品中心',
    subtitle: '生物质颗粒生产线成套设备——从破碎、烘干到制粒、冷却与包装。',
    inquiry: '发送询盘',
    details: '查看详情',
  },
  productDetail: {
    featuresTitle: '核心特点',
    specsTitle: '技术亮点',
    inquiryCta: '咨询该设备',
    backToProducts: '返回产品列表',
    relatedTitle: '配套生产线',
  },
  solutionsPage: {
    title: '解决方案',
    subtitle: '按物料特性定制的完整工艺链——从破碎、烘干、粉碎到制粒、冷却与包装。',
  },
  aboutPage: {
    title: '关于我们',
    subtitle: '始于 1998 年，领先的致密成型与制粒设备制造商。',
    manufacturingTitle: '先进制造与质量保障',
    manufacturingText:
      '四大现代化制造基地配备 CNC 加工中心与独立质量检测中心，保障每一台交付设备的精度与可靠性。',
    missionTitle: '我们的使命',
    missionText: '以可靠的设备与专业的交钥匙服务，帮助全球客户将生物质与废弃物转化为宝贵的清洁能源。',
    historyTitle: '发展历程',
    history: [
      { year: '1998', text: '公司成立，专注机械制造。' },
      { year: '2009', text: '第一代颗粒机推向市场。' },
      { year: '2010', text: '获得全国首个颗粒机发明专利。' },
      { year: '2020', text: '第八代离心高效颗粒机发布。' },
      { year: '2025', text: '颗粒生产线交付全球五大洲 80 多个国家。' },
    ],
  },
  newsPage: {
    title: '新闻与案例',
    subtitle: '来自 GRANDPELLET 的项目交付故事与公司动态。',
  },
  contactPage: {
    title: '联系我们',
    subtitle: '告诉我们您的物料、产能与项目需求，工程团队将在 24 小时内回复。',
    addressLabel: '地址',
    formTitle: '发送询盘',
  },
  common: {
    readMore: '了解更多',
    learnMore: '查看详情',
    home: '首页',
  },
};
