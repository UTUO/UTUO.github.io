#!/usr/bin/env Rscript
# Supplementary W05: Random Forest & Clustering (K-means vs Ward.D2)
#
# Reproduces the R Random Forest & Clustering workflow on Palmer Penguins (pe_size.csv):
#   - set.seed(42), 70/30 stratified split (consistent with W04)
#   - randomForest(ntree = 500, mtry = 2, importance = TRUE)
#   - K-means (k = 3, nstart = 25) vs Hierarchical Ward.D2 (cutree k = 3)
#   - Z-standardized vs raw unstandardized silhouette comparison & cross-tabulation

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

cluster_purity <- function(clusters, truth) {
  tab <- table(clusters, truth)
  sum(apply(tab, 1, max)) / sum(tab)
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
  library(randomForest)
  library(cluster)
})

features <- c("bill_length_mm", "bill_depth_mm", "flipper_length_mm", "body_mass_g")
raw <- read.csv(opts$data, stringsAsFactors = FALSE)
keep <- complete.cases(raw[, c("species", features)])
df <- raw[keep, c("species", features)]
df$species <- factor(df$species)
rownames(df) <- NULL

set.seed(42)
train_idx <- sort(unlist(lapply(split(seq_len(nrow(df)), df$species), function(ii) {
  sample(ii, size = floor(0.7 * length(ii)))
}), use.names = FALSE))
train <- df[train_idx, ]
test  <- df[-train_idx, ]

# Part A: Random Forest (ntree = 500, mtry = 2)
set.seed(42)
rf_fit <- randomForest(
  species ~ bill_length_mm + bill_depth_mm + flipper_length_mm + body_mass_g,
  data = train,
  ntree = 500,
  mtry = 2,
  importance = TRUE
)

oob_err_final <- rf_fit$err.rate[nrow(rf_fit$err.rate), "OOB"]
oob_acc_final <- 1 - oob_err_final
rf_pred_test  <- predict(rf_fit, newdata = test)
rf_cm_test    <- table(Predicted = rf_pred_test, Actual = test$species)
rf_test_acc   <- sum(diag(rf_cm_test)) / sum(rf_cm_test)

imp_mat <- importance(rf_fit)
imp_df <- data.frame(
  feature = rownames(imp_mat),
  mean_decrease_accuracy = round(imp_mat[, "MeanDecreaseAccuracy"], 4),
  mean_decrease_gini = round(imp_mat[, "MeanDecreaseGini"], 4),
  stringsAsFactors = FALSE
)
imp_df <- imp_df[order(-imp_df$mean_decrease_gini), ]

# Part B: Clustering (Z-standardized vs Raw)
X_raw <- as.matrix(df[, features])
X_std <- scale(X_raw)

d_std <- dist(X_std, method = "euclidean")
d_raw <- dist(X_raw, method = "euclidean")

set.seed(42)
km_std <- kmeans(X_std, centers = 3, nstart = 25)
set.seed(42)
km_raw <- kmeans(X_raw, centers = 3, nstart = 25)

hc_std <- hclust(d_std, method = "ward.D2")
cl_hc_std <- cutree(hc_std, k = 3)

hc_raw <- hclust(d_raw, method = "ward.D2")
cl_hc_raw <- cutree(hc_raw, k = 3)

sil_km_std <- mean(silhouette(km_std$cluster, d_std)[, "sil_width"])
sil_hc_std <- mean(silhouette(cl_hc_std, d_std)[, "sil_width"])
sil_km_raw <- mean(silhouette(km_raw$cluster, d_raw)[, "sil_width"])
sil_hc_raw <- mean(silhouette(cl_hc_raw, d_raw)[, "sil_width"])

crosstab_std <- table(KMeans = km_std$cluster, WardD2 = cl_hc_std)
crosstab_km_species <- table(KMeans = km_std$cluster, Species = df$species)
crosstab_hc_species <- table(WardD2 = cl_hc_std, Species = df$species)

# Plot 1: RF OOB Error + Variable Importance
png(file.path(opts$outdir, "w05_rf_importance.png"), width = 1600, height = 640, res = 150)
par(mfrow = c(1, 2), cex.main = 1.05)

