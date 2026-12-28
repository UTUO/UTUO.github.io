import type { ProfileData } from './schema';

export const profile: ProfileData = {
  name: '蕭仲恩',
  department: '輔仁大學醫學系',
  courseTitle: '115-1 機器學習',
  courseCode: 'DTG0013027',
  courseSchedule: '週一 12:40–15:30 · ES301',
  githubHandle: 'UTUO',
  githubUrl: 'https://github.com/UTUO',
  positioningTitle: 'Medical Student × Data Science',
  positioningSubtitle: '輔仁大學醫學系學生。平常喜歡用 Python 和 R 處理資料、做機器學習實驗，也寫一些改善日常學習效率的小工具。',
  oralDateLabel: '2026/12/28 期末報告',
  summaryParagraphs: [
    '我就讀輔仁大學醫學系，對資料分析、機器學習與實用工具開發感興趣。學醫學讓我習慣在看到數字前，先問資料是怎麼來的、錯了會有多嚴重，這些想法後來也自然帶進了寫程式和建模的過程。',
    '這學期修習機器學習課程時，我從乳癌診斷與偽鈔判別練習了解漏診和誤報的差別，在血糖與二氧化碳時間序列裡比較統計模型和神經網路，也把跨課程做的動畫人氣預測專題整理進這個網站，希望這裡能持續記錄之後的研究與作品。',
  ],
  principles: [
    {
      title: '先看問題和代價，再挑模型',
      description: '醫學篩檢和一般分類不同，漏掉陽性與誤報的後果不一樣，所以不能只看準確率一個數字。',
    },
    {
      title: '模型驗證',
      description: '標準化和降維只用訓練資料擬合，有系列或時間關聯的資料也分開切分，並保留簡單模型當基準。',
    },
    {
      title: '把資料來源寫清楚',
      description: '區分課堂當初繳交的成果與課後補跑的實作，也不隱藏模型的限制和做不到的地方。',
    },
  ],
  skills: [
    {
      id: 'skill-programming',
      category: '程式語言與資料處理',
      skill: 'Python · R · pandas · scikit-learn · Git',
      competencySummary: '用 Python 與 R 清理表格資料、畫圖、做交叉驗證，並以 Git / GitHub 管理版本。',
      evidenceLinks: [
        { label: 'Git 練習與版本管理', href: '/coursework/w09-git-github/' },
        { label: 'GitHub 專案', href: '/github/' },
      ],
    },
    {
      id: 'skill-supervised',
      category: '機器學習與統計建模',
      skill: 'LDA / QDA · SVM · 決策樹 · 隨機森林 · XGBoost · Ridge',
      competencySummary: '做過分類、剪枝、隨機森林與迴歸分析，練習調參、處理特徵洩漏與比較不同模型。',
      evidenceLinks: [
        { label: '乳癌與紙幣分類', href: '/coursework/w06-lda-qda-svm/' },
        { label: '棒球薪資預測', href: '/coursework/w10-ensemble-baseball/' },
      ],
    },
    {
      id: 'skill-dl-ts',
      category: '深度學習與時間序列',
      skill: 'RNN / LSTM / GRU · CNN · SARIMA · 語意向量',
      competencySummary: '練習過連續血糖與二氧化碳時間序列預測、基礎卷積濾鏡，以及結合文字語意向量做人氣估計。',
      evidenceLinks: [
        { label: '血糖預測 RNN', href: '/coursework/w12-rnn-cgm/' },
        { label: 'CO₂ 時間序列', href: '/coursework/w15-timeseries-vs-rnn/' },
      ],
    },
    {
      id: 'skill-tools',
      category: '開發與網頁工具',
      skill: 'Astro · TypeScript · ffmpeg · 會議語音自動轉錄工具',
      competencySummary: '製作靜態個人網站呈現作品，並在 Apple Silicon Mac 上開發整合語音活動偵測、本機語音辨識與逐字稿清理流程的會議語音轉錄工具。',
      evidenceLinks: [
        { label: 'Anime Popularity Lab', href: '/projects/anime-popularity-lab/' },
        { label: 'GitHub 總覽', href: '/github/' },
      ],
    },
  ],
  timeline: [
    {
      period: '2026 秋 · W01–W06',
      title: '統計分類與資料前處理',
      detail: '練習 PCA / t-SNE 降維、決策樹剪枝、隨機森林、分群標準化，以及乳癌與偽鈔分類。',
    },
    {
      period: '2026 秋 · W09–W10',
      title: 'Git 協作與集成學習',
      detail: '建立分支與版本紀錄習慣，完成棒球球員薪資預測的樹模型比較。',
    },
    {
      period: '2026 秋 · W11–W15',
      title: '神經網路與時間序列',
      detail: '實作模擬血糖預測、基礎 CNN 濾鏡，以及 CO₂ 序列上 SARIMA 和 LSTM 的對照。',
    },
    {
      period: '2026 冬',
      title: 'Anime Popularity Lab 與個人網站',
      detail: '整理日本 TV 動畫人氣預測專題與各週課程作品，建立可長期更新的個人網站。',
    },
  ],
};
