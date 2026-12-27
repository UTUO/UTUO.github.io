#!/usr/bin/env Rscript
# Supplementary W04: Decision Tree (CART) Classification & Cost-Complexity Pruning
#
# Reproduces the R Decision Tree tutorial workflow on Palmer Penguins (pe_size.csv):
#   - Complete-case filtering across 4 numeric features + species
#   - set.seed(42), 70/30 stratified split per species
#   - Full rpart tree (cp = 0, minsplit = 2, minbucket = 1)
#   - Pre-pruned rpart tree (maxdepth = 3, minsplit = 15, minbucket = 5, cp = 0.01)
#   - 1-SE cost-complexity pruned tree from full CP table
#   - Confusion matrices, test accuracy, CP curve PNG, and pruned tree PNG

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
    rows <- lapply(seq_len(nrow(x)), function(r) {
      row_list <- as.list(x[r, , drop = FALSE])
      to_json(row_list, indent + 1)
    })
    return(paste0("[\n", paste0(pad_in, unlist(rows), collapse = ",\n"), "\n", pad, "]"))
  }
  if (is.matrix(x)) {
    rows <- lapply(seq_len(nrow(x)), function(r) {
      to_json(as.list(unname(x[r, ])), indent + 1)
    })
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
  stop("Missing valid --data path to pe_size.csv")
}
if (nzchar(opts$rlibs)) {
  .libPaths(c(opts$rlibs, .libPaths()))
}
dir.create(opts$outdir, recursive = TRUE, showWarnings = FALSE)

suppressPackageStartupMessages({
  library(rpart)
  library(rpart.plot)
})

features <- c("bill_length_mm", "bill_depth_mm", "flipper_length_mm", "body_mass_g")
raw <- read.csv(opts$data, stringsAsFactors = FALSE)
keep <- complete.cases(raw[, c("species", features)])
df <- raw[keep, c("species", features)]
df$species <- factor(df$species)
rownames(df) <- NULL

# Stratified 70/30 split with set.seed(42)
set.seed(42)
train_idx <- unlist(lapply(split(seq_len(nrow(df)), df$species), function(ii) {
  sample(ii, size = floor(0.7 * length(ii)))
}), use.names = FALSE)
train_idx <- sort(train_idx)
train <- df[train_idx, ]
test  <- df[-train_idx, ]

# 1. Full grown tree
set.seed(42)
fit_full <- rpart(
  species ~ bill_length_mm + bill_depth_mm + flipper_length_mm + body_mass_g,
  data = train,
  method = "class",
  control = rpart.control(cp = 0, minsplit = 2, minbucket = 1, xval = 10)
)

# 2. Pre-pruned tree
set.seed(42)
fit_pre <- rpart(
  species ~ bill_length_mm + bill_depth_mm + flipper_length_mm + body_mass_g,
  data = train,
  method = "class",
  control = rpart.control(maxdepth = 3, minsplit = 15, minbucket = 5, cp = 0.01, xval = 10)
)

# 3. 1-SE cost-complexity pruned tree
cpt <- fit_full$cptable
min_idx <- which.min(cpt[, "xerror"])
xerr_min <- cpt[min_idx, "xerror"]
xstd_min <- cpt[min_idx, "xstd"]
threshold_1se <- xerr_min + xstd_min
cand_idx <- which(cpt[, "xerror"] <= threshold_1se)
pick_idx <- cand_idx[1]
cp_1se <- cpt[pick_idx, "CP"]
fit_pruned <- prune(fit_full, cp = cp_1se)

eval_tree <- function(model, tr, te) {
  p_tr <- predict(model, newdata = tr, type = "class")
  p_te <- predict(model, newdata = te, type = "class")
  cm_te <- table(Predicted = p_te, Actual = te$species)
  acc_tr <- mean(p_tr == tr$species)
  acc_te <- sum(diag(cm_te)) / sum(cm_te)
  n_leaves <- sum(model$frame$var == "<leaf>")
  n_splits <- sum(model$frame$var != "<leaf>")
  list(
    train_accuracy = round(acc_tr, 4),
    test_accuracy = round(acc_te, 4),
    n_leaves = as.integer(n_leaves),
    n_splits = as.integer(n_splits),
    confusion_matrix = unclass(cm_te)
  )
}

res_full   <- eval_tree(fit_full, train, test)
res_pre    <- eval_tree(fit_pre, train, test)
res_pruned <- eval_tree(fit_pruned, train, test)

