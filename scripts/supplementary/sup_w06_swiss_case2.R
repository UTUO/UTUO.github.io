#!/usr/bin/env Rscript
# Supplementary W06: Swiss Banknote Classification (Completing Case2.R Sections 07-10)
#
# Reproduces Case2.R sections 01-06 identically (set.seed(20261013) 70/70 stratified split,
# LDA/QDA with 50/50 prior, set.seed(20261014) 5-fold CV over 16 SVM configs) and completes:
#   07. Held-out test evaluation (confusion matrix, accuracy, sensitivity, specificity, BA)
#   08. Prior probability (50% vs 1% fake) & asymmetric misclassification cost analysis
#   09. Diagnostic PNG visualizations
#   10. Structured JSON export

parse_args <- function(args) {
  res <- list(
    data = Sys.getenv("SUP_DATA_PATH", ""),
    rlibs = Sys.getenv("SUP_R_LIBS", ""),
    outdir = Sys.getenv("SUP_OUTDIR", "public/artifacts/supplementary")
  )
  i <- 1
  while (i <= length(args)) {
    flag <- args[i]
    if (flag == "--data" && i < length(args)) {
      res$data <- args[i + 1]; i <- i + 2
    } else if (flag == "--rlibs" && i < length(args)) {
      res$rlibs <- args[i + 1]; i <- i + 2
    } else if (flag == "--outdir" && i < length(args)) {
      res$outdir <- args[i + 1]; i <- i + 2
    } else {
      i <- i + 1
    }
  }
  res
}

to_json <- function(x, indent = 0) {
  pad <- paste(rep("  ", indent), collapse = "")
  pad_in <- paste(rep("  ", indent + 1), collapse = "")
  if (is.null(x)) return("null")
  if (is.data.frame(x)) {
    rows <- lapply(seq_len(nrow(x)), function(r) to_json(as.list(x[r, , drop = FALSE]), indent + 1))
    return(paste0("[\n", paste0(pad_in, unlist(rows), collapse = ",\n"), "\n", pad, "]"))
  }
  if (is.matrix(x)) {
    rows <- lapply(seq_len(nrow(x)), function(r) to_json(as.list(unname(x[r, ])), indent + 1))
    return(paste0("[\n", paste0(pad_in, unlist(rows), collapse = ",\n"), "\n", pad, "]"))
  }
  if (is.list(x)) {
    nms <- names(x)
    if (is.null(nms) || all(nms == "")) {
      items <- vapply(x, to_json, character(1), indent = indent + 1)
      return(paste0("[\n", paste0(pad_in, items, collapse = ",\n"), "\n", pad, "]"))
    } else {
      items <- vapply(seq_along(x), function(k) {
        key <- gsub('"', '\\"', nms[k], fixed = TRUE)
        val <- to_json(x[[k]], indent + 1)
        paste0('"', key, '": ', val)
      }, character(1))
      return(paste0("{\n", paste0(pad_in, items, collapse = ",\n"), "\n", pad, "}"))
    }
  }
  if (length(x) > 1) {
    items <- vapply(as.list(x), to_json, character(1), indent = indent + 1)
    return(paste0("[", paste(items, collapse = ", "), "]"))
  }
  if (is.logical(x)) return(ifelse(is.na(x), "null", ifelse(x, "true", "false")))
  if (is.numeric(x)) {
    if (is.na(x) || !is.finite(x)) return("null")
    return(format(round(x, 6), trim = TRUE, scientific = FALSE))
  }
  s <- as.character(x)
  s <- gsub('\\\\', '\\\\\\\\', s)
  s <- gsub('"', '\\\\"', s)
  paste0('"', s, '"')
}

opts <- parse_args(commandArgs(trailingOnly = TRUE))
if (!nzchar(opts$data) || !file.exists(opts$data)) {
  stop("Missing valid --data path to swiss3.csv")
}
if (nzchar(opts$rlibs)) {
  .libPaths(c(opts$rlibs, .libPaths()))
}
dir.create(opts$outdir, recursive = TRUE, showWarnings = FALSE)

suppressPackageStartupMessages({
  library(MASS)
  library(e1071)
})

# Sections 02-04: Data loading & stratified split (exact match to Case2.R)
swiss <- read.csv(opts$data, stringsAsFactors = FALSE)
swiss$type <- factor(swiss$type, levels = c("real", "fake"))
features <- c("length", "left", "right", "bottom", "top", "diag")

set.seed(20261013)
idx <- unlist(lapply(split(seq_len(nrow(swiss)), swiss$type), function(ii) sample(ii, 70)),
              use.names = FALSE)
train <- swiss[idx, ]
test  <- swiss[-idx, ]

