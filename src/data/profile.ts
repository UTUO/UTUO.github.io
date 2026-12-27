import type { ProfileData } from './schema';

export const profile: ProfileData = {
  name: '蕭仲恩',
  department: '輔仁大學醫學系',
  courseTitle: '115-1 機器學習',
  courseCode: 'DTG0013027',
  courseSchedule: '週一 12:40–15:30 · ES301',
  githubHandle: 'UTUO',
  githubUrl: 'https://github.com/UTUO',
  positioningTitle: 'Medical Student × Machine Learning',
  positioningSubtitle: '以臨床醫學的假設檢定與誤差代價意識，建立可重現、防洩漏、誠實揭露邊界的機器學習作品集。',
  oralDateLabel: '2026/12/28 12:40 期末口頭報告',
  summaryParagraphs: [
    '身為輔仁大學醫學系學生，在修習《115-1 機器學習（DTG0013027）》期間，我最關注的不是「套用最複雜的模型」，而是「如何界定資料邊界、防止特徵洩漏，並以臨床可解釋的誤差代價評估模型」。',
    '面對臨床診斷裡「漏診（False Negative）與過度檢查（False Positive）的非對稱成本」，我在 W06 乳癌與瑞士偽鈔案例中檢視 Sensitivity 與先驗機率調整；在 W12 血糖預測與 W15 Mauna Loa 時序對決中，理解小樣本高維度（p > n）下簡單基準模型的價值；並在獨立專題 Anime Popularity Lab 中建立零跨群隔離、2,000 次群組 Bootstrap 與停損閘門。',
  ],
  principles: [
    {
      title: '臨床導向的誤差意識',
      description: '不以單一 Accuracy 掩蓋風險，依任務場景拆解 Sensitivity、Specificity、期待誤判成本與實務邊界。',
    },
    {
      title: '防洩漏與嚴謹基準',
      description: '前處理（PCA、字典擬合、標準化）一律僅於訓練折內擬合；群組資料採家族隔離切分，並與簡單統計基準公平對決。',
    },
    {
      title: '實證誠信與透明盤點',
      description: '清楚區分原課堂實證（Status A）、有截圖待補齊（Status B）、獨立補充實跑（Status C）、跨課程作品（Status D）與未授課缺口（Status E/F）。',
    },
  ],
  skills: [
    {
      id: 'skill-supervised',
      category: '監督式學習與醫療分類',
      skill: 'LDA / QDA / SVM / Decision Tree / Random Forest / XGBoost',
      competencySummary: '於 W04–W06 與 W10 完成 1-SE 剪枝、OOB 誤差分析、RBF SVM 網格調參、先驗機率成本校正與集成迴歸。',
      evidenceLinks: [
        { label: 'W04 決策樹剪枝', href: '/coursework/w04-decision-tree/' },
        { label: 'W06 乳癌與紙幣分類', href: '/coursework/w06-lda-qda-svm/' },
        { label: 'W10 棒球薪資集成學習', href: '/coursework/w10-ensemble-baseball/' },
      ],
    },
    {
      id: 'skill-timeseries-dl',
      category: '深度學習與時間序列基準',
      skill: 'SimpleRNN / LSTM / GRU / Keras CNN / SARIMA',
      competencySummary: '於 W12 建立 30/60 分鐘模擬血糖預測，於 W14 實作 3×3 卷積濾鏡與離線 4 形狀 CNN，於 W15 驗證 60 期預測 SARIMA 優於 LSTM。',
      evidenceLinks: [
        { label: 'W12 RNN 血糖預測', href: '/coursework/w12-rnn-cgm/' },
        { label: 'W14 CNN 濾鏡與分類', href: '/coursework/w14-cnn-filters/' },
        { label: 'W15 SARIMA vs LSTM', href: '/coursework/w15-timeseries-vs-rnn/' },
      ],
    },
    {
      id: 'skill-representation',
      category: '降維、集群與語意嵌入',
      skill: 'PCA / t-SNE / K-means / Ward.D2 / Ridge / GELU MLP / Sentence Embeddings',
      competencySummary: '於 W02 與 W05 驗證 Z-標準化對 PCA 與輪廓係數的決定性影響；於獨立專題整合 768 維語意向量與 43 維結構化特徵。',
      evidenceLinks: [
        { label: 'W02 降維分析', href: '/coursework/w02-dim-reduction/' },
        { label: 'W05 隨機森林與分群', href: '/coursework/w05-rf-clustering/' },
        { label: 'Anime Popularity Lab', href: '/projects/anime-popularity-lab/' },
      ],
    },
    {
      id: 'skill-engineering',
      category: '統計驗證與工程可重現性',
      skill: 'GroupShuffleSplit / Group Bootstrap / Git & PR / Astro + TypeScript',
      competencySummary: '以系列群組隔離、2,000 次配對 Bootstrap、Starlette 本地推論與自動化隱私稽核腳本確保公開交付物零洩漏。',
      evidenceLinks: [
        { label: 'W09 Git 與版本控制', href: '/coursework/w09-git-github/' },
        { label: 'GitHub 公開生態系', href: '/github/' },
        { label: 'Anime Popularity Lab', href: '/projects/anime-popularity-lab/' },
      ],
    },
  ],
  timeline: [
    {
      period: 'W01–W06（09/14–11/02）',
      title: '統計基礎、非監督結構與臨床分類模型',
      detail: '完成降維、決策樹、隨機森林、集群標準化，以及 WDBC 乳癌 98.26% 分類與瑞士偽鈔先驗成本分析。',
    },
    {
      period: 'W09–W10（11/09–11/16）',
      title: '工程版本控制與集成學習防洩漏實戰',
      detail: '建立 Git Branch / PR 協作流程，並於棒球薪資資料嚴格排除 Salary 目標洩漏後驗證 RF（MSE 0.1865）優勢。',
    },
    {
      period: 'W11–W15（11/23–12/21）',
      title: '神經網路、序列模型與公平時間序列基準',
      detail: '由 W11 類神經理論銜接至 W12 CGM RNN、W14 CNN 濾鏡與 W15 Mauna Loa SARIMA vs LSTM 公平對決。',
    },
    {
      period: '跨課程獨立研究 → W16（11/08–12/28）',
      title: 'Anime Popularity Lab 與 GitHub Pages 整合交付',
      detail: '完成 v1.0 凍結研究（N=912, G=669）與 v2.0 延伸驗證（F03/F04/F07），整合至 UTUO.github.io 靜態作品集與 7 頁簡報模式。',
    },
  ],
};
