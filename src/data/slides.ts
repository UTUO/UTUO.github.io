import { profile } from './profile';
import { instructors } from './instructors';
import {
  courseworkItems,
  mainSemesterItems,
  crossCourseItems,
} from './coursework';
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
    | 'apl-design'
    | 'apl-results'
    | 'reflection'
    | 'github-qa';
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

const w04 = bySlug('w04-decision-tree');
const w05 = bySlug('w05-rf-clustering');
const w06 = bySlug('w06-lda-qda-svm');
const w09 = bySlug('w09-git-github');
const w10 = bySlug('w10-ensemble-baseball');
const w11 = bySlug('w11-neural-networks-gap');
const w12 = bySlug('w12-rnn-cgm');
const w13 = bySlug('w13-campus-holiday');
const w14 = bySlug('w14-cnn-filters');
const w15 = bySlug('w15-timeseries-vs-rnn');
const w16 = bySlug('w16-final-showcase');

const mainInstructors = instructors.filter((inst) => inst.isMainInstructor);
const moduleInstructor = instructors.find((inst) => inst.id === 'course-module');

const statusCounts = {
  A: mainSemesterItems.filter((i) => i.status === 'A').length,
  B: mainSemesterItems.filter((i) => i.status === 'B').length,
  C: mainSemesterItems.filter((i) => i.status === 'C').length,
  E: mainSemesterItems.filter((i) => i.status === 'E').length,
  F: mainSemesterItems.filter((i) => i.status === 'F').length,
  D: crossCourseItems.length,
  supplementary: mainSemesterItems.filter((i) => i.isSupplementary).length,
};

const aplN1 = animeLabData.frozenModels.find((m) => m.id === 'N1')!;
const aplR1 = animeLabData.frozenModels.find((m) => m.id === 'R1')!;
const aplN0 = animeLabData.frozenModels.find((m) => m.id === 'N0')!;
const aplB0 = animeLabData.frozenModels.find((m) => m.id === 'B0')!;
const aplPrimaryN = animeLabData.bootstrapResults.find((b) =>
  b.comparison.startsWith('N0'),
)!;
const aplPrimaryB = animeLabData.bootstrapResults.find((b) =>
  b.comparison.startsWith('B2'),
)!;

