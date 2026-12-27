import type { CourseworkItem } from './schema';

export const SUPPLEMENTARY_LABEL = '獨立補充實跑（2026-12-27 本機補齊，非原課堂繳交檔案）';

export const courseworkItems: CourseworkItem[] = [
  {
    slug: 'w01-intro-portfolio',
    weekCode: 'W01',
    dateLabel: '09/14',
    title: '機器學習導論與 GitHub 電子履歷規格',
    subtitle: '五師共授總綱與五段式作品集架構',
    instructorId: 'tsai-chia-jen',
    instructorName: '蔡嘉仁',
    status: 'C',
    statusLabel: '整合呈現於 W16 與本網站',
    isSupplementary: false,
    summary: '建立 115-1 機器學習課程問題架構，並制定 GitHub Pages 電子履歷的固定五段呈現模板（問題背景、方法重點、實作紀錄、結果解讀、反思修正）。',
    tags: ['課程導論', 'GitHub Pages', '作品集規格'],
    metrics: [
      { label: '核心授課教師', value: '5 位', detail: '共授涵蓋統計、樹模型、Git 與深度學習', tone: 'accent' },
      { label: '作品結構模板', value: '5 段式', detail: '背景 / 方法 / 實作 / 結果 / 反思' },
      { label: '網站與履歷權重', value: '40%', detail: '期末總評分佔比最高之核心交付' },
    ],
    figures: [],
    resources: [
      { label: 'UTUO/UTUO.github.io 作品集原始碼', url: 'https://github.com/UTUO/UTUO.github.io', badge: '公開 Repo', external: true },
      { label: '16:9 期末口頭簡報整合頁', url: '/presentation/', badge: '站內展示' },
    ],
    sections: {
      background: '第一週課程說明跨教師共授架構，要求學生將整學期零散的 R 與 Python 實驗整理為具可讀性、可追蹤且能對外展示的 GitHub Pages 電子履歷。',
      method: [
        '確立電子履歷定位：以專業領域結合機器學習實證，而非僅堆積程式碼片段。',
        '統一每週單元之五段敘事格式，確保非本領域聽眾也能快速掌握問題、資料邊界與驗證指標。',
      ],
      implementation: [
        '於 W16 期末整合階段實作為 Astro 靜態網站架構，採用單一 TypeScript 資料來源驅動全站與簡報模式。',
        '嚴格落實公開隱私紅線，僅保留姓名、系級、課程代碼與 GitHub 帳號，排除學號、Email 與本機私密路徑。',
      ],
      results: [
        '本網站全部 12 週實際授課／實作單元皆完整套用 W01 五段式標準模板。',
        '將原作業狀態誠實區分為 A–F 六類，提供透明且可稽核的學習歷程映射。',
      ],
      reflection: [
        '將期末展示從「臨時整理投影片」轉化為「學期全程證據鏈」，迫使每次實作在記錄階段就先釐清資料來源與評估準則。',
      ],
    },
  },
  {
    slug: 'w02-dim-reduction',
    weekCode: 'W02',
    dateLabel: '09/21',
    title: '數據分析與維度縮減：EDA · PCA · t-SNE',
    subtitle: '標準化對主成分的決定性影響與流形保留比較',
    instructorId: 'yu-chen-wei',
    instructorName: '游鎮瑋',
    status: 'A',
    statusLabel: '完整保留＋獨立補充驗證',
    isSupplementary: true,
    supplementaryNote: SUPPLEMENTARY_LABEL,
    summary: '針對原課堂 Notebook 缺漏執行計數之處進行全離線獨立重跑驗證，比較 Penguins 標準化前後 PCA 差異，以及 WDBC（569×30）與 Digits（1,797×64）上 PCA 與 t-SNE 的結構保留度。',
    tags: ['PCA', 't-SNE', 'Z-標準化', 'Trustworthiness', 'Silhouette'],
    metrics: [
      { label: 'Penguins 標準化 PC1+PC2', value: '88.15%', detail: 'PC1 68.85% + PC2 19.30%（N=343）', tone: 'accent' },
      { label: '未標準化 PC1 假性主導', value: '99.99%', detail: '體重克數尺度壓倒其餘三特徵', tone: 'warning' },
      { label: 'Digits t-SNE Trustworthiness', value: '0.9917', detail: '顯著高於 PCA 之 0.8296（perplexity=30）', tone: 'success' },
      { label: 'WDBC t-SNE Silhouette', value: '0.4621', detail: 'perplexity=30 勝過 PCA 之 0.4377' },
    ],
    chart: {
      title: 'W02 高維度資料降維 Trustworthiness 比較（獨立補充實跑 · Observed）',
      subtitle: '數值越接近 1.0 代表二維投影越能忠實保留原始高維鄰近結構',
      unitLabel: 'Trustworthiness (0–1)',
      data: [
        { label: 'WDBC · PCA (2D)', value: 0.874, displayValue: '0.8740' },
        { label: 'WDBC · t-SNE (perp=30)', value: 0.9426, displayValue: '0.9426', highlight: true },
        { label: 'Digits · PCA (2D)', value: 0.8296, displayValue: '0.8296' },
        { label: 'Digits · t-SNE (perp=30)', value: 0.9917, displayValue: '0.9917', highlight: true },
      ],
    },
    figures: [
      {
        src: '/artifacts/supplementary/w02_penguins_pca.png',
        alt: 'Penguins 資料集標準化前後 PCA 解釋變異與二維散佈圖',
        caption: 'Penguins (N=343)：Z-標準化後 PC1 (68.85%) 與 PC2 (19.30%) 清晰分離 Gentoo 與另外兩物種；未標準化則因 body_mass_g 尺度過大造成 99.99% 假性變異集中。',
      },
      {
        src: '/artifacts/supplementary/w02_wdbc_tsne.png',
        alt: 'WDBC 乳癌資料集 PCA 與不同 perplexity t-SNE 對照圖',
        caption: 'WDBC (569×30)：比較 PCA 與 t-SNE（perplexity 5 / 30 / 50）對良惡性群聚之分離度與鄰域保留度。',
      },
      {
        src: '/artifacts/supplementary/w02_digits_pca_tsne.png',
        alt: 'Digits 64 維手寫數字 PCA 與 t-SNE 降維對照圖',
        caption: 'Digits (1,797×64)：線性 PCA 僅解釋 28.51% 變異（Silhouette 0.1051），非線性 t-SNE Trustworthiness 達 0.9917。',
      },
    ],
    reproducibilityCmd: 'python scripts/supplementary/sup_w02_dimred.py --penguins-csv <DATA_DIR>/pe_size.csv --outdir public/artifacts/supplementary',
    resources: [
      { label: 'sup_w02_dimred.py（降維獨立補充實跑腳本）', url: 'https://github.com/UTUO/UTUO.github.io/blob/main/scripts/supplementary/sup_w02_dimred.py', badge: '補充實跑程式', external: true },
      { label: 'w02_metrics.json（實跑輸出數據）', url: '/artifacts/supplementary/w02_metrics.json', badge: '實證 JSON' },
    ],
    resourceNote: '原課堂 4 份 Notebook 與截圖保留於本機唯讀目錄；上方連結為經隱私清理之獨立補充實跑腳本與輸出數據。',
    sections: {
      background: '醫學檢驗與生物測量資料常同時包含不同物理單位（如公克與毫米）及數十維共線特徵，若未先進行尺度檢查與適當降維，將導致視覺探索失真或分群失效。',
      method: [
        '於企鵝測量資料（4 維特徵，N=343 完整列）比較 Z-score 標準化前後 PCA 解釋變異與主成分載荷（loadings）。',
        '於 WDBC（30 維）與 Digits（64 維）資料集以 Trustworthiness 與 Silhouette Score 量化比較線性 PCA 與非線性 t-SNE（perplexity=5, 30, 50）。',
      ],
      implementation: [
        '原課堂已繳交第二週截圖並保留 4 份單元 Notebook；本次撰寫離線可重現腳本 sup_w02_dimred.py 補齊未記錄之執行輸出與統一圖表。',
        '於 Penguins 載荷分析中檢查 PC1 權重（flipper_length_mm 0.5758、body_mass_g 0.5482、bill_length_mm 0.4556、bill_depth_mm -0.4005）與 PC2（bill_depth_mm 0.7980）。',
        '課綱亦涵蓋 UMAP，惟本機離線補充環境未安裝 umap-learn，故未偽造 UMAP 數值，僅於反思中說明概念差異。',
      ],
      results: [
        '未標準化 Penguins PCA 的 PC1 看似解釋 99.99% 變異，實質卻完全被體重公克數主導；標準化後 PC1+PC2 合理呈現 88.15% 解釋變異與 0.4300 輪廓係數。',
        '高維非線性結構（Digits 64 維）中，PCA 2D 僅保留 28.51% 變異（Silhouette 0.1051），t-SNE（perp=30）將 Silhouette 提升至 0.5553、Trustworthiness 達 0.9917。',
      ],
      reflection: [
        't-SNE 雖在二維視覺分離與局部鄰域保留表現極佳，但不保留全域距離且無法直接投影新樣本；實務建立後續分類器或防止訓練集洩漏時，仍須回到標準化 PCA 或明確的訓練折內投影流程。',
        '相較 t-SNE，UMAP 在概念上更能兼顧全域拓樸結構並支援對新樣本執行 transform，後續若於具備套件環境重跑可列為延伸比較項目。',
      ],
    },
  },
  {
    slug: 'w03-r-tree-foundations',
    weekCode: 'W03',
    dateLabel: '10/05',
    title: '決策樹演算法概念與 R 語言基礎入門',
    subtitle: '資料結構檢視、Gini 不純度與樹模型切分直覺',
    instructorId: 'lu-hung-yi',
    instructorName: '盧宏益',
    status: 'C',
    statusLabel: '概念基礎週（整合於 W04 實作）',
    isSupplementary: false,
    summary: '建立 R 語言向量／資料框操作與分類樹分裂準則基礎，為 W04 rpart 實作與 1-SE 後剪枝提供理論與語法前置。',
    tags: ['R 語言', '決策樹理論', 'Gini 不純度'],
    metrics: [
      { label: '單元定位', value: '前置理論', detail: '語法與分類樹分裂準則建立' },
      { label: '實作銜接', value: 'W04 接續', detail: '完整實跑與圖表彙整於 W04 決策樹單元', tone: 'accent' },
    ],
    figures: [],
    resources: [
      { label: 'W04 決策樹 R 語言完整實作與腳本', url: '/coursework/w04-decision-tree/', badge: '銜接單元' },
    ],
    sections: {
      background: '本課程上半學期統計分類實作主要採用 R 語言生態系，W03 先建立資料框索引、遺漏值清理與 CART 分裂準則概念。',
      method: [
        '理解以 Gini Index 或資訊增益遞迴尋找最佳切分閾值之貪婪搜尋過程。',
        '認識深度過深導致葉節點過多（過度擬合）與偏差—變異數權衡之關係。',
      ],
      implementation: [
        '本週屬課堂講義與 R 基礎操作示範單元，未要求單獨繳交研究報告。',
        '實際 R 套件環境（rpart、rpart.plot、randomForest、cluster）與企鵝分類實驗於 W04、W05 完整執行驗證。',
      ],
      results: [
        '完成 R 語法準備並於後續兩週成功執行 Stratified 70/30 切分、CP 表解讀與 1-SE 剪枝。',
      ],
      reflection: [
        '單一決策樹容易對訓練樣本雜訊敏感，掌握複雜度懲罰參數（cp）是理解後續隨機森林降低變異數的必要前提。',
      ],
    },
  },
  {
    slug: 'w04-decision-tree',
    weekCode: 'W04',
    dateLabel: '10/12',
    title: '決策樹 R 上機實作：企鵝分類與 1-SE 剪枝',
    subtitle: 'Full Tree（12 葉）vs. 預剪枝與 1-SE 後剪枝（4 葉）',
    instructorId: 'lu-hung-yi',
    instructorName: '盧宏益',
    status: 'C',
    statusLabel: '教材明確，補齊獨立補充實跑',
    isSupplementary: true,
    supplementaryNote: SUPPLEMENTARY_LABEL,
    summary: '依據課程標準參數對企鵝資料集（N=343）執行 Stratified 70/30 切分，比較完全成長樹（12 葉）與 1-SE 後剪枝樹（4 葉，cp=0.015038）在測試準確率與泛化簡潔度的差異。',
    tags: ['CART', 'rpart', '1-SE 剪枝', '交叉驗證', 'R'],
    metrics: [
      { label: '資料分層切分', value: '239 / 104', detail: 'N=343 完整列，seed=42 70/30 分層', tone: 'accent' },
      { label: 'Full Tree（12 葉）', value: '97.12%', detail: '訓練 100.00% → 出現輕微過擬合跡象' },
      { label: '1-SE Pruned（4 葉）', value: '97.12%', detail: '訓練 96.23%，以 3 次分裂維持同等測試表現', tone: 'success' },
      { label: '1-SE 選定 CP', value: '0.015038', detail: 'xerror_min 0.0752 + 1SE 門檻 0.0985' },
    ],
    chart: {
      title: 'W04 決策樹模型葉節點數與訓練／測試準確率對照（獨立補充實跑 · Observed）',
      subtitle: '1-SE 後剪枝將樹結構由 12 葉精簡至 4 葉（3 次分裂），消除訓練過擬合同時維持 97.12% 測試準確率',
      unitLabel: 'Accuracy (%)',
      data: [
        { label: 'Full Tree 訓練 (12葉)', value: 100.0, displayValue: '100.00%' },
        { label: 'Full Tree 測試 (12葉)', value: 97.12, displayValue: '97.12%' },
        { label: 'Pre-pruned 測試 (4葉)', value: 97.12, displayValue: '97.12%' },
        { label: '1-SE Pruned 測試 (4葉)', value: 97.12, displayValue: '97.12%', highlight: true },
      ],
    },
    figures: [
      {
        src: '/artifacts/supplementary/w04_decision_tree_cp.png',
        alt: 'rpart 決策樹交叉驗證相對誤差與 1-SE 門檻線圖',
        caption: 'CP 複雜度參數曲線：最小 xerror 為 0.0752（9 splits），依 1-SE 門檻 0.0985 選取最簡潔之 cp=0.015038（3 splits / 4 葉，xerror=0.0977）。',
      },
      {
        src: '/artifacts/supplementary/w04_decision_tree_pruned.png',
        alt: '1-SE 後剪枝後之企鵝分類決策樹結構圖',
        caption: '1-SE 剪枝決策樹（4 葉）：僅需 flipper_length_mm 與 bill_length_mm 兩關鍵規則即達 97.12% 測試準確率。',
      },
    ],
    reproducibilityCmd: 'Rscript scripts/supplementary/sup_w04_decision_tree.R --data <DATA_DIR>/pe_size.csv --rlibs <R_LIBS_DIR> --outdir public/artifacts/supplementary',
    resources: [
      { label: 'sup_w04_decision_tree.R（1-SE 剪枝補充實跑腳本）', url: 'https://github.com/UTUO/UTUO.github.io/blob/main/scripts/supplementary/sup_w04_decision_tree.R', badge: '補充實跑程式', external: true },
      { label: 'w04_metrics.json（實跑輸出數據）', url: '/artifacts/supplementary/w04_metrics.json', badge: '實證 JSON' },
    ],
    sections: {
      background: '決策樹規則直覺易讀，但未受限制的樹會持續分裂直到訓練集純度 100%，在真實新樣本上反而產生不穩定的邊界。本實驗驗證 Breiman 1-SE（one-standard-error）剪枝原則的實務效果。',
      method: [
        '使用 set.seed(42) 對 343 筆完整企鵝資料（Adelie 152 / Chinstrap 68 / Gentoo 123）進行物種分層 70/30 切分（Train 239 / Test 104）。',
        '同時建置無限制 Full Tree（cp=0）、預剪枝樹（maxdepth=3, minsplit=15）及依 10-fold 交叉驗證 xerror_min + xstd 閾值選取之 1-SE 後剪枝樹。',
      ],
      implementation: [
        '因本機未留存原課堂 R 上機輸出，撰寫獨立補充腳本 sup_w04_decision_tree.R 並實際執行，輸出 w04_metrics.json 與高解析樹狀圖。',
        '測試集中三物種數量分別為 Adelie 46、Chinstrap 21、Gentoo 37；剪枝後樹模型僅保留 3 次切分（4 葉節點）。',
      ],
      results: [
        'Full Tree（12 葉）訓練準確率達 100.00%，但測試準確率為 97.12%（Adelie 與 Chinstrap 交界出現 3 筆誤判）；1-SE 剪枝樹僅用 4 葉（訓練 96.23%）即達成相同 97.12% 測試準確率且對 Gentoo 保持 37/37 全對。',
      ],
      reflection: [
        '在臨床與實務規則建置中，「以更少分裂規則達到統計上不可區分的同等準確率」比追求訓練集 100% 更具推廣與溝通價值；然而單一樹對切分軸仍為正交階梯邊界，促成下週隨機森林集成的延伸。',
      ],
    },
  },
  {
    slug: 'w05-rf-clustering',
    weekCode: 'W05',
    dateLabel: '10/12',
    title: '隨機森林與集群分析：企鵝預測與 K-means / Ward.D2',
    subtitle: 'OOB 誤差評估、特徵重要性與 Z-標準化對分群純度之關鍵影響',
    instructorId: 'lu-hung-yi',
    instructorName: '盧宏益',
    status: 'C',
    statusLabel: '教材明確，補齊獨立補充實跑',
    isSupplementary: true,
    supplementaryNote: SUPPLEMENTARY_LABEL,
    summary: '以 Random Forest（ntree=500, mtry=2）將企鵝測試準確率推升至 98.08%，並以 K-means 與 Ward.D2 實證「未標準化雖有較高 Silhouette 假象（0.5747），真實物種純度卻由 96.79% 崩跌至 68.51%」。',
    tags: ['Random Forest', 'OOB Error', 'K-means', 'Ward.D2', 'Silhouette'],
    metrics: [
      { label: 'RF 測試集準確率', value: '98.08%', detail: '102 / 104 正確（OOB 準確率 97.07%）', tone: 'success' },
      { label: 'Z-標準化 Ward.D2 純度', value: '96.79%', detail: 'Silhouette 0.4540（K-means 91.55%）', tone: 'accent' },
      { label: '未標準化 K-means 純度', value: '68.51%', detail: 'Silhouette 虛高至 0.5747 卻嚴重錯分', tone: 'warning' },
      { label: '最重要特徵 (Gini)', value: '60.13', detail: 'bill_length_mm > flipper_length_mm (48.15)' },
    ],
    chart: {
      title: 'W05 Z-標準化 vs. 原始尺度分群純度對比（獨立補充實跑 · Observed）',
      subtitle: '未標準化因 body_mass_g 數值達數千克而扭曲歐氏距離，使純度大幅下滑 25+ 百分點',
      unitLabel: 'Species Purity (%)',
      data: [
        { label: 'Z-標準化 · Ward.D2', value: 96.79, displayValue: '96.79%', highlight: true },
        { label: 'Z-標準化 · K-means', value: 91.55, displayValue: '91.55%', highlight: true },
        { label: '未標準化 · Ward.D2', value: 71.14, displayValue: '71.14%' },
        { label: '未標準化 · K-means', value: 68.51, displayValue: '68.51%' },
      ],
    },
    figures: [
      {
        src: '/artifacts/supplementary/w05_rf_importance.png',
        alt: 'Random Forest 特徵重要性長條圖（Accuracy 與 Gini 下降量）',
        caption: 'Random Forest (ntree=500, mtry=2)：MeanDecreaseGini 顯示嘴峰長度 (60.13) 與鰭長 (48.15) 為辨識三物種核心特徵。',
      },
      {
        src: '/artifacts/supplementary/w05_clustering_comparison.png',
        alt: 'Z-標準化與原始尺度之 K-means 與 Ward.D2 輪廓係數與純度比較圖',
        caption: '分群標準化對比：未標準化時 Silhouette 較高 (0.5747 vs 0.4470) 僅反映體重一維度分箱，物種對應純度則從 91.55%–96.79% 暴跌至 68.51%–71.14%。',
      },
    ],
    reproducibilityCmd: 'Rscript scripts/supplementary/sup_w05_rf_clustering.R --data <DATA_DIR>/pe_size.csv --rlibs <R_LIBS_DIR> --outdir public/artifacts/supplementary',
    resources: [
      { label: 'sup_w05_rf_clustering.R（RF 與分群補充實跑腳本）', url: 'https://github.com/UTUO/UTUO.github.io/blob/main/scripts/supplementary/sup_w05_rf_clustering.R', badge: '補充實跑程式', external: true },
      { label: 'w05_metrics.json（實跑輸出數據）', url: '/artifacts/supplementary/w05_metrics.json', badge: '實證 JSON' },
      { label: '跨課程 D1：Apriori 關聯規則方法對照（Status D）', url: '/coursework/cross-course-association-population/', badge: '跨課程對照' },
    ],
    sections: {
      background: '結合監督式隨機森林與非監督式集群分析，探討 Bagging 隨機特徵子集如何降低單棵樹的變異數，以及距離式演算法在缺乏先驗標籤時的尺度陷阱。',
      method: [
        '沿用 W04 相同 239/104 分層切分訓練 randomForest(ntree=500, mtry=2)，以袋外樣本（OOB）誤差與測試混淆矩陣評估效能。',
        '於全部 343 筆無標籤測量值上以 k=3 執行 K-means 與階層式 Ward.D2，對照 Z-score 標準化與原始尺度之 Silhouette 係數及事後物種純度（Purity）。',
      ],
      implementation: [
        '撰寫並實際執行 sup_w05_rf_clustering.R，同時輸出 MeanDecreaseAccuracy 與 MeanDecreaseGini 排序與 K-means vs Ward.D2 交叉列聯表。',
        '第一週課表同時列出「集群分析」與「關聯規則」；本機未留存獨立的 ML 課程關聯規則作業檔，已誠實標記未歸檔且不予偽造，另提供隔離之跨課程 Status D Apriori 作品作為方法對照（不計入本課程週次作業）。',
      ],
      results: [
        'Random Forest OOB 誤差僅 2.93%，測試集 104 筆僅誤判 2 筆（準確率 98.08%，高於單一剪枝樹 97.12%）。',
        'Z-標準化 Ward.D2 與外部真實物種高度吻合（Purity 96.79%、Silhouette 0.4540）；反之未標準化時歐氏距離幾乎全由體重（3,000–6,000g）主導，Silhouette 雖升至 0.5747，純度卻跌至 68.51%。',
      ],
      reflection: [
        '這是極具警醒價值的實驗：Silhouette 是內部幾何指標而非分類準確率，若未標準化就直接最大化 Silhouette，反而會選到完全偏離生物學結構的分群方案。',
      ],
    },
  },
  {
    slug: 'w06-lda-qda-svm',
    weekCode: 'W06',
    dateLabel: '10/19–11/02',
    title: 'LDA、QDA 與 SVM 醫療與金融分類（乳癌期中報告 & 瑞士紙幣）',
    subtitle: 'WDBC 5-PCA 98.26% 乳癌診斷與 1% 低盛行率偽鈔先驗成本分析',
    instructorId: 'course-module',
    instructorName: '課程統計分類模組（W06）',
    status: 'A',
    statusLabel: 'HW01 已繳交實證＋Case2 獨立補充實跑',
    isSupplementary: true,
    supplementaryNote: SUPPLEMENTARY_LABEL + '（僅針對 Case2 第 07–10 節留白部分）',
    summary: '彙整已繳交之 WDBC 乳癌期中專案（4 模型均達 98.26%，剖析 1 名與 2 名漏診 FN 之臨床代價）與昆蟲 LOOCV（LDA 90% / QDA 95%），並補齊瑞士紙幣 Case2 測試評估與 1% 先驗成本校正（預期成本由 164.83 降至 0.00）。',
    tags: ['LDA', 'QDA', 'SVM', 'Sensitivity', '臨床漏診代價', '先驗機率'],
    metrics: [
      { label: 'WDBC 乳癌四模型準確率', value: '98.26%', detail: '454/115 切分 · 5 PCA 解釋 84.54% 變異', tone: 'accent' },
      { label: 'QDA & Linear SVM 敏感度', value: '97.67%', detail: '僅 1 例 FN 漏診（LDA / RBF-SVM 為 95.35%）', tone: 'success' },
      { label: '瑞士紙幣 50% 先驗表現', value: '98.33%', detail: 'LDA/QDA/SVM 測試集 Sensitivity 100%, Spec 96.67%' },
      { label: '1% 盛行率 QDA 校正成本', value: '0.00 / 1k', detail: 'Spec 升至 100%（TP=30, TN=30, FP=0, FN=0）', tone: 'success' },
    ],
    chart: {
      title: 'W06 WDBC 乳癌期中實作 Sensitivity（惡性檢出率）比較（原課堂實證 · Observed）',
      subtitle: '四模型總準確率同為 98.26%，但 QDA 與 Linear SVM 將惡性漏診（FN）壓低至 1 例，顯著降低臨床風險',
      unitLabel: 'Sensitivity (%)',
      data: [
        { label: 'LDA (5-PCA)', value: 95.35, displayValue: '95.35%' },
        { label: 'RBF-SVM (5-PCA)', value: 95.35, displayValue: '95.35%' },
        { label: 'QDA (5-PCA)', value: 97.67, displayValue: '97.67%', highlight: true },
        { label: 'Linear SVM (5-PCA)', value: 97.67, displayValue: '97.67%', highlight: true },
      ],
    },
    figures: [
      {
        src: '/artifacts/coursework/hw01_pca_explained_variance.png',
        alt: 'WDBC 乳癌特徵訓練折內 PCA 解釋變異圖',
        caption: 'HW01 已繳交實證：僅於 454 筆訓練集擬合標準化與 PCA，前 5 個主成分累計解釋 84.54% 變異。',
      },
      {
        src: '/artifacts/coursework/hw01_confusion_matrices.png',
        alt: 'LDA、QDA、Linear SVM 與 RBF-SVM 於乳癌測試集之混淆矩陣',
        caption: 'HW01 已繳交實證：測試集 115 筆中四模型均錯 2 筆（98.26%），但 QDA 與 Linear SVM 僅 1 筆漏診（FN），LDA 與 RBF-SVM 則有 2 筆 FN。',
      },
      {
        src: '/artifacts/coursework/hw01_metric_comparison.png',
        alt: 'HW01 乳癌四模型 Accuracy、Sensitivity、Specificity 綜合對比圖',
        caption: 'HW01 已繳交實證：從醫學檢驗角度呈現 Accuracy 與 Sensitivity 的指標分歧。',
      },
      {
        src: '/artifacts/supplementary/w06_swiss_models_cm.png',
        alt: '瑞士紙幣 Case2 LDA、QDA 與 Best SVM 混淆矩陣對照',
        caption: 'Case2 獨立補充實跑（n=60 測試集）：50/50 先驗下三模型皆為 98.33%（FP=1, FN=0）；Best SVM 採 RBF (cost=1, gamma=0.01, CV 99.29%)。',
      },
      {
        src: '/artifacts/supplementary/w06_swiss_prior_cost.png',
        alt: '瑞士紙幣 50% 與 1% 先驗機率對每千張預期誤判成本的影響圖',
        caption: 'Case2 獨立補充實跑：套用 1% 真實偽鈔盛行率（c(0.99, 0.01)）後，QDA 消除唯一偽陽性，預期成本由 164.83 降至 0.00。',
      },
    ],
    reproducibilityCmd: 'Rscript scripts/supplementary/sup_w06_swiss_case2.R --data <DATA_DIR>/swiss3.csv --outdir public/artifacts/supplementary',
    resources: [
      { label: 'sup_w06_swiss_case2.R（Case2 瑞士紙幣補充實跑腳本）', url: 'https://github.com/UTUO/UTUO.github.io/blob/main/scripts/supplementary/sup_w06_swiss_case2.R', badge: '補充實跑程式', external: true },
      { label: 'w06_metrics.json（Case2 實跑輸出數據）', url: '/artifacts/supplementary/w06_metrics.json', badge: '實證 JSON' },
    ],
    resourceNote: '原課堂已繳交之 HW01 乳癌報告與 Case1 原檔含個人學號頁首，依第 20 頁公開資料倫理僅於第 4 節公開去識別實證圖表與完整指標；原始繳交檔可於現場檢視。',
    sections: {
      background: '結合醫學篩檢與偽鈔鑑識兩大非對稱代價分類場景：當兩組別變異數結構不同時（QDA vs. LDA），且真實盛行率遠低於訓練抽樣比例（1% vs. 50%）時，模型選擇與先驗校正將決定實際決策風險。',
      method: [
        'HW01（WDBC 569 筆）：嚴格於 454 筆訓練集擬合標準化與 PCA（保留 5 軸 84.54%），比較 LDA、QDA、Linear SVM 與 RBF SVM。',
        'Case1（昆蟲小樣本）採 LOOCV 比較 LDA（90%）與 QDA（95%）；Case2（瑞士紙幣 200 筆，140/60 切分）補齊 5-fold CV SVM 調參與 1% 先驗機率成本分析。',
      ],
      implementation: [
        '完整保留已繳交之 HW01 乳癌專案圖表與數據，並針對原課堂 Case2.R 第 07–10 節留白部分撰寫 sup_w06_swiss_case2.R 實際補齊執行。',
        '注意講義歸屬事實：第一週總課表將 W06（10/19 SVM）列於蔡嘉仁老師名下，但實際留存之 W06 講義與 HW01 原檔並未單獨署名授課教師，本站保留「課程統計分類模組（W06）」標註以忠實反映檔案現況。',
      ],
      results: [
        'WDBC 測試集 115 筆中四模型 Accuracy 同為 98.26%，但 QDA 與 Linear SVM 之 Sensitivity 為 97.67%（漏診 1 例），優於 LDA 與 RBF-SVM 之 95.35%（漏診 2 例）。',
        '瑞士紙幣 1% 先驗校正後，QDA 將唯一 1 張誤判真鈔（FP）消除，於 1% 盛行率下每千張預期誤判成本自 164.83 降至 0.00。',
      ],
      reflection: [
        '醫學診斷必須優先鎖定偽陰性（FN）成本，而低盛行率場域（如偽鈔檢驗或罕見疾病篩檢）必須依據真實先驗調整貝氏決策閾值，否則平衡資料集訓練出的模型會在真實部署中製造大量假警報。',
      ],
    },
  },
  {
    slug: 'w09-git-github',
    weekCode: 'W09',
    dateLabel: '11/09–11/13',
    title: 'Git 與 GitHub 版本控制入門',
    subtitle: 'Branch / Pull Request 工作流與公開 Repo 規範建立',
    instructorId: 'kung-yi-hung',
    instructorName: '龔一鴻',
    status: 'A',
    statusLabel: '完整保留且已驗證（已繳交作業）',
    isSupplementary: false,
    summary: '完成本地初始化、分支開發、PR 合併紀錄與遠端 GitHub 同步，建立公開 Repo UTUO/git-tutorial（5 commits）與本地 3 次 PR 練習，奠定後續專題與本網站之版本隔離規範。',
    tags: ['Git', 'GitHub', 'Branch / PR', '版本控制'],
    metrics: [
      { label: '公開練習 Repo', value: '5 commits', detail: 'UTUO/git-tutorial 已公開驗證', tone: 'accent' },
      { label: '本地 PR 流程演練', value: '3 PRs', detail: 'vscode-practice 完整分支合併紀錄' },
      { label: '講義完整度', value: '114 頁', detail: '涵蓋本地快照、衝突處理與協作禮儀' },
    ],
    figures: [],
    githubRepo: {
      label: 'UTUO/git-tutorial',
      url: 'https://github.com/UTUO/git-tutorial',
    },
    resources: [
      { label: 'UTUO/git-tutorial（W09 原課堂公開練習儲存庫）', url: 'https://github.com/UTUO/git-tutorial', badge: '原課堂 Repo', external: true },
    ],
    sections: {
      background: '缺乏版本控制的資料分析常陷入「final_v2_really_final.R」的混亂，且容易意外將本機絕對路徑或含個資資料覆蓋或上傳至公開網路。',
      method: [
        '掌握工作目錄、暫存區（Staging）與本地儲存庫（Repository）三段狀態切換。',
        '以獨立功能分支進行實驗修改，透過 Pull Request 檢視差異（diff）後再併入主幹 main。',
      ],
      implementation: [
        '已於 TronClass 繳交作業截圖與操作筆記文件，並在 GitHub 建立公開教學儲存庫 UTUO/git-tutorial（5 commits）。',
        '延續此工作流至本作品集建置：建立嚴格 .gitignore 排除規則，將 docs/、prep/ 與原始個人筆記隔離於公開提交之外。',
      ],
      results: [
        '成功區分獨立子儲存庫與外層治理目錄，確認 git rev-parse --show-toplevel、分支保護與無硬編碼路徑的團隊協作流程。',
      ],
      reflection: [
        '對研究型開發而言，Git 的核心價值不只是備份，更是「凍結基準（如測試前鎖定模型雜湊）」與「可審計的差異紀錄」。',
      ],
    },
  },
  {
    slug: 'w10-ensemble-baseball',
    weekCode: 'W10',
    dateLabel: '11/16',
    title: '集成學習應用：棒球球員薪資預測',
    subtitle: '嚴格排除 Salary 目標洩漏後的 CART / Random Forest / XGBoost 對決',
    instructorId: 'kung-yi-hung',
    instructorName: '龔一鴻',
    status: 'A',
    statusLabel: '完整保留且已驗證（已公開 Repo）',
    isSupplementary: false,
    summary: '針對 Hitters 棒球資料集（n=263，19 特徵）預測對數薪資 log_Salary，主動修正原範例可能殘留 Salary 欄位之洩漏風險後，驗證 Random Forest Test MSE 0.1865 優於 XGBoost (0.2130)、CART (0.2184) 與 GLM (0.3958)。',
    tags: ['Random Forest', 'XGBoost', 'CART', '防目標洩漏', '回歸分析'],
    metrics: [
      { label: 'Random Forest Test MSE', value: '0.1865', detail: 'Test RMSE 0.4318（四模型最佳）', tone: 'success' },
      { label: 'XGBoost Test MSE', value: '0.2130', detail: 'Test RMSE 0.4615（單切分小樣本次佳）', tone: 'accent' },
      { label: 'CART Test MSE', value: '0.2184', detail: 'Test RMSE 0.4673（單棵迴歸樹）' },
      { label: 'GLM 線性基準 MSE', value: '0.3958', detail: 'Test RMSE 0.6291（僅非線性模型半數表現）' },
    ],
    chart: {
      title: 'W10 棒球對數薪資預測 Test MSE 對照（Observed · 越低越好）',
      subtitle: 'n=263（訓練 210 / 測試 53 · 19 特徵 · 已嚴格移除 Salary 洩漏特徵）',
      unitLabel: 'Test MSE（越低越好）',
      lowerIsBetter: true,
      data: [
        { label: 'Random Forest', value: 0.1865, displayValue: '0.1865', highlight: true },
        { label: 'XGBoost', value: 0.213, displayValue: '0.2130' },
        { label: 'CART 單樹', value: 0.2184, displayValue: '0.2184' },
        { label: 'GLM 線性模型', value: 0.3958, displayValue: '0.3958' },
      ],
    },
    figures: [
      {
        src: '/artifacts/coursework/w10_mse_rmse_bar.png',
        alt: 'GLM、CART、Random Forest 與 XGBoost 測試集 MSE 與 RMSE 比較長條圖',
        caption: '測試集（n=53）比較：非線性樹模型將 MSE 由 GLM 的 0.3958 大幅壓低至 0.1865–0.2184。',
      },
      {
        src: '/artifacts/coursework/w10_pred_vs_obs.png',
        alt: '四模型於測試集之預測對數薪資對實際對數薪資散佈圖',
        caption: '預測值 vs. 實際 log_Salary：Random Forest 貼近對角線且極端高薪區殘差收斂較穩健。',
      },
      {
        src: '/artifacts/coursework/w10_cart_tree.png',
        alt: '棒球球員薪資預測 CART 決策樹視覺化圖',
        caption: 'CART 樹狀規則顯示職業生涯累積打數與全壘打為高薪分層首要節點。',
      },
    ],
    githubRepo: {
      label: 'UTUO/Baseball_Ensemble_Learning',
      url: 'https://github.com/UTUO/Baseball_Ensemble_Learning',
    },
    resources: [
      { label: 'UTUO/Baseball_Ensemble_Learning（W10 棒球集成實作儲存庫）', url: 'https://github.com/UTUO/Baseball_Ensemble_Learning', badge: '原課堂 Repo', external: true },
      { label: 'UTUO/Ensemble_Learning（W10 集成教材練習儲存庫）', url: 'https://github.com/UTUO/Ensemble_Learning', badge: '原課堂 Repo', external: true },
    ],
    sections: {
      background: '職棒球員薪資呈現高度右偏分布且與生涯年資、打擊產出呈現強烈非線性交互作用；本實作同時要防範將目標變數原始欄位留在特徵矩陣的嚴重資料洩漏問題。',
      method: [
        '將目標轉為 log_Salary 並明確剔除原 Salary 欄位，保留 263 筆完整球員之 19 項賽季與生涯特徵（訓練 210 / 測試 53）。',
        '同切分下比較傳統線性 GLM、單棵 CART、Bagging 概念的 Random Forest 與 Boosting 概念的 XGBoost。',
      ],
      implementation: [
        '公開發佈於 UTUO/Baseball_Ensemble_Learning 與 UTUO/Ensemble_Learning，搭配課程錄音核實超參數與 R_libs 環境紀錄。',
        '將原始輸出之三張高品質對照圖表清洗整合至本站公開資產目錄。',
      ],
      results: [
        'Random Forest 以 Test MSE 0.1865（RMSE 0.4318）擊敗 XGBoost（MSE 0.2130）與 CART（MSE 0.2184），線性 GLM 僅得 MSE 0.3958。',
      ],
      reflection: [
        '在 n=263 這類中小型表格資料中，Bagging（Random Forest）透過平抑單樹變異數常比需要精細正則化與較大樣本支撐的 Boosting（XGBoost）更抗過擬合，這也是為何不應盲信特定演算法名稱。',
      ],
    },
  },
  {
    slug: 'w11-neural-networks-gap',
    weekCode: 'W11',
    dateLabel: '11/23',
    title: '類神經網路（Neural Networks）',
    subtitle: '理論銜接週紀錄（Status E 誠實盤點）',
    instructorId: 'tsai-chia-jen',
    instructorName: '蔡嘉仁',
    status: 'E',
    statusLabel: 'Status E · 無獨立作業檔（誠實揭露）',
    isSupplementary: false,
    summary: '依據 W12 課程投影片 p.2 時程記載，11/23 由蔡嘉仁老師講授類神經網路；本機與雲端皆未留存投影片或獨立作業檔，本站如實標記 Status E 並說明其對後續深度學習單元之承接脈絡。',
    tags: ['多層感知器', '反向傳播', '狀態誠實揭露'],
    metrics: [
      { label: '課表記載狀態', value: 'Status E', detail: '僅課程大綱與跨週索引，無獨立作業檔', tone: 'warning' },
      { label: '概念銜接去向', value: 'W12 / W14 / APL', detail: '前饋網路與梯度下降延伸至 RNN、CNN 與 N1 MLP' },
    ],
    figures: [],
    resources: [
      { label: 'Anime Popularity Lab（N0/N1 64→32 GELU MLP 實作）', url: '/projects/anime-popularity-lab/', badge: '延伸實證' },
      { label: 'W12 RNN 血糖預測', url: '/coursework/w12-rnn-cgm/', badge: '後續實作' },
      { label: 'W14 CNN 卷積網路', url: '/coursework/w14-cnn-filters/', badge: '後續實作' },
    ],
    resourceNote: '本週無留存獨立講義或必交作業檔（Status E），依誠信原則不偽造補交檔案。',
    sections: {
      background: 'W12 投影片第二頁清楚列出全學期進度：第 11 週（11/23）為蔡嘉仁老師講授「類神經網路」，作為由傳統機器學習跨入深度學習之關鍵過渡。',
      method: [
        '確立感知器、非線性激活函數（ReLU / GELU / Tanh）、損失函數與反向傳播梯度更新的基本理論框架。',
      ],
      implementation: [
        '經全面盤點本機與唯讀雲端來源，本週無對應投影片或學生獨立作業檔案。依研究誠信準則，本頁面不編造任何模擬實驗或虛假分數，維持 Status E 標記。',
      ],
      results: [
        '本週所建立之前饋神經網路與優化直覺，直接於 W12（循環網路）、W14（卷積網路）與獨立研究 Anime Popularity Lab 的 N0/N1（64→32 GELU MLP）獲得完整實作驗證。',
      ],
      reflection: [
        '誠實揭露盤點缺口與明確區分「未留存作業」及「補充實作」是本作品集稽核規範的核心要求，能確保評閱者對所有其餘數值的完全信任。',
      ],
    },
  },
  {
    slug: 'w12-rnn-cgm',
    weekCode: 'W12',
    dateLabel: '11/30',
    title: '遞迴神經網路：RNN / LSTM / GRU 連續血糖預測',
    subtitle: '模擬生理訊號之多模型對照、回看視窗實驗與多變量優勢',
    instructorId: 'wu-chou-chun',
    instructorName: '吳周駿',
    status: 'A',
    statusLabel: '完整保留且已驗證（課堂滿分實跑）',
    isSupplementary: false,
    summary: '於 T4 GPU 實跑 48 格完整實驗，比較單變量與多變量（含胰島素／飲食等協變量）CGM 30 分鐘預測：GRU 11.40 mg/dL 略勝 LSTM (12.11) 與 SimpleRNN (12.02)，多變量 LSTM 進一步降至 9.96 mg/dL；並驗證 1 小時回看視窗優於 3 小時。',
    tags: ['RNN', 'LSTM', 'GRU', '連續血糖 CGM', '臨床時間序列'],
    metrics: [
      { label: '多變量 LSTM (30m)', value: '9.96 mg/dL', detail: '結合協變量後誤差較單變量 12.11 顯著下降', tone: 'success' },
      { label: '單變量 GRU (30m)', value: '11.40 mg/dL', detail: '勝過 SimpleRNN (12.02)、LSTM (12.11) 與 Naive (13.98)', tone: 'accent' },
      { label: '最佳回看視窗', value: '1 小時', detail: 'RMSE 11.24 < 2h 12.11 < 3h 13.75 mg/dL' },
      { label: '實驗與評分狀態', value: '100 分', detail: '48 格 Notebook T4 GPU 實跑 · 採合成模擬生理資料' },
    ],
    chart: {
      title: 'W12 30 分鐘血糖預測模型 Test RMSE 比較（Observed · 越低越好）',
      subtitle: '導入生理相關協變量之多變量 LSTM 表現最佳；單變量中精簡閘門的 GRU 表現優於 LSTM',
      unitLabel: 'RMSE (mg/dL，越低越好)',
      lowerIsBetter: true,
      data: [
        { label: '多變量 LSTM', value: 9.96, displayValue: '9.96', highlight: true },
        { label: '單變量 GRU', value: 11.4, displayValue: '11.40', highlight: true },
        { label: 'SimpleRNN', value: 12.02, displayValue: '12.02' },
        { label: '單變量 LSTM', value: 12.11, displayValue: '12.11' },
        { label: 'Naive 基準', value: 13.98, displayValue: '13.98' },
      ],
    },
    figures: [
      {
        src: '/artifacts/coursework/w12_cgm_overview.png',
        alt: '模擬連續血糖監測（CGM）與相關生理協變量時間序列總覽',
        caption: '脫敏合成 CGM 序列視覺化（非真實病患個資）：展現進食後血糖峰谷變化與時間序列自相關特徵。',
      },
      {
        src: '/artifacts/coursework/w12_rnn_loss.png',
        alt: 'SimpleRNN、LSTM 與 GRU 訓練與驗證損失收斂曲線',
        caption: '訓練與驗證損失曲線：檢查過擬合點並比較不同循環單元收斂穩定度。',
      },
      {
        src: '/artifacts/coursework/w12_lstm_pred.png',
        alt: 'LSTM 30 分鐘預測曲線與實際模擬血糖值重疊對照圖',
        caption: '預測軌跡與真實曲線對照：掌握血糖上升趨勢，亦揭示劇烈拐點處的時間延遲現象。',
      },
    ],
    resourceNote: '原課堂 48 格 Colab Notebook 與滿分繳交 PDF 含個人學號頁首，依第 20 頁公開資料倫理不直接公開原檔；下方第 4 節完整呈現去識別模擬 CGM 與訓練／預測圖表，原始 Notebook 可於課堂現場檢視。',
    sections: {
      background: '連續血糖監測（CGM）高頻生理序列若能提前 30–60 分鐘預警低血糖事件，具有高度臨床價值；同時醫學資料嚴格要求隱私保護，課程中採用模擬生理訊號進行模型比較。',
      method: [
        '設定持續值（Naive）為基準線（RMSE 13.98 mg/dL），比較 SimpleRNN、LSTM 與 GRU 在 30 分鐘與 60 分鐘視距的預測誤差。',
        '控制變數比較回看視窗長度（1h vs. 2h vs. 3h），並測試加入飲食與胰島素相關協變量之多變量 LSTM。',
      ],
      implementation: [
        '原 Notebook 共 48 格於 Colab T4 GPU 實跑通過並獲 100 分；為確保網站公開合規，僅擷取不含任何個人身分頁首之模擬 CGM 與損失／預測曲線圖。',
      ],
      results: [
        '30 分鐘單變量預測以 GRU（11.40 mg/dL）表現最佳；加入多變量訊號後 RMSE 進一步降至 9.96 mg/dL。',
        '過長的回看視窗（3 小時 13.75 mg/dL）反而引入雜訊，短近視窗（1 小時 11.24 mg/dL）最能反映近期代謝趨勢。',
      ],
      reflection: [
        '多變量外部訊號（進食與用藥機制）比單純堆疊更深層的單變量循環網路帶來更實質的誤差下降；此外，60 分鐘預測延遲提醒我們在臨床警報系統必須搭配閾值與趨勢雙重判定。',
      ],
    },
  },
  {
    slug: 'w13-campus-holiday',
    weekCode: 'W13',
    dateLabel: '12/07',
    title: '校慶補假停課',
    subtitle: '行政停課節點（Status F）',
    instructorId: 'tsai-chia-jen',
    instructorName: '五位共授（停課）',
    status: 'F',
    statusLabel: 'Status F · 校慶補假停課',
    isSupplementary: false,
    summary: '依據 W12 投影片第二頁時程表，12/07 為輔仁大學校慶補假停課；特保留於學期週次索引中，確保 W12（11/30）銜接 W14（12/14）與 W15（12/21）之時間軸精確對齊。',
    tags: ['學期時間軸', '校慶補假'],
    metrics: [
      { label: '週次狀態', value: '停課一次', detail: '依據課表記載保留索引避免誤認遺漏', tone: 'default' },
    ],
    figures: [],
    resourceNote: '校慶補假停課週，無作業或程式檔案。',
    sections: {
      background: '部分本機資料夾曾將 12/14 的 CNN 資料標記為「Week13」，透過核對 W12 課程表與錄音日期確認 12/07 為校慶補假、12/14 實為第 14 週。',
      method: ['建立明確的日曆週次對照（W01–W16），消除跨資料夾命名落差造成的混亂。'],
      implementation: ['不設定虛假作業，僅標記為 Status F 行政節點。'],
      results: ['全學期 16 週教學與放假時間線 100% 對齊課堂錄音與投影片日期。'],
      reflection: ['資料治理中，時間軸與主鍵（Week Index）對齊往往是避免後續稽核誤判的第一步。'],
    },
  },
  {
    slug: 'w14-cnn-filters',
    weekCode: 'W14',
    dateLabel: '12/14',
    title: '卷積神經網路 CNN：手寫 3×3 濾鏡與離線合成基準',
    subtitle: '邊緣／銳化核函數實作與四類幾何形狀 Keras 分類驗證',
    instructorId: 'yu-chen-wei',
    instructorName: '游鎮瑋',
    status: 'B',
    statusLabel: '有原課堂截圖，補齊離線獨立實跑',
    isSupplementary: true,
    supplementaryNote: SUPPLEMENTARY_LABEL,
    summary: '原課堂已繳交濾鏡實驗與 MobileNetV2 遷移學習辨識（cheetah 54.3%）截圖；因缺原執行檔且遵循零版權照片／零連網原則，本機撰寫純程序化生成影像與 4 形狀 28×28 CNN 基準腳本實跑，取得 99.50%（199/200）測試準確率。',
    tags: ['CNN', '3×3 卷積核', 'Keras', '特徵圖', '離線合成資料'],
    metrics: [
      { label: '合成 4 形狀 CNN 測試準確率', value: '99.50%', detail: '199 / 200 正確（Test Loss 0.0108, 12 epochs）', tone: 'success' },
      { label: '可訓練參數量', value: '55,140', detail: '兩層 Conv2D + MaxPool + Dense 輕量架構', tone: 'accent' },
      { label: '雙層疊加高活化率', value: '7.01%', detail: 'ReLU(Vert) → Horiz 僅保留幾何交點特徵' },
      { label: '原課堂遷移學習截圖', value: '54.3%', detail: '已繳交 CNN.pdf 含 MobileNetV2 實測紀錄' },
    ],
    chart: {
      title: 'W14 離線合成 4 形狀 CNN 各資料集準確率與濾鏡性質（獨立補充實跑 · Observed）',
      subtitle: 'TensorFlow 2.22.0 離線執行（circle / square / cross / triangle，無外部圖片下載）',
      unitLabel: 'Accuracy (%)',
      data: [
        { label: 'Train (N=600)', value: 100.0, displayValue: '100.00%' },
        { label: 'Validation (N=160)', value: 100.0, displayValue: '100.00%' },
        { label: 'Test (N=200)', value: 99.5, displayValue: '99.50%', highlight: true },
      ],
    },
    figures: [
      {
        src: '/artifacts/supplementary/w14_cnn_filters.png',
        alt: '手寫 3×3 垂直邊緣、水平邊緣、模糊與銳利卷積核響應比較圖',
        caption: 'Part A 獨立實跑：Sobel X/Y 權重和為 0.0 精確突顯正交邊緣；兩層疊加 ReLU(Vert)→Horiz 僅在 7.01% 交角處產生高度活化。',
      },
      {
        src: '/artifacts/supplementary/w14_cnn_benchmark.png',
        alt: 'Keras 離線 4 形狀 CNN 訓練曲線與測試集混淆矩陣',
        caption: 'Part B 獨立實跑（55,140 參數，12 epochs）：四類幾何形狀僅 square 誤判 1 例為 circle，Test Accuracy 達 99.50%（Loss 0.0108）。',
      },
    ],
    reproducibilityCmd: 'python scripts/supplementary/sup_w14_cnn_filters.py --outdir public/artifacts/supplementary',
    resources: [
      { label: 'sup_w14_cnn_filters.py（手寫濾鏡與離線合成 CNN 腳本）', url: 'https://github.com/UTUO/UTUO.github.io/blob/main/scripts/supplementary/sup_w14_cnn_filters.py', badge: '補充實跑程式', external: true },
      { label: 'w14_metrics.json（實跑輸出數據）', url: '/artifacts/supplementary/w14_metrics.json', badge: '實證 JSON' },
    ],
    resourceNote: '原課堂已繳交 CNN.pdf 含學號與外部測試照片，依第 20 頁公開資料倫理與版權原則不公開原檔，改以上方純離線合成資料腳本呈現可重現實驗。',
    sections: {
      background: '理解卷積神經網路不應只停留在呼叫預訓練模型，而需先看懂單一 3×3 核函數如何做區域加權運算，以及多層疊加為何能從邊緣組合成角點與形狀特徵。',
      method: [
        'Part A：對離線程序生成之幾何測試圖套用垂直邊緣、水平邊緣（權重和 0）、Box Blur 與銳化（權重和 1）濾鏡，並觀察兩層疊加 ReLU 後之稀疏活化比例。',
        'Part B：於 TensorFlow 2.22.0 下建置兩層 Conv2D（55,140 參數）分類四種程序化合成 28×28 幾何圖形（Train 600 / Val 160 / Test 200），全程禁止連網下載與使用外部版權照片。',
      ],
      implementation: [
        '原課堂已繳交 CNN.pdf 並留有 MobileNetV2 預訓練分類截圖（含 top-1 54.3% 辨識結果）；本次補跑 sup_w14_cnn_filters.py 將手寫濾鏡與小型 CNN 數據完全透明重現。',
      ],
      results: [
        '雙層疊加卷積輸出平均活化僅佔 7.01%（max 7.47），證明級聯濾鏡能自動抑制平坦區域並濃縮角點／交叉特徵。',
        '輕量離線 CNN 於 12 個 epoch 內收斂至 Validation 100.0%、Test 99.50%（199/200，Test Loss 0.0108）。',
      ],
      reflection: [
        '原課堂以真實圖片測試 MobileNetV2 時獲得 54.3% 置信度並觀察到背景干擾造成的誤判；這與本網站後續在 Anime Popularity Lab 嚴格把關海報影像授權與領域偏差（STOPPED_DEFERRED）形成直接呼應。',
      ],
    },
  },
  {
    slug: 'w15-timeseries-vs-rnn',
    weekCode: 'W15',
    dateLabel: '12/21',
    title: '傳統時間序列 vs. 遞迴神經網路（SARIMA vs. LSTM）',
    subtitle: 'Mauna Loa CO₂ 60 期多步預測公平對決：SARIMA (0.945) 完勝 LSTM (1.517)',
    instructorId: 'wu-chou-chun',
    instructorName: '吳周駿',
    status: 'A',
    statusLabel: '完整保留且已驗證（63 格零錯誤實跑）',
    isSupplementary: false,
    summary: '以嚴格時間切分對 Mauna Loa CO₂ 濃度資料進行 STL 分解與 60 期多步滾動預測，證實傳統 SARIMA RMSE 0.945（MASE 0.678）顯著優於 LSTM 1.517（MASE 1.094）及 Drift/Seasonal Naive/Naive 三基準；深度剖析 p > n 情境下的模型選擇紀律。',
    tags: ['SARIMA', 'LSTM', 'STL 分解', 'Mauna Loa CO₂', 'MASE', '公平基準'],
    metrics: [
      { label: 'SARIMA 60 期 RMSE', value: '0.945', detail: 'MASE 0.678 · 全場 6 模型最佳（1-step 0.307）', tone: 'success' },
      { label: 'LSTM 60 期 RMSE', value: '1.517', detail: 'MASE 1.094 > 1（多步累積誤差高於季節基準）', tone: 'warning' },
      { label: 'Drift 基準 RMSE', value: '3.208', detail: '線性趨勢基準（無季節循環項）' },
      { label: 'Seasonal Naive / Naive', value: '5.727 / 6.188', detail: '未建模長期遞增趨勢造成系統性低估' },
    ],
    chart: {
      title: 'W15 Mauna Loa CO₂ 60 期多步預測 Test RMSE 公平對決（Observed · 越低越好）',
      subtitle: '固定時間起訖與滾動預測協議下，具明確趨勢與季節結構之單變量資料由統計 SARIMA 完勝深度學習 LSTM',
      unitLabel: '60-Step RMSE (ppm，越低越好)',
      lowerIsBetter: true,
      data: [
        { label: 'SARIMA', value: 0.945, displayValue: '0.945 (MASE 0.678)', highlight: true },
        { label: 'LSTM (60-step)', value: 1.517, displayValue: '1.517 (MASE 1.094)' },
        { label: 'Drift', value: 3.208, displayValue: '3.208' },
        { label: 'Seasonal Naive', value: 5.727, displayValue: '5.727' },
        { label: 'Naive', value: 6.188, displayValue: '6.188' },
      ],
    },
    figures: [
      {
        src: '/artifacts/coursework/w15_fig1_co2.png',
        alt: 'Mauna Loa CO₂ 月度濃度長期序列與訓練／測試切分圖',
        caption: 'Figure 1（已驗證輸出）：清楚呈現長期單調上升趨勢與年度季節振盪，切分後最後 60 個月作為盲測區間。',
      },
      {
        src: '/artifacts/coursework/w15_fig2_stl.png',
        alt: 'CO₂ 序列 STL 趨勢、季節性與殘差分解圖',
        caption: 'Figure 2（已驗證輸出）：STL 分解顯示穩定週期性與低幅度平穩殘差，高度契合 SARIMA 假設。',
      },
      {
        src: '/artifacts/coursework/w15_fig3_sarima.png',
        alt: 'SARIMA 於 60 期測試集之預測曲線與信賴區間',
        caption: 'Figure 3（已驗證輸出）：SARIMA 精準貼合 60 期實際觀測波動，RMSE 僅 0.945 ppm。',
      },
      {
        src: '/artifacts/coursework/w15_fig4_compare.png',
        alt: 'SARIMA、LSTM 與統計基準於 60 期預測誤差比較圖',
        caption: 'Figure 4（已驗證輸出）：多步滾動預測中 LSTM 出現幅度衰減與趨勢漂移（RMSE 1.517），一步預測則縮窄至 SARIMA 0.307 vs. LSTM 0.345。',
      },
    ],
    resourceNote: '原課堂 63 格 Notebook 與繳交 PDF 含個人學號頁首，依第 20 頁公開資料倫理不直接公開原檔；下方第 4 節完整匯出四張脫敏實證圖表（Figure 1–4）與 6 模型 RMSE／MASE 指標，原檔可於現場檢視。',
    sections: {
      background: '在學界與業界常存在「深度學習必定優於傳統統計」的迷思。W15 刻意選擇規律性極高的 Mauna Loa 大氣二氧化碳序列，檢驗在有限樣本長度與多步長程預測下的真實效能高低。',
      method: [
        '進行 STL 季節趨勢分解，並以嚴格的時間順序劃分最後 60 期為測試集（禁隨機抽樣）。',
        '同時比較 Naive、Seasonal Naive、Drift 三項簡易統計基準，以及參數化 SARIMA 與深度學習 LSTM（統一計算 1-step 與 60-step RMSE 與 MASE）。',
      ],
      implementation: [
        '已繳交完整 63 格 Notebook 與 PDF（0 錯誤），匯出四張乾淨高解析圖表至公開資產目錄並移除個人學號頁首。',
      ],
      results: [
        '一步預測（1-step）中 SARIMA（0.307）略優於 LSTM（0.345）；拉長至 60 期滾動預測時，SARIMA（0.945, MASE 0.678）優勢大幅拉開，而 LSTM（1.517, MASE 1.094）因滾動遞迴累積誤差而遜於單位季節誤差。',
      ],
      reflection: [
        '對比 W12 與 W15 得到全學期最核心的建模紀律：當特徵與樣本數呈現小樣本（類似 p > n 或單變量結構強規則）時，具清晰先驗結構的統計模型（SARIMA／Ridge）往往比高自由度神經網路更精準、更穩定且可解釋。',
      ],
    },
  },
  {
    slug: 'w16-final-showcase',
    weekCode: 'W16',
    dateLabel: '12/28',
    title: '期末成果口頭報告與 GitHub Pages 電子履歷',
    subtitle: '五位教師學習地圖整合、Anime Popularity Lab 與 7 頁 16:9 簡報系統',
    instructorId: 'tsai-chia-jen',
    instructorName: '五位共授（蔡嘉仁主持）',
    status: 'A',
    statusLabel: '核心交付（2026/12/28 口頭報告）',
    isSupplementary: false,
    summary: '整合五位教師全學期課業盤點（Status A–F）、5 項離線可重現獨立補充實跑、跨課程研究 Anime Popularity Lab（v1+v2）與 7 頁 16:9 簡報模式為純靜態、完全離線可攜、零隱私外洩之公開作品集網站。',
    tags: ['期末口頭報告', 'Astro Static', '16:9 簡報模式', '隱私稽核'],
    metrics: [
      { label: 'GitHub 網站與電子履歷', value: '40%', detail: '首頁 / 關於 / 作品 / 反思 / GitHub / 簡報', tone: 'accent' },
      { label: '五師課業盤點與整理', value: '35%', detail: '含 W02/W04/W05/W06/W14 真實重現指標', tone: 'success' },
      { label: '獨立資料分析專題', value: '15%', detail: 'Anime Popularity Lab 15 節實證研究' },
      { label: '現場口頭與教師問答', value: '10%', detail: '2026/12/28 12:40 3–5 分鐘發表' },
    ],
    figures: [],
    githubRepo: {
      label: 'UTUO/UTUO.github.io',
      url: 'https://github.com/UTUO/UTUO.github.io',
    },
    resources: [
      { label: 'UTUO/UTUO.github.io（正式公開作品集儲存庫）', url: 'https://github.com/UTUO/UTUO.github.io', badge: '公開 Repo', external: true },
      { label: 'deploy.yml（GitHub Actions 自動部署流程）', url: 'https://github.com/UTUO/UTUO.github.io/blob/main/.github/workflows/deploy.yml', badge: 'CI/CD', external: true },
      { label: 'audit_privacy_and_data.mjs（自動化隱私與資料稽核腳本）', url: 'https://github.com/UTUO/UTUO.github.io/blob/main/tests/audit_privacy_and_data.mjs', badge: '品質稽核', external: true },
      { label: '16:9 期末簡報模式', url: '/presentation/', badge: '站內展示' },
    ],
    sections: {
      background: '期末整合要求在 3–5 分鐘現場展示中，兼顧五位不同專長教師的審查視角、個人專業定位與獨立分析深度，同時確保公開版控的絕對安全。',
      method: [
        '採用 Canonical Data Layer 單一資料來源設計：網站頁面與 7 頁簡報共同讀取 src/data/*.ts，杜絕數據不同步。',
        '建置自動化隱私與資料完整性測試，掃描建置產物零學號、零 Email、零本機絕對路徑、零未授權圖片。',
      ],
      implementation: [
        '支援 GitHub Pages（https://utuo.github.io/）與斷網離線雙模式，全站內部連結嚴格採用站內根相對路徑。',
      ],
      results: [
        '達成 5 位主要授課教師單元全覆蓋、所有公開指標均有實際程式或 JSON/CSV 輸出檔背書之最終交付基準。',
      ],
      reflection: [
        '將整個學期當成一項完整的資料工程與產品交付專案管理，讓我真正體會「從實驗室 Notebook 走到公開可驗證作品」中間所需的嚴謹與誠實。',
      ],
    },
  },
  {
    slug: 'cross-course-association-population',
    weekCode: '跨課程 D1',
    dateLabel: '跨課程',
    title: '關聯規則分析與台灣六都人口變化',
    subtitle: '《巨量資料／資訊探勘》個人作業（嚴格分區標註）',
    instructorId: 'cross-course',
    instructorName: '跨課程（《巨量資料／資訊探勘》）',
    status: 'D',
    statusLabel: 'Status D · 跨課程關聯作品（不混充 ML 週次）',
    isSupplementary: false,
    isCrossCourse: true,
    crossCourseName: '《巨量資料／資訊探勘》',
    summary: '運用 Apriori 關聯規則分析課程技能與職缺需求組合（SQL → Python 支持度 35.00%、信賴度 77.78%、提升度 1.56），並檢視台灣六都人口結構消長（桃園市 +0.70%）。依規範單獨列為 Status D 區，絕不混充 ML W12 作業。',
    tags: ['Apriori 關聯規則', 'Support / Confidence / Lift', '六都人口分析', '跨課程'],
    metrics: [
      { label: 'SQL → Python 支持度', value: '35.00%', detail: '高頻共現職缺技能組合', tone: 'accent' },
      { label: '信賴度 (Confidence)', value: '77.78%', detail: '具備 SQL 需求職缺中同時要求 Python 比例', tone: 'success' },
      { label: '提升度 (Lift)', value: '1.56', detail: '顯著正相關（> 1.0）' },
      { label: '六都人口最高增幅', value: '桃園 +0.70%', detail: '都會區淨遷入結構觀察' },
    ],
    figures: [],
    resourceNote: '原報告屬於《巨量資料／資訊探勘》課程本機專案，依課程邊界與隱私規範僅呈現脫敏統計摘要。',
    sections: {
      background: '部分課程資料夾因同週繳交而並存於雲端，若未加區分容易將鄰近課程作業誤標為《115-1 機器學習》W12 產出。',
      method: [
        '採 Apriori 演算法設定最小支持度與信賴度門檻，篩選具統計顯著意義之技能共現規則並以 Lift 排序。',
      ],
      implementation: [
        '已於原課程繳交完整報告；在本網站嚴格歸類於 Status D 跨課程延伸專區，作為職涯技能需求背景佐證。',
      ],
      results: [
        '驗證 SQL 與 Python 為資料職缺核心組合（支持度 35.00%、信賴度 77.78%、提升度 1.56），呼應本作品集同時涵蓋資料前處理與模型開發的能力結構。',
      ],
      reflection: [
        '在多課程並行修課時，嚴格維護課程主鍵與產出歸屬，與在模型訓練時防止跨群洩漏遵循同一套資料誠信原則。',
      ],
    },
  },
  {
    slug: 'cross-course-penguin-knn',
    weekCode: '跨課程 D2',
    dateLabel: '跨課程',
    title: '企鵝物種 KNN 距離分類練習',
    subtitle: '《巨量資料探勘》基礎實作（提供標準化企鵝 CSV 共同基準）',
    instructorId: 'cross-course',
    instructorName: '跨課程（《巨量資料探勘》）',
    status: 'D',
    statusLabel: 'Status D · 跨課程關聯作品（提供 W02/W04/W05 標準資料集）',
    isSupplementary: false,
    isCrossCourse: true,
    crossCourseName: '《巨量資料探勘》',
    summary: '以 Palmer Penguins 測量特徵實作 K-Nearest Neighbors 分類與標準化距離敏感度實驗；其經清洗之唯讀企鵝資料表（344 列／343 完整數值列）亦作為 ML W02、W04 與 W05 補充實跑之標準輸入。',
    tags: ['KNN', '歐氏距離', '標準化', 'Palmer Penguins', '跨課程'],
    metrics: [
      { label: '資料集完整樣本', value: '343 列', detail: '原始 344 列剔除 1 筆缺值列（3 物種）', tone: 'accent' },
      { label: 'ML 課程串聯週次', value: 'W02 · W04 · W05', detail: '同一唯讀基準表橫向貫穿 PCA、樹與分群' },
    ],
    figures: [],
    resources: [
      { label: 'W02 企鵝 PCA 降維對照', url: '/coursework/w02-dim-reduction/', badge: 'ML 串聯' },
      { label: 'W04 企鵝決策樹對照', url: '/coursework/w04-decision-tree/', badge: 'ML 串聯' },
      { label: 'W05 企鵝隨機森林與分群對照', url: '/coursework/w05-rf-clustering/', badge: 'ML 串聯' },
    ],
    sections: {
      background: 'KNN 高度仰賴特徵間歐氏距離度量，與 W02 PCA 及 W05 K-means 對特徵尺度的敏感性屬於同一數理核心。',
      method: [
        '透過交叉驗證選取最佳鄰居數 K，並比較未標準化與 Z-score 標準化特徵矩陣下的分類表現。',
      ],
      implementation: [
        '保留原《巨量資料探勘》專案目錄唯讀不改動，僅將標準輸入集用於 ML W02/W04/W05 的可重現對照實驗。',
      ],
      results: [
        '建立同一資料集跨多種演算法（KNN vs. CART vs. Random Forest vs. K-means/Ward.D2）的連貫比較基礎。',
      ],
      reflection: [
        '同一份乾淨基準資料在不同演算法家族間的系統對照，比每次更換玩具資料集更能深刻體會線性投影、距離度量與樹切分邊界的本質差異。',
      ],
    },
  },
];

export const mainSemesterItems = courseworkItems.filter((item) => !item.isCrossCourse);
export const crossCourseItems = courseworkItems.filter((item) => item.isCrossCourse);
