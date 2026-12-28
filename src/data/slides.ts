import { profile } from './profile';
import { courseworkItems } from './coursework';
import { animeLabData } from './animeLab';
import type { BarChartDatum, CourseworkItem } from './schema';

export interface SlideMetric {
  label: string;
  value: string;
  detail: string;
  tone?: 'default' | 'accent' | 'success' | 'warning';
}

export interface SlideDefinition {
  index: number;
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  layout:
    | 'cover'
    | 'instructors'
    | 'coursework'
    | 'apl-overview'
    | 'closing';
  keyMetrics?: SlideMetric[];
  bullets?: Array<{ title: string; meta?: string; detail: string }>;
  chart?: {
    title: string;
    subtitle: string;
    lowerIsBetter?: boolean;
    data: BarChartDatum[];
  };
  extra?: Record<string, unknown>;
}

const bySlug = (slug: string): CourseworkItem => {
  const found = courseworkItems.find((item) => item.slug === slug);
  if (!found) {
    throw new Error(`Missing canonical coursework item: ${slug}`);
  }
  return found;
};

const w15 = bySlug('w15-timeseries-vs-rnn');
const aplB0 = animeLabData.frozenModels.find((m) => m.id === 'B0')!;
const aplN0 = animeLabData.frozenModels.find((m) => m.id === 'N0')!;
const aplR1 = animeLabData.frozenModels.find((m) => m.id === 'R1')!;
const aplN1 = animeLabData.frozenModels.find((m) => m.id === 'N1')!;