export const presentationSlides: SlideDefinition[] = [
  {
    index: 1,
    id: 'slide-1-cover',
    kicker: `${profile.courseTitle}（${profile.courseCode}）· ${profile.oralDateLabel}`,
    title: profile.positioningTitle,
    subtitle:
      '以醫學訓練的假設檢定與誤差代價意識，建立可重現、防洩漏、誠實揭露邊界的機器學習作品集',
    layout: 'cover',
    keyMetrics: [
      {
        label: '公開身分與課程',
        value: `${profile.name} · ${profile.department}`,
        detail: `GitHub：${profile.githubHandle} · ${profile.courseSchedule}`,
        tone: 'accent',
      },
      {
        label: '五位教師盤點覆蓋',
        value: `${mainInstructors.length} 位教師 / ${mainSemesterItems.length} 週`,
        detail: `Status A ${statusCounts.A} 週 · 補充實跑 ${statusCounts.supplementary} 週 · 跨課程 Status D ${statusCounts.D} 項`,
        tone: 'success',
      },
      {
        label: 'APL 凍結盲測 (N1)',
        value: `MAE ${aplN1.mae.toFixed(4)}`,
        detail: `N=912 / 669 群 · R² ${aplN1.r2.toFixed(4)} · 語意增益 -${aplPrimaryN.pctReduction.toFixed(2)}%`,
        tone: 'success',
      },
      {
        label: '時序公平基準 (W15)',
        value: `${w15.metrics[0].value} vs ${w15.metrics[1].value}`,
        detail: `SARIMA (${w15.metrics[0].value}) 勝過 LSTM (${w15.metrics[1].value}) · 實證簡單模型紀律`,
        tone: 'accent',
      },
    ],
    extra: {
      gradingWeights: w16.metrics.map((m) => ({
        label: m.label,
        value: m.value,
        detail: m.detail,
      })),
      positioningNote: profile.summaryParagraphs[0],
    },
  },
  {
    index: 2,
    id: 'slide-2-instructors',
    kicker: 'Slide 02 · 五位共授教師全學期盤點（35% 評分核心）',
    title: '以「問題類型 × 驗證邊界」串聯全學期學習地圖',
    subtitle: `涵蓋 ${mainInstructors.map((i) => i.name).join('、')} 五位教師與 W06 統計分類模組，誠實區分 Status A–F 與獨立補充實跑`,
    layout: 'instructors',
    extra: {
      instructors: mainInstructors.map((inst) => ({
        name: inst.name,
        weeks: inst.weeks.join(' · '),
        role: inst.roleLabel,
        highlights: inst.coreTopics.slice(0, 3).join(' / '),
      })),
      moduleNote: moduleInstructor
        ? `${moduleInstructor.name}：HW01 乳癌 98.26%（已繳交）＋ Case2 瑞士紙幣補充實跑`
        : '',
      statusSummary: [
        { code: 'A', label: '完整驗證', count: statusCounts.A },
        { code: 'B', label: '截圖＋補實跑', count: statusCounts.B },
        { code: 'C', label: '教材＋補實跑/整合', count: statusCounts.C },
        { code: 'D', label: '跨課程獨立區', count: statusCounts.D },
        { code: 'E', label: `理論銜接缺口 (${w11.weekCode})`, count: statusCounts.E },
        { code: 'F', label: `校慶停課 (${w13.weekCode})`, count: statusCounts.F },
      ],
    },
  },
  {
    index: 3,
    id: 'slide-3-coursework',
    kicker: 'Slide 03 · 代表課程實證精選（Observed & Supplementary）',
    title: '從臨床漏診代價、集成防洩漏到時序基準公平對決',
    subtitle: '每項公開指標皆可追溯至原課程 Notebook 或本機 JSON 補充實跑輸出',
    layout: 'coursework',
    bullets: [
      {
        title: `${w06.weekCode} 乳癌診斷與瑞士紙幣先驗校正（${w06.metrics[0].value}）`,
        detail: `WDBC 四模型準確率皆為 98.26%，但 QDA 與 Linear SVM 敏感度達 ${w06.metrics[1].value}（僅 1 例 FN）；瑞士紙幣套用 1% 偽鈔先驗後 QDA 每千張預期成本由 164.83 降至 ${w06.metrics[3].value.replace(' / 1k', '')}。`,
      },
      {
        title: `${w10.weekCode} 棒球球員薪資集成學習（RF Test MSE ${w10.metrics[0].value}）`,
        detail: `n=263 嚴格移除 Salary 目標洩漏後，Random Forest (${w10.metrics[0].value}) 優於 XGBoost (${w10.metrics[1].value})、CART (${w10.metrics[2].value}) 與 GLM (${w10.metrics[3].value})。`,
      },
      {
        title: `${w12.weekCode} CGM 血糖預測 & ${w15.weekCode} Mauna Loa 時序基準對決`,
        detail: `W12 多變量 LSTM 將 30m RMSE 降至 ${w12.metrics[0].value}（1h 回看 11.24 勝過 3h 13.75）；W15 60 期 CO₂ 預測 SARIMA ${w15.metrics[0].value}（MASE 0.678）完勝 LSTM ${w15.metrics[1].value}。`,
      },
      {
        title: `補充實跑矩陣：${w04.weekCode} / ${w05.weekCode} / ${w14.weekCode}`,
        detail: `W04 1-SE 剪枝 4 葉維持 ${w04.metrics[2].value}；W05 Z-標準化 Ward.D2 純度 ${w05.metrics[1].value} vs 未標準化 K-means ${w05.metrics[2].value}；W14 離線 4 形狀 CNN 達 ${w14.metrics[0].value}。`,
      },
    ],
    chart: w15.chart
      ? {
          title: w15.chart.title,
          subtitle: w15.chart.subtitle,
          lowerIsBetter: w15.chart.lowerIsBetter,
          data: w15.chart.data,
        }
      : undefined,
    extra: {
      w10Chart: w10.chart
        ? {
            title: 'W10 棒球對數薪資 Test MSE（n=53）',
            data: w10.chart.data,
          }
        : undefined,
    },
  },
  {
    index: 4,
    id: 'slide-4-apl-design',
    kicker: 'Slide 04 · 獨立研究（15%）：Anime Popularity Lab 問題與防洩漏設計',
    title: '以日本 TV 動畫簡介與結構資料估計累積對數人氣',
    subtitle: '跨課程延伸整合（final_v1_001 ＋ final_v2_001）· 嚴格定位為回溯估計，非開播前預測',
    layout: 'apl-design',
    extra: {
      funnelSteps: animeLabData.funnelSteps,
      leakageControls: animeLabData.leakageControls,
      pilotNote: animeLabData.pilotExclusionNote,
      targetFormula: 'y = ln(1 + Members)',
      featureSummary: `${animeLabData.featureEngineering.structuredDims} ＋ T0 (${animeLabData.featureEngineering.textEncoders[0].dims}) / T (${animeLabData.featureEngineering.textEncoders[1].dims})`,
    },
  },
  {
    index: 5,
    id: 'slide-5-apl-results',
    kicker: 'Slide 05 · 實證結果、群組 Bootstrap 與 v2 雙延伸驗證',
    title: `N1 達 MAE ${aplN1.mae.toFixed(4)}（R² ${aplN1.r2.toFixed(4)}），語意向量貢獻 -${aplPrimaryN.pctReduction.toFixed(2)}% 誤差降幅`,
    subtitle: '凍結盲測（N=912, G=669）、2,000 次群組重抽樣與 F04 / F07 零窺視訓練池驗證',
    layout: 'apl-results',
    chart: {
      title: '凍結盲測集 7 模型 Test MAE 對照（越低越好）',
      subtitle: `N1 (${aplN1.mae.toFixed(4)}) 與 R1 (${aplR1.mae.toFixed(4)}) 僅差 0.0011，證實主要增益來自 768d 語意表徵`,
      lowerIsBetter: true,
      data: animeLabData.frozenModels.map((m) => ({
        label: m.id === 'N1' ? 'N1 · MLP (S+T)' : `${m.id} · ${m.featureSet}`,
        value: m.mae,
        displayValue: `${m.mae.toFixed(4)} (R² ${m.r2.toFixed(3)})`,
        highlight: m.isRecommended || m.id === 'R1',
      })),
    },
    extra: {
      bootstraps: [aplPrimaryN, aplPrimaryB, animeLabData.bootstrapResults[2], animeLabData.bootstrapResults[3]],
      v2Highlights: [
        {
          code: 'F03 不確定性',
          value: `80% / 90% 覆蓋率 79.9% / 89.9%`,
          detail: `N1 三折 OOF MAE ${animeLabData.v2Extensions.f03.oofMae} · 年代 ECDF 對照`,
        },
        {
          code: 'F04 語意檢索',
          value: `AUC-ROC ${animeLabData.v2Extensions.f04.aucRoc}`,
          detail: `同系列餘弦 ${animeLabData.v2Extensions.f04.sameSeriesCosine.split('（')[0]} vs 跨系列 ${animeLabData.v2Extensions.f04.randomCrossCosine.split('（')[0]} · δ ${animeLabData.v2Extensions.f04.cliffsDelta.split('（')[0]}`,
        },
        {
          code: 'F07 去獎項評分',
          value: 'Track 1 MAE 0.5082 / Track 2 0.5944',
          detail: '移除 Award Winning（42d S_clean）並通過 2021–2025 時間外推 5 項停損閘門',
        },
      ],
      baselineCompare: `N0 (${aplN0.mae.toFixed(4)}) → N1 (${aplN1.mae.toFixed(4)}) · B0 (${aplB0.mae.toFixed(4)})`,
    },
  },
  {
    index: 6,
    id: 'slide-6-reflection',
    kicker: 'Slide 06 · 跨領域學習反思與研究誠信',
    title: '從醫學臨床思維凝鍊出的四條機器學習準則',
    subtitle: '以數據驗證而非直覺臆測作為模型選用與AI協作的最後防線',
    layout: 'reflection',
    bullets: [
      {
        title: '01｜臨床誤判非對稱代價（FN vs. FP）',
        detail: `W06 WDBC 相同 98.26% 準確率下，QDA／Linear SVM 將漏診減半（97.67% vs 95.35%）；低盛行率 1% 時必須校正先驗，避免真實部署大量誤報。`,
      },
      {
        title: '02｜公平基準與簡單模型紀律（p > n 警覺）',
        detail: `W15 SARIMA (0.945) 勝過 LSTM (1.517)、W10 RF (0.1865) 勝過 XGBoost (0.2130)、APL 線性 R1 (0.9126) 幾乎追平 MLP N1 (0.9115)。`,
      },
      {
        title: '03｜前處理隔離與尺度陷阱防護',
        detail: `W02/W05 實證未標準化會讓 Silhouette 虛高 (0.5747) 卻使純度跌至 68.51%；PCA、字典擬合與群組隔離皆嚴格鎖在訓練折內。`,
      },
      {
        title: '04｜誠實邊界與 AI 協作可審計性',
        detail: `誠實標註 ${w11.weekCode} (Status ${w11.status})、${w13.weekCode} (Status ${w13.status})、APL 影像停損 (STOPPED_DEFERRED) 與獨立重算誤差（${animeLabData.independentAudit.metricsError.split('（')[0]} / Bootstrap ${animeLabData.independentAudit.bootstrapError.split('（')[0]}）。`,
      },
    ],
    keyMetrics: [
      {
        label: '獨立指標重算誤差',
        value: '< 3×10⁻⁸',
        detail: '6,384 筆凍結預測獨立驗證',
        tone: 'success',
      },
      {
        label: 'Bootstrap 重算精度',
        value: '< 1×10⁻¹⁵',
        detail: '2,000 次群組重抽樣 seed=42',
        tone: 'success',
      },
      {
        label: '隱私與路徑掃描',
        value: '0 洩漏',
        detail: '零學號 / 零 Email / 零本機路徑',
        tone: 'accent',
      },
    ],
  },
  {
    index: 7,
    id: 'slide-7-github-qa',
    kicker: 'Slide 07 · GitHub 公開生態系與教師 Q&A 準備',
    title: '完整交付架構、開源邊界與互動展示入口',
    subtitle: `感謝五位教師指導 · ${profile.name}（${profile.department} / GitHub ${profile.githubHandle}）`,
    layout: 'github-qa',
    extra: {
      repos: [
        {
          name: 'UTUO/UTUO.github.io',
          role: '個人數位作品集目標站（Astro Static + TS + 16:9 簡報）',
          href: '/',
        },
        {
          name: 'UTUO/Baseball_Ensemble_Learning',
          role: `W10 棒球集成學習（已排除 Salary 洩漏 · RF MSE ${w10.metrics[0].value}）`,
          href: `/coursework/${w10.slug}/`,
        },
        {
          name: 'UTUO/Ensemble_Learning',
          role: 'W10 集成學習教材演練與環境設定',
          href: `/coursework/${w10.slug}/`,
        },
        {
          name: 'UTUO/git-tutorial',
          role: `W09 Git/GitHub 版本控制實作（${w09.metrics[0].value}）`,
          href: `/coursework/${w09.slug}/`,
        },
      ],
      aplBoundary: animeLabData.openSourceBoundary.releaseCandidateNote,
      qaTopics: [
        '醫學 × ML 定位與 FN/FP 代價',
        'W15 SARIMA vs LSTM 與 p > n 基準',
        'W05 標準化陷阱與 W10 防洩漏',
        'APL 群組隔離、影像停損與 F04/F07',
        'AI 協作驗證（SHA-256 與獨立重算）',
      ],
      githubUrl: profile.githubUrl,
    },
  },
];
