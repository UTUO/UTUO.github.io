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
  bullets?: Array<{ title: string; detail: string }>;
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
    kicker: `輔仁大學醫學系 · ${profile.courseTitle}（${profile.courseCode}）`,
    title: profile.positioningTitle,
    subtitle:
      '我是蕭仲恩。這份作品集整理了五位教師的機器學習實作，以及日本動畫人氣預測專題，分享如何以重視證據與風險的視角看待模型。',
    layout: 'cover',
    keyMetrics: [
      {
        label: '報告人',
        value: profile.name,
        detail: `${profile.department} · 2026/12/28`,
        tone: 'accent',
      },
      {
        label: '公開作品集',
        value: `GitHub @${profile.githubHandle}`,
        detail: 'UTUO.github.io 個人電子履歷',
        tone: 'default',
      },
      {
        label: '課程範圍',
        value: '5 位授課教師',
        detail: '從資料降維、樹模型到序列深度學習',
        tone: 'success',
      },
      {
        label: '自主研究專題',
        value: '4,672 部動畫',
        detail: 'Anime Popularity Lab 人氣估計',
        tone: 'accent',
      },
    ],
    extra: {
      gradingWeights: [
        { label: 'GitHub 網站與數位履歷', value: '40%' },
        { label: '五位教師作業成果', value: '35%' },
        { label: '額外自主資料分析', value: '15%' },
        { label: '現場口頭問答', value: '10%' },
      ],
      skills: [
        '監督式分類與迴歸（決策樹、RF、XGBoost、LDA/QDA、SVM）',
        '非監督降維與分群（PCA、t-SNE、K-means、Ward.D2）',
        '深度學習與時間序列（RNN/LSTM/GRU、CNN、SARIMA）',
        '版本控制與網站呈現（Git / GitHub、Astro 靜態網頁）',
      ],
    },
  },
  {
    index: 2,
    id: 'slide-2-instructors',
    kicker: '02 · 五位教師課程成果總覽',
    title: '一學期五位教師的學習地圖與成果',
    subtitle: '每個單元都保留完整五段式詳細頁面、圖表與程式碼連結，供課後深入檢閱。',
    layout: 'instructors',
    extra: {
      instructors: [
        {
          name: '蔡嘉仁',
          weeks: 'W01 · W06 · W11 · W16',
          topic: '導論、統計分類與作品集',
          outcome: '建立電子履歷架構；W06 乳癌與紙幣分類達 98.26%，聚焦漏診風險。',
        },
        {
          name: '游鎮瑋',
          weeks: 'W02 · W14',
          topic: '降維分析與 CNN 影像',
          outcome: '比較標準化對 PCA / t-SNE 的影響；完成手寫卷積濾鏡與小型形狀分類。',
        },
        {
          name: '盧宏益',
          weeks: 'W03 · W04 · W05',
          topic: '決策樹、隨機森林與分群',
          outcome: '1-SE 剪枝精簡至 4 葉（97.12%），並驗證 Z-標準化對分群純度的關鍵影響。',
        },
        {
          name: '龔一鴻',
          weeks: 'W09 · W10',
          topic: 'Git / GitHub 與集成學習',
          outcome: '建立分支與協作紀錄；棒球薪資預測確認隨機森林誤差最低（MSE 0.1865）。',
        },
        {
          name: '吳周駿',
          weeks: 'W12 · W15',
          topic: '血糖 RNN 與時間序列',
          outcome: '模擬血糖 30 分鐘預測（LSTM 9.96 mg/dL）；CO₂ 長期預測 SARIMA 勝過 LSTM。',
        },
      ],
    },
  },
  {
    index: 3,
    id: 'slide-3-coursework',
    kicker: '03 · 代表性作業亮點',
    title: '從醫學漏診風險到簡單基準模型的威力',
    subtitle: '挑選三個最能代表本學期收穫的課堂實作。',
    layout: 'coursework',
    bullets: [
      {
        title: 'W06 乳癌與偽鈔分類｜不只看準確率',
        detail: '四個模型準確率同為 98.26%，但 QDA 與 Linear SVM 將惡性漏診（FN）降到 1 例；偽鈔 1% 低盛行率下，校正先驗機率後 QDA 誤報大幅減少。',
      },
      {
        title: 'W10 棒球薪資｜移除洩漏後的集成比較',
        detail: '排除原始薪資欄位避免偷看答案後，隨機森林（MSE 0.1865）比 XGBoost（0.2130）與線性模型（0.3958）更穩健。',
      },
      {
        title: 'W12 血糖預測｜多變量資訊勝過堆層數',
        detail: '加入飲食與胰島素等協變量後，多變量 LSTM 的 30 分鐘預測誤差由 12.11 降至 9.96 mg/dL。',
      },
    ],
    chart: w15.chart
      ? {
          title: 'W15 CO₂ 60 期預測 RMSE（越低越好）',
          subtitle: '具明顯趨勢與季節性時，傳統 SARIMA（0.945）完勝 LSTM（1.517）',
          lowerIsBetter: true,
          data: w15.chart.data,
        }
      : undefined,
  },
  {
    index: 4,
    id: 'slide-4-apl',
    kicker: '04 · 自主資料分析專題',
    title: 'Anime Popularity Lab：日本 TV 動畫人氣估計',
    subtitle: '把故事簡介與基本條件轉化為特徵，在未見動畫上驗證模型能學到多少訊號。',
    layout: 'apl-overview',
    chart: {
      title: '未見動畫測試誤差 MAE（越低越好，N=912）',
      subtitle: '加入故事語意後誤差下降 15.4%，線性 Ridge（R1）與神經網路（N1）幾乎平手',
      lowerIsBetter: true,
      data: [
        { label: 'B0 · 僅看年代均值', value: aplB0.mae, displayValue: aplB0.mae.toFixed(2) },
        { label: 'N0 · MLP（僅結構欄位）', value: aplN0.mae, displayValue: aplN0.mae.toFixed(2) },
        { label: 'R1 · Ridge（結構＋語意）', value: aplR1.mae, displayValue: aplR1.mae.toFixed(2), highlight: true },
        { label: 'N1 · MLP（結構＋語意）', value: aplN1.mae, displayValue: aplN1.mae.toFixed(2), highlight: true },
      ],
    },
    extra: {
      summaryPoints: [
        {
          title: '研究問題',
          detail: '能否只用動畫基本條件與故事簡介，估計它在 MyAnimeList 的長期累積人氣？',
        },
        {
          title: '核心方法',
          detail: '將 4,672 部動畫按「系列作品」分組切分（3,760 訓練 / 912 測試），避免同一部作品的續作同時出現在訓練與測試集。',
        },
        {
          title: '代表結果',
          detail: '加入故事語意向量後，誤差下降 15.4%（MAE 降至 0.91、R² 達 0.73），顯示故事描述本身提供重要資訊。',
        },
      ],
      screenshotSrc: '/artifacts/apl/journey3_simulator_light_1440.png',
      screenshotAlt: 'Anime Popularity Lab 互動分析介面畫面',
      screenshotCaption: '專題分析介面畫面（原創示範案例與合成佔位封面）',
    },
  },
  {
    index: 5,
    id: 'slide-5-closing',
    kicker: '05 · 學習心得與作品集入口',
    title: '從課堂作業走向可持續累積的電子履歷',
    subtitle: '謝謝五位老師與各位同學的聆聽，歡迎透過 GitHub 與詳細頁面檢閱並指教。',
    layout: 'closing',
    bullets: [
      {
        title: '01｜看懂「錯在哪裡」，比準確率更重要',
        detail: '醫學篩檢與低盛行率情境中，漏診與誤報代價不同，指標選擇必須回到問題本身。',
      },
      {
        title: '02｜最複雜的模型不一定最好',
        detail: '從 CO₂（SARIMA 勝 LSTM）到動畫專題（Ridge 追平 MLP），公平比較才能看到真實增益。',
      },
      {
        title: '03｜把每次練習變成可追溯的作品',
        detail: '清楚標示資料來源、補充實作與研究限制，讓每份報告都禁得起檢驗。',
      },
    ],
    extra: {
      repos: [
        { name: 'UTUO/UTUO.github.io', desc: '本作品集網站原始碼', href: 'https://github.com/UTUO/UTUO.github.io' },
        { name: 'UTUO/Baseball_Ensemble_Learning', desc: '棒球薪資預測實作', href: 'https://github.com/UTUO/Baseball_Ensemble_Learning' },
        { name: 'UTUO/git-tutorial', desc: 'Git 分支與協作練習', href: 'https://github.com/UTUO/git-tutorial' },
      ],
      githubUrl: profile.githubUrl,
    },
  },
];