# Section 05: LDA & QDA (50/50 prior)
fit_l <- MASS::lda(type ~ length + left + right + bottom + top + diag, data = train, prior = c(0.5, 0.5))
fit_q <- MASS::qda(type ~ length + left + right + bottom + top + diag, data = train, prior = c(0.5, 0.5))

# Section 06: 5-fold stratified CV & 16-grid SVM tuning
set.seed(20261014)
fold <- integer(nrow(train))
for (k in levels(train$type)) {
  ii <- which(train$type == k)
  fold[ii] <- sample(rep(1:5, length.out = length(ii)))
}

grid_linear <- data.frame(kernel = "linear", cost = c(0.1, 1, 10, 100), gamma = NA_real_)
grid_radial <- expand.grid(cost = c(0.1, 1, 10, 100), gamma = c(0.01, 0.1, 1))
grid_radial$kernel <- "radial"
grid <- rbind(grid_linear, grid_radial[, c("kernel", "cost", "gamma")])

metrics_fn <- function(actual, predicted) {
  actual    <- factor(actual, levels = c("real", "fake"))
  predicted <- factor(predicted, levels = c("real", "fake"))
  cm <- table(Pred = predicted, True = actual)
  TP <- as.numeric(cm["fake", "fake"])
  TN <- as.numeric(cm["real", "real"])
  FP <- as.numeric(cm["fake", "real"])
  FN <- as.numeric(cm["real", "fake"])
  sens <- TP / (TP + FN)
  spec <- TN / (TN + FP)
  acc  <- (TP + TN) / sum(cm)
  ba   <- (sens + spec) / 2
  list(
    accuracy = round(acc, 4),
    sensitivity = round(sens, 4),
    specificity = round(spec, 4),
    balanced_accuracy = round(ba, 4),
    TP = TP, TN = TN, FP = FP, FN = FN,
    confusion_matrix = unclass(cm)
  )
}

fit_svm <- function(data, params) {
  args <- list(
    formula = type ~ .,
    data = data[, c("type", features)],
    type = "C-classification",
    kernel = as.character(params$kernel),
    cost = params$cost,
    scale = TRUE
  )
  if (params$kernel == "radial") args$gamma <- params$gamma
  do.call(e1071::svm, args)
}

cv_ba <- numeric(nrow(grid))
for (j in seq_len(nrow(grid))) {
  oof <- rep(NA_character_, nrow(train))
  for (v in 1:5) {
    fit <- fit_svm(train[fold != v, ], grid[j, ])
    oof[fold == v] <- as.character(predict(fit, train[fold == v, features]))
  }
  cv_ba[j] <- metrics_fn(train$type, oof)$balanced_accuracy
}

best_idx <- which.max(cv_ba)
best_params <- grid[best_idx, ]
fit_s <- fit_svm(train, best_params)

# Section 07: Held-out test evaluation
pred_l <- predict(fit_l, newdata = test)$class
pred_q <- predict(fit_q, newdata = test)$class
pred_s <- predict(fit_s, newdata = test[, features])

m_l <- metrics_fn(test$type, pred_l)
m_q <- metrics_fn(test$type, pred_q)
m_s <- metrics_fn(test$type, pred_s)

# Section 08: Prior probability (50% vs 1% fake) & asymmetric cost analysis
# Compare LDA and QDA under prior = c(0.50, 0.50) vs prior = c(0.99, 0.01)
pred_l_p1 <- predict(fit_l, newdata = test, prior = c(0.99, 0.01))$class
pred_q_p1 <- predict(fit_q, newdata = test, prior = c(0.99, 0.01))$class

m_l_p1 <- metrics_fn(test$type, pred_l_p1)
m_q_p1 <- metrics_fn(test$type, pred_q_p1)

# Expected cost per 1,000 banknotes at real-world 1% fake prevalence:
# Cost(FN = missed fake) = C_FN, Cost(FP = false alarm) = C_FP
expected_cost_per_1k <- function(m, prev_fake = 0.01, c_fn = 100, c_fp = 5) {
  fn_rate <- 1 - m$sensitivity
  fp_rate <- 1 - m$specificity
  1000 * (prev_fake * fn_rate * c_fn + (1 - prev_fake) * fp_rate * c_fp)
}

cost_table <- list(
  LDA_prior_50 = round(expected_cost_per_1k(m_l), 2),
  LDA_prior_1  = round(expected_cost_per_1k(m_l_p1), 2),
  QDA_prior_50 = round(expected_cost_per_1k(m_q), 2),
  QDA_prior_1  = round(expected_cost_per_1k(m_q_p1), 2),
  SVM_tuned    = round(expected_cost_per_1k(m_s), 2)
)

