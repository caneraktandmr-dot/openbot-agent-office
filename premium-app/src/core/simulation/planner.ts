import type { AgentId, Lang } from '../types';

export interface PlannedTask {
  key: string;
  assignee: AgentId;
  collaborators?: AgentId[];
  title: string;
  effort: number;
  after: string[];
  /** Feature this task belongs to, used for handoff messages and bugs. */
  feature?: string;
  kind: 'research' | 'system' | 'design' | 'build' | 'test' | 'review';
}

interface Blueprint {
  match: RegExp;
  features: Record<Lang, string>[];
}

const BLUEPRINTS: Blueprint[] = [
  {
    match: /e-?commerce|shop|store|market|do['‘’]?kon|savdo|магазин|mağaza/i,
    features: [
      { en: 'Product catalog', uz: 'Mahsulotlar katalogi', tr: 'Ürün kataloğu' },
      { en: 'Cart & checkout', uz: 'Savat va to‘lov', tr: 'Sepet ve ödeme' },
      { en: 'Login page', uz: 'Login sahifa', tr: 'Giriş sayfası' },
    ],
  },
  {
    match: /landing|lending|promo|portfolio|tanıtım/i,
    features: [
      { en: 'Hero section', uz: 'Hero bo‘limi', tr: 'Açılış bölümü' },
      { en: 'Pricing section', uz: 'Narxlar bo‘limi', tr: 'Fiyatlandırma bölümü' },
      { en: 'Contact form', uz: 'Aloqa formasi', tr: 'İletişim formu' },
    ],
  },
  {
    match: /dashboard|admin|crm|analytics|panel/i,
    features: [
      { en: 'Login page', uz: 'Login sahifa', tr: 'Giriş sayfası' },
      { en: 'KPI charts', uz: 'KPI grafiklar', tr: 'KPI grafikleri' },
      { en: 'Data table', uz: 'Ma’lumotlar jadvali', tr: 'Veri tablosu' },
    ],
  },
  {
    match: /mobile|ios|android|ilova|uygulama/i,
    features: [
      { en: 'Onboarding', uz: 'Onboarding', tr: 'Tanıtım ekranları' },
      { en: 'Home screen', uz: 'Bosh ekran', tr: 'Ana ekran' },
      { en: 'Profile screen', uz: 'Profil ekrani', tr: 'Profil ekranı' },
    ],
  },
  {
    match: /api|backend|server|bot/i,
    features: [
      { en: 'Data model', uz: 'Ma’lumotlar modeli', tr: 'Veri modeli' },
      { en: 'REST endpoints', uz: 'REST endpointlar', tr: 'REST uç noktaları' },
      { en: 'Auth', uz: 'Avtorizatsiya', tr: 'Kimlik doğrulama' },
    ],
  },
  {
    match: /blog|news|yangilik|journal|haber/i,
    features: [
      { en: 'Post list', uz: 'Maqolalar ro‘yxati', tr: 'Yazı listesi' },
      { en: 'Post page', uz: 'Maqola sahifasi', tr: 'Yazı sayfası' },
      { en: 'Admin editor', uz: 'Admin muharrir', tr: 'Yönetici editörü' },
    ],
  },
];

const DEFAULT_FEATURES: Record<Lang, string>[] = [
  { en: 'Login page', uz: 'Login sahifa', tr: 'Giriş sayfası' },
  { en: 'Main page', uz: 'Asosiy sahifa', tr: 'Ana sayfa' },
  { en: 'Settings', uz: 'Sozlamalar', tr: 'Ayarlar' },
];

const jitter = (n: number) => Math.round(n * (0.85 + Math.random() * 0.3));

/** Splits a brief into role-based tasks with dependencies. */
export function planProject(brief: string, lang: Lang): PlannedTask[] {
  const bp = BLUEPRINTS.find((b) => b.match.test(brief));
  const features = (bp ? bp.features : DEFAULT_FEATURES).map((f) => f[lang]);
  const t = lang === 'uz'
    ? { research: 'Tadqiqot: raqobatchilar va talablar', system: 'Design system va wireframe', design: 'UI dizayn', build: 'Kod', test: 'Test', review: 'Yakuniy ko‘rib chiqish va topshirish' }
    : lang === 'tr'
      ? { research: 'Araştırma: rakipler ve gereksinimler', system: 'Tasarım sistemi ve tel çerçeve', design: 'Arayüz tasarımı', build: 'Kodlama', test: 'Test', review: 'Son kontrol ve teslim' }
      : { research: 'Research: competitors & requirements', system: 'Design system & wireframes', design: 'UI design', build: 'Build', test: 'Test', review: 'Final review & delivery' };

  const tasks: PlannedTask[] = [
    { key: 'research', assignee: 'research', title: t.research, effort: jitter(14), after: [], kind: 'research' },
    { key: 'system', assignee: 'designer', title: t.system, effort: jitter(11), after: ['research'], kind: 'system' },
  ];
  features.forEach((f, i) => {
    tasks.push({ key: `design${i}`, assignee: 'designer', title: `${t.design}: ${f}`, effort: jitter(9), after: ['system'], feature: f, kind: 'design' });
    tasks.push({ key: `build${i}`, assignee: 'developer', collaborators: ['qa'], title: `${t.build}: ${f}`, effort: jitter(15), after: [`design${i}`], feature: f, kind: 'build' });
    tasks.push({ key: `test${i}`, assignee: 'qa', collaborators: ['developer'], title: `${t.test}: ${f}`, effort: jitter(8), after: [`build${i}`], feature: f, kind: 'test' });
  });
  tasks.push({ key: 'review', assignee: 'manager', title: t.review, effort: jitter(6), after: features.map((_, i) => `test${i}`), kind: 'review' });
  return tasks;
}

export const BUGS: Record<Lang, string[]> = {
  en: [
    'the session token expires after 1 minute',
    'the form submits twice on a slow network',
    'the layout breaks on screens under 375px',
    'the total ignores the discount code',
  ],
  uz: [
    'session token 1 daqiqada tugab qolyapti',
    'sekin internetda forma ikki marta yuborilyapti',
    '375px dan kichik ekranda layout buzilyapti',
    'jami summa chegirma kodini hisobga olmayapti',
  ],
  tr: [
    'oturum anahtarı 1 dakika sonra geçersiz oluyor',
    'yavaş bağlantıda form iki kez gönderiliyor',
    '375 pikselden dar ekranlarda yerleşim bozuluyor',
    'toplam tutar indirim kodunu hesaba katmıyor',
  ],
};