export const presentationSlides: SlideDefinition[] = [
  {
    index: 1,
    id: 'slide-1-cover',
    kicker: '01 · 關於我與個人 GitHub',
    title: profile.name,
    subtitle: '輔仁大學醫學系學生。平常喜歡用 Python 和 R 做資料分析，也寫改善日常學習效率的小工具。',
    layout: 'cover',
    keyMetrics: [
      {
        label: '個人網站',
        value: 'UTUO.github.io',
        detail: '整理作品、學習筆記與技術能力',
        tone: 'accent',
      },
      {
        label: 'GitHub',
        value: `@${profile.githubHandle}`,
        detail: '公開網站與課程練習原始碼',
        tone: 'default',
      },
      {
        label: '專題研究',
        value: 'Anime Popularity Lab',
        detail: '日本 TV 動畫人氣估計',
        tone: 'success',
      },
      {
        label: '個人工具',
        value: 'Audio Transcription Pipeline',
        detail: '會議語音自動轉錄工具',
        tone: 'default',
      },
    ],
    extra: {
      focusAreas: [
        '醫學與健康相關的資料分析與風險評估',
        '機器學習模型比較與交叉驗證',
        '使用 Python、R 與 Astro 整理可持續更新的作品',
      ],
    },
  },
  {
    index: 2,
    id: 'slide-2-instructors',
    kicker: '02 · 機器學習課程作品總覽',
    title: '一學期五位教師的課程練習',
    subtitle: '網站內每個單元都保留五段式說明、圖表與可點擊的程式連結。',
    layout: 'instructors',
    extra: {
      instructors: [
        {
          name: '蔡嘉仁',
          weeks: 'W01 · W06 · W11 · W16',
          topic: '導論、統計分類與作品集',
          outcome: '建立個人網站架構；完成乳癌與偽鈔分類，並記錄類神經概念筆記。',
        },
        {
          name: '游鎮瑋',
          weeks: 'W02 · W14',
          topic: '降維分析與 CNN',
          outcome: '比較標準化對 PCA 與 t-SNE 的影響，並實作基礎卷積濾鏡與形狀分類。',
        },
        {
          name: '盧宏益',
          weeks: 'W03 · W04 · W05',
          topic: '決策樹、隨機森林與分群',
          outcome: '以 1-SE 剪枝精簡決策樹至 4 葉，並觀察標準化對分群結果的差異。',
        },
        {
          name: '龔一鴻',
          weeks: 'W09 · W10',
          topic: 'Git 與集成學習',
          outcome: '練習分支與版本管理；在棒球薪資預測中比較線性、樹與集成模型。',
        },
        {
          name: '吳周駿',
          weeks: 'W12 · W15',
          topic: '血糖 RNN 與時間序列',
          outcome: '模擬連續血糖預測，並比較二氧化碳序列上 SARIMA 與 LSTM 的表現。',
        },
      ],
    },
  },
  {
    index: 3,
    id: 'slide-3-coursework',
    kicker: '03 · 代表性課程實作',
    title: '三個讓我最有收穫的課堂練習',
    subtitle: '從課堂實作中，學習如何判斷模型的好壞。',
    layout: 'coursework',
    bullets: [
      {
        title: '01｜準確率相同，結果就一樣嗎？',
        meta: '乳癌分類（W06）',
        detail: '四個模型的準確率同為 98.26%，漏診人數卻有所不同。評估模型時，也需要考慮不同錯誤所帶來的代價。',
      },
      {
        title: '02｜該提供模型哪些資訊？',
        meta: '棒球薪資與血糖預測（W10、W12）',
        detail: '薪資預測需要排除可能洩漏答案的欄位；血糖預測則能透過加入時間資訊，改善預測表現。',
      },
      {
        title: '03｜模型越複雜就越好嗎？',
        meta: 'CO₂ 時間序列預測（W15）',
        detail: '在具有明顯趨勢與季節性的資料中，傳統統計模型 SARIMA 的預測誤差反而低於深度學習模型 LSTM。',
      },
    ],
    chart: w15.chart
      ? {
          title: '不同模型的 CO₂ 預測誤差',
          subtitle: 'RMSE 越低，代表預測誤差越小。',
          lowerIsBetter: true,
          data: w15.chart.data.map((d) => ({
            ...d,
            displayValue: d.value.toFixed(3),
          })),
        }
      : undefined,
  },
  {
    index: 4,
    id: 'slide-4-apl',
    kicker: '04 · 自主專題研究',
    title: 'Anime Popularity Lab',
    subtitle: '用動畫基本條件與故事簡介，估計日本 TV 動畫的長期人氣。',
    layout: 'apl-overview',
    chart: {
      title: '未見動畫測試誤差 MAE（越低越好，N=912）',
      subtitle: '加入故事語意後誤差下降 15.4%，線性模型與神經網路表現相近',
      lowerIsBetter: true,
      data: [
        { label: '只看年代平均', value: aplB0.mae, displayValue: aplB0.mae.toFixed(2) },
        { label: 'MLP（僅結構欄位）', value: aplN0.mae, displayValue: aplN0.mae.toFixed(2) },
        { label: 'Ridge（結構＋語意）', value: aplR1.mae, displayValue: aplR1.mae.toFixed(2), highlight: true },
        { label: 'MLP（結構＋語意）', value: aplN1.mae, displayValue: aplN1.mae.toFixed(2), highlight: true },
      ],
    },
    extra: {
      summaryPoints: [
        {
          title: '研究問題',
          detail: '能否只用播放條件與故事簡介，估計日本 TV 動畫在 MyAnimeList 上的長期累積人氣？',
        },
        {
          title: '資料切分方式',
          detail: '4,672 部動畫按「系列作品」分組切分（3,760 訓練 / 912 測試），避免續作同時出現在訓練與測試集。',
        },
        {
          title: '主要發現',
          detail: '加入故事簡介的語意向量後，誤差下降 15.4%（MAE 0.91、R² 0.73）。',
        },
      ],
      screenshotSrc: '/artifacts/apl/journey3_simulator_light_1440.png',
      screenshotAlt: 'Anime Popularity Lab 分析介面畫面',
      screenshotCaption: '專題分析介面畫面（使用原創示範案例）',
    },
  },
  {
    index: 5,
    id: 'slide-5-closing',
    kicker: '05 · 學習收穫與未來方向',
    title: '持續把想法做成看得見的作品',
    subtitle: '謝謝老師與同學的聆聽，歡迎透過 GitHub 或網站查看細節並指教。',
    layout: 'closing',
    bullets: [
      {
        title: '看懂錯誤代價',
        detail: '準確率只是起點，實際問題需要看敏感度、誤報率與資料分布。',
      },
      {
        title: '先做簡單基準',
        detail: '不管在 CO₂ 預測或動畫專題，簡單模型都能幫忙判斷複雜方法是否真的有用。',
      },
      {
        title: '未來方向',
        detail: '繼續結合醫學背景與資料分析，也持續改進日常會用到的本機工具與個人網站。',
      },
    ],
    extra: {
      repos: [
        { name: 'UTUO/UTUO.github.io', desc: '本個人網站原始碼', href: 'https://github.com/UTUO/UTUO.github.io' },
        { name: 'UTUO/Baseball_Ensemble_Learning', desc: '棒球薪資預測練習', href: 'https://github.com/UTUO/Baseball_Ensemble_Learning' },
        { name: 'UTUO/git-tutorial', desc: 'Git 基礎練習', href: 'https://github.com/UTUO/git-tutorial' },
      ],
      githubUrl: profile.githubUrl,
    },
  },
];