# Plot 1: 1-SE Pruned Decision Tree
png(file.path(opts$outdir, "w04_decision_tree_pruned.png"), width = 1280, height = 820, res = 150)
rpart.plot(
  fit_pruned,
  type = 4,
  extra = 104,
  under = TRUE,
  fallen.leaves = TRUE,
  box.palette = "BuGn",
  main = sprintf("Penguins 1-SE Pruned Decision Tree (cp = %.4f, Test Acc = %.1f%%)",
                 cp_1se, res_pruned$test_accuracy * 100)
)
dev.off()

# Plot 2: CP Cross-Validation Curve & Model Comparison
png(file.path(opts$outdir, "w04_decision_tree_cp.png"), width = 1600, height = 660, res = 150)
par(mfrow = c(1, 2), mar = c(4.5, 4.5, 3.6, 2.0), cex.main = 1.05)

nsplits <- cpt[, "nsplit"]
xerr    <- cpt[, "xerror"]
xstd    <- cpt[, "xstd"]
ylim_cp <- c(0, max(xerr + xstd) * 1.15)
plot(nsplits, xerr, type = "b", pch = 19, col = "#0066cc", lwd = 2,
     ylim = ylim_cp, xlab = "Number of Splits", ylab = "10-Fold CV Relative Error (xerror)",
     main = "Cost-Complexity Pruning (1-SE Rule)")
arrows(nsplits, pmax(0, xerr - xstd), nsplits, xerr + xstd,
       angle = 90, code = 3, length = 0.05, col = "#6e6e73")
abline(h = threshold_1se, lty = 2, col = "#c94a1a", lwd = 1.6)
points(nsplits[pick_idx], xerr[pick_idx], pch = 1, cex = 2.1, col = "#c94a1a", lwd = 2)
legend("topright",
       legend = c("CV xerror +/- 1 SE", "1-SE threshold", sprintf("Selected (%d splits)", nsplits[pick_idx])),
       col = c("#0066cc", "#c94a1a", "#c94a1a"),
       lty = c(1, 2, NA), pch = c(19, NA, 1), bty = "n", cex = 0.85)

accs <- c(res_full$test_accuracy, res_pre$test_accuracy, res_pruned$test_accuracy) * 100
tr_accs <- c(res_full$train_accuracy, res_pre$train_accuracy, res_pruned$train_accuracy) * 100
mat_acc <- rbind(Train = tr_accs, Test = accs)
bp <- barplot(mat_acc, beside = TRUE,
              names.arg = c(sprintf("Full\n(%d leaves)", res_full$n_leaves),
                            sprintf("Pre-pruned\n(%d leaves)", res_pre$n_leaves),
                            sprintf("1-SE Pruned\n(%d leaves)", res_pruned$n_leaves)),
              col = c("#8e8e93", "#0066cc"), ylim = c(0, 122),
              ylab = "Accuracy (%)", main = "Train vs Test Accuracy by Tree Complexity")
text(bp, mat_acc + 3.5, labels = sprintf("%.1f%%", mat_acc), cex = 0.8)
legend("top", horiz = TRUE, legend = c("Train", "Test"), fill = c("#8e8e93", "#0066cc"), bty = "n", cex = 0.88)
dev.off()

cp_df <- data.frame(
  CP = round(cpt[, "CP"], 6),
  nsplit = as.integer(cpt[, "nsplit"]),
  rel_error = round(cpt[, "rel error"], 4),
  xerror = round(cpt[, "xerror"], 4),
  xstd = round(cpt[, "xstd"], 4)
)

out_obj <- list(
  experiment = "w04_decision_tree",
  seed = 42L,
  n_total_complete = nrow(df),
  n_train = nrow(train),
  n_test = nrow(test),
  train_counts = as.list(unclass(table(train$species))),
  test_counts = as.list(unclass(table(test$species))),
  cp_1se_selected = round(cp_1se, 6),
  xerror_min = round(xerr_min, 4),
  xerror_1se_threshold = round(threshold_1se, 4),
  cp_table = cp_df,
  models = list(
    full = res_full,
    pre_pruned = res_pre,
    pruned_1se = res_pruned
  )
)

out_json <- file.path(opts$outdir, "w04_metrics.json")
writeLines(to_json(out_obj), out_json)
cat(sprintf("Wrote %s\n", out_json))