# Section 09: Diagnostic PNG plots
png(file.path(opts$outdir, "w06_swiss_models_cm.png"), width = 1480, height = 500, res = 150)
par(mfrow = c(1, 3), mar = c(4.2, 4.2, 3.2, 1.2))
draw_cm <- function(m, title_str) {
  mat <- m$confusion_matrix
  # Rows = Pred (real, fake), Cols = True (real, fake)
  image(1:2, 1:2, t(mat[2:1, ]), col = colorRampPalette(c("#f5f5f7", "#0066cc"))(24),
        axes = FALSE, xlab = "Actual", ylab = "Predicted", main = title_str)
  axis(1, at = 1:2, labels = c("real", "fake"))
  axis(2, at = 1:2, labels = c("fake", "real"))
  box()
  vals <- mat[2:1, ]
  for (r in 1:2) {
    for (c in 1:2) {
      v <- vals[r, c]
      text(c, r, labels = v, cex = 1.6, font = 2,
           col = ifelse(v > max(vals) * 0.5, "white", "#1d1d1f"))
    }
  }
}
draw_cm(m_l, sprintf("LDA (Test BA = %.1f%%)", m_l$balanced_accuracy * 100))
draw_cm(m_q, sprintf("QDA (Test BA = %.1f%%)", m_q$balanced_accuracy * 100))
draw_cm(m_s, sprintf("SVM %s C=%g (BA = %.1f%%)", best_params$kernel, best_params$cost, m_s$balanced_accuracy * 100))
dev.off()

png(file.path(opts$outdir, "w06_swiss_prior_cost.png"), width = 1600, height = 660, res = 150)
par(mfrow = c(1, 2), mar = c(5.2, 4.8, 3.8, 2.0), cex.main = 1.05)

sens_vals <- c(m_l$sensitivity, m_l_p1$sensitivity, m_q$sensitivity, m_q_p1$sensitivity) * 100
spec_vals <- c(m_l$specificity, m_l_p1$specificity, m_q$specificity, m_q_p1$specificity) * 100
mat_prior <- rbind(Sensitivity = sens_vals, Specificity = spec_vals)
bp <- barplot(mat_prior, beside = TRUE,
              names.arg = c("LDA\n50% Prior", "LDA\n1% Prior", "QDA\n50% Prior", "QDA\n1% Prior"),
              col = c("#c94a1a", "#0066cc"), ylim = c(0, 124),
              ylab = "Rate (%)", main = "50% vs 1% Fake Prior Comparison")
text(bp, mat_prior + 3.5, labels = sprintf("%.1f", mat_prior), cex = 0.78)
legend("top", horiz = TRUE, legend = c("Sensitivity (fake)", "Specificity (real)"),
       fill = c("#c94a1a", "#0066cc"), bty = "n", cex = 0.88)

costs <- unlist(cost_table)
bp2 <- barplot(costs,
               names.arg = c("LDA\n50%", "LDA\n1%", "QDA\n50%", "QDA\n1%", "Best\nSVM"),
               col = c("#8e8e93", "#c94a1a", "#1b7f4b", "#9a5b00", "#0066cc"),
               ylim = c(0, max(c(costs, 1)) * 1.25),
               ylab = "Expected Cost / 1,000 Notes",
               main = "Cost at 1% Prevalence (FN=100, FP=5)")
text(bp2, costs + max(c(costs, 1)) * 0.04, labels = sprintf("%.1f", costs), cex = 0.85)
dev.off()

# Section 10: Export JSON
cv_summary <- cbind(grid, balanced_accuracy = round(cv_ba, 4))
cv_summary <- cv_summary[order(-cv_summary$balanced_accuracy), ]

out_obj <- list(
  experiment = "w06_swiss_case2",
  n_total = nrow(swiss),
  n_train = nrow(train),
  n_test = nrow(test),
  svm_best_params = list(
    kernel = as.character(best_params$kernel),
    cost = best_params$cost,
    gamma = ifelse(is.na(best_params$gamma), NA_real_, best_params$gamma),
    cv_balanced_accuracy = round(cv_ba[best_idx], 4),
    n_support_vectors = as.integer(fit_s$tot.nSV)
  ),
  test_models = list(
    LDA_prior_50 = m_l,
    QDA_prior_50 = m_q,
    SVM_best     = m_s
  ),
  prior_shift_1pct = list(
    LDA_prior_1 = m_l_p1,
    QDA_prior_1 = m_q_p1
  ),
  expected_cost_per_1k_at_1pct_prev = cost_table,
  cv_grid_top5 = head(cv_summary, 5)
)

out_json <- file.path(opts$outdir, "w06_metrics.json")
writeLines(to_json(out_obj), out_json)
cat(sprintf("Wrote %s\n", out_json))