par(mar = c(4.5, 4.5, 3.8, 1.8))
plot(seq_len(500), rf_fit$err.rate[, "OOB"] * 100, type = "l", lwd = 2, col = "#0066cc",
     xlab = "Number of Trees (ntree)", ylab = "OOB Error Rate (%)",
     main = sprintf("RF OOB Error (ntree=500, mtry=2)\nOOB Acc = %.1f%% | Test Acc = %.1f%%",
                    oob_acc_final * 100, rf_test_acc * 100))
grid(col = "#e5e5ea")

par(mar = c(4.5, 10.5, 3.8, 2.2))
ord <- order(imp_mat[, "MeanDecreaseGini"])
barplot(imp_mat[ord, "MeanDecreaseGini"], horiz = TRUE, las = 1,
        col = "#1b7f4b", xlab = "Mean Decrease Gini",
        main = "Feature Importance (Gini)")
dev.off()

# Plot 2: Clustering Comparison (Z-standardized PCA projection + Silhouette Bar)
pca_vis <- prcomp(X_std)$x[, 1:2]
cols_cl <- c("#0066cc", "#1b7f4b", "#c94a1a")

png(file.path(opts$outdir, "w05_clustering_comparison.png"), width = 1480, height = 520, res = 150)
par(mfrow = c(1, 3), mar = c(4.5, 4.2, 3.2, 1.2))

plot(pca_vis[, 1], pca_vis[, 2], col = cols_cl[km_std$cluster], pch = 19, cex = 0.85,
     xlab = "PC1", ylab = "PC2",
     main = sprintf("K-means (k=3, Z-std)\nSilhouette = %.3f | Purity = %.1f%%",
                    sil_km_std, cluster_purity(km_std$cluster, df$species) * 100))
grid(col = "#e5e5ea")

plot(pca_vis[, 1], pca_vis[, 2], col = cols_cl[cl_hc_std], pch = 17, cex = 0.85,
     xlab = "PC1", ylab = "PC2",
     main = sprintf("Ward.D2 (k=3, Z-std)\nSilhouette = %.3f | Purity = %.1f%%",
                    sil_hc_std, cluster_purity(cl_hc_std, df$species) * 100))
grid(col = "#e5e5ea")

sil_vals <- c(sil_km_std, sil_hc_std, sil_km_raw, sil_hc_raw)
bp <- barplot(sil_vals,
              names.arg = c("K-means\n(Z-std)", "Ward.D2\n(Z-std)", "K-means\n(Raw)", "Ward.D2\n(Raw)"),
              col = c("#0066cc", "#1b7f4b", "#8e8e93", "#aeaeb2"),
              ylim = c(0, max(sil_vals) * 1.22),
              ylab = "Average Silhouette Width",
              main = "Z-Standardized vs Raw Feature Scale")
text(bp, sil_vals + 0.025, labels = sprintf("%.3f", sil_vals), cex = 0.88)
dev.off()

out_obj <- list(
  experiment = "w05_rf_clustering",
  seed = 42L,
  n_total_complete = nrow(df),
  n_train = nrow(train),
  n_test = nrow(test),
  random_forest = list(
    ntree = 500L,
    mtry = 2L,
    oob_error_rate = round(oob_err_final, 4),
    oob_accuracy = round(oob_acc_final, 4),
    test_accuracy = round(rf_test_acc, 4),
    test_confusion_matrix = unclass(rf_cm_test),
    importance = imp_df
  ),
  clustering = list(
    k = 3L,
    z_standardized = list(
      kmeans_silhouette = round(sil_km_std, 4),
      ward_d2_silhouette = round(sil_hc_std, 4),
      kmeans_purity_vs_species = round(cluster_purity(km_std$cluster, df$species), 4),
      ward_d2_purity_vs_species = round(cluster_purity(cl_hc_std, df$species), 4),
      crosstab_kmeans_vs_ward_d2 = unclass(crosstab_std),
      crosstab_kmeans_vs_species = unclass(crosstab_km_species),
      crosstab_ward_d2_vs_species = unclass(crosstab_hc_species)
    ),
    raw_unstandardized = list(
      kmeans_silhouette = round(sil_km_raw, 4),
      ward_d2_silhouette = round(sil_hc_raw, 4),
      kmeans_purity_vs_species = round(cluster_purity(km_raw$cluster, df$species), 4),
      ward_d2_purity_vs_species = round(cluster_purity(cl_hc_raw, df$species), 4)
    )
  )
)

out_json <- file.path(opts$outdir, "w05_metrics.json")
writeLines(to_json(out_obj), out_json)
cat(sprintf("Wrote %s\n", out_json))
