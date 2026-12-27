#!/usr/bin/env python3
"""Supplementary W02: Dimensionality Reduction (PCA & t-SNE) offline benchmark.

Reproduces Week 02 concepts across three datasets without network access:
  1. Palmer Penguins (from local pe_size.csv): EDA + Standardized PCA + Scree/Loadings
  2. Wisconsin Diagnostic Breast Cancer (sklearn built-in): PCA vs t-SNE perplexity sweep
  3. Handwritten Digits (sklearn built-in): PCA vs t-SNE quantitative & visual comparison
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.datasets import load_breast_cancer, load_digits
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE, trustworthiness
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler

PALETTE = ["#0066cc", "#1b7f4b", "#c94a1a", "#7a3eb1", "#9a5b00",
           "#0e7490", "#be185d", "#4b5563", "#ca8a04", "#047857"]


def style_axes(ax: plt.Axes) -> None:
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.grid(alpha=0.22, linestyle="--", linewidth=0.6)


def run_penguins_pca(csv_path: Path, outdir: Path) -> dict:
    cols = ["bill_length_mm", "bill_depth_mm", "flipper_length_mm", "body_mass_g"]
    raw = pd.read_csv(csv_path)
    df = raw.dropna(subset=cols + ["species"]).reset_index(drop=True)

    X = df[cols].to_numpy(dtype=float)
    X_scaled = StandardScaler().fit_transform(X)

    pca_std = PCA(n_components=4, random_state=42)
    scores_std = pca_std.fit_transform(X_scaled)
    ratio_std = pca_std.explained_variance_ratio_

    pca_raw = PCA(n_components=4, random_state=42)
    pca_raw.fit(X)
    ratio_raw = pca_raw.explained_variance_ratio_

    loadings = pd.DataFrame(
        pca_std.components_[:2].T,
        index=cols,
        columns=["PC1", "PC2"],
    )

    # Plot: 2-panel figure (Scree + 2D PCA)
    fig, axes = plt.subplots(1, 2, figsize=(11.5, 4.6), dpi=160)

    pcs = [f"PC{i}" for i in range(1, 5)]
    cum_ratio = np.cumsum(ratio_std)
    axes[0].bar(pcs, ratio_std * 100, color="#0066cc", alpha=0.85, label="Individual (%)")
    axes[0].plot(pcs, cum_ratio * 100, color="#c94a1a", marker="o", linewidth=2, label="Cumulative (%)")
    axes[0].axhline(80, color="#6e6e73", linestyle="--", linewidth=1, label="80% threshold")
    axes[0].set_ylim(0, 108)
    axes[0].set_ylabel("Explained Variance (%)")
    axes[0].set_title("Penguins Standardized PCA Scree Plot")
    axes[0].legend(frameon=False, fontsize=8.5)
    style_axes(axes[0])

    species_list = sorted(df["species"].unique())
    for idx, sp in enumerate(species_list):
        mask = df["species"] == sp
        axes[1].scatter(
            scores_std[mask, 0],
            scores_std[mask, 1],
            s=36,
            alpha=0.82,
            color=PALETTE[idx],
            label=f"{sp} (n={int(mask.sum())})",
            edgecolors="white",
            linewidths=0.4,
        )
    axes[1].set_xlabel(f"PC1 ({ratio_std[0]*100:.1f}%)")
    axes[1].set_ylabel(f"PC2 ({ratio_std[1]*100:.1f}%)")
    axes[1].set_title("Penguins 2D PCA Projection (Standardized)")
    axes[1].legend(frameon=False, fontsize=8.5)
    style_axes(axes[1])

    fig.tight_layout()
    fig.savefig(outdir / "w02_penguins_pca.png", bbox_inches="tight")
    plt.close(fig)

    species_counts = {str(k): int(v) for k, v in df["species"].value_counts().sort_index().items()}
    sil_pca = float(silhouette_score(scores_std[:, :2], df["species"]))

    return {
        "n_rows_raw": int(len(raw)),
        "n_rows_complete": int(len(df)),
        "species_counts": species_counts,
        "explained_variance_ratio_std": [round(float(x), 6) for x in ratio_std],
        "pc1_pc2_cumulative_std": round(float(ratio_std[:2].sum()), 6),
        "explained_variance_ratio_raw": [round(float(x), 6) for x in ratio_raw],
        "silhouette_2d_pca": round(sil_pca, 4),
        "loadings_pc1_pc2": {
            col: {
                "PC1": round(float(loadings.loc[col, "PC1"]), 4),
                "PC2": round(float(loadings.loc[col, "PC2"]), 4),
            }
            for col in cols
        },
    }


def run_wdbc_tsne(outdir: Path) -> dict:
    data = load_breast_cancer()
    X_scaled = StandardScaler().fit_transform(data.data)
    y = data.target
    names = data.target_names  # ['malignant', 'benign']

    pca = PCA(n_components=2, random_state=42)
    pca_coords = pca.fit_transform(X_scaled)

    perps = [5, 30, 50]
    tsne_map = {}
    metrics_by_method = {
        "PCA": {
            "trustworthiness": round(float(trustworthiness(X_scaled, pca_coords, n_neighbors=12)), 4),
            "silhouette": round(float(silhouette_score(pca_coords, y)), 4),
            "explained_variance_2d": round(float(pca.explained_variance_ratio_.sum()), 4),
        }
    }

    for p in perps:
        coords = TSNE(
            n_components=2,
            perplexity=p,
            init="pca",
            learning_rate="auto",
            random_state=42,
        ).fit_transform(X_scaled)
        tsne_map[p] = coords
        metrics_by_method[f"tSNE_perp_{p}"] = {
            "trustworthiness": round(float(trustworthiness(X_scaled, coords, n_neighbors=12)), 4),
            "silhouette": round(float(silhouette_score(coords, y)), 4),
        }

    fig, axes = plt.subplots(1, 4, figsize=(15.5, 3.9), dpi=160)
    panels = [("PCA (Linear)", pca_coords)] + [(f"t-SNE (perp={p})", tsne_map[p]) for p in perps]
    colors = ["#c94a1a", "#0066cc"]

    for ax, (title, coords) in zip(axes, panels):
        for cls_idx in [0, 1]:
            mask = y == cls_idx
            ax.scatter(
                coords[mask, 0],
                coords[mask, 1],
                s=16,
                alpha=0.72,
                color=colors[cls_idx],
                label=str(names[cls_idx]),
            )
        ax.set_title(title, fontsize=10.5)
        ax.set_xticks([])
        ax.set_yticks([])
        style_axes(ax)
    axes[0].legend(frameon=False, fontsize=8, loc="upper right")

    fig.suptitle("WDBC (569 x 30): Linear PCA vs Nonlinear t-SNE Perplexity Sweep", fontsize=12)
    fig.tight_layout()
    fig.savefig(outdir / "w02_wdbc_tsne.png", bbox_inches="tight")
    plt.close(fig)

    return {
        "n_samples": int(data.data.shape[0]),
        "n_features": int(data.data.shape[1]),
        "class_counts": {str(names[i]): int((y == i).sum()) for i in [0, 1]},
        "methods": metrics_by_method,
    }


def run_digits_comparison(outdir: Path) -> dict:
    digits = load_digits()
    X = digits.data
    y = digits.target

    pca = PCA(n_components=2, random_state=42)
    pca_coords = pca.fit_transform(X)

    tsne_coords = TSNE(
        n_components=2,
        perplexity=30,
        init="pca",
        learning_rate="auto",
        random_state=42,
    ).fit_transform(X)

    fig, axes = plt.subplots(1, 2, figsize=(11.5, 4.8), dpi=160)
    for ax, title, coords in [
        (axes[0], "PCA (Linear, 64D -> 2D)", pca_coords),
        (axes[1], "t-SNE (Nonlinear, perp=30)", tsne_coords),
    ]:
        for digit in range(10):
            mask = y == digit
            ax.scatter(
                coords[mask, 0],
                coords[mask, 1],
                s=14,
                alpha=0.78,
                color=PALETTE[digit],
                label=str(digit),
            )
        ax.set_title(title)
        ax.set_xticks([])
        ax.set_yticks([])
        style_axes(ax)
    axes[1].legend(title="Digit", bbox_to_anchor=(1.02, 1), loc="upper left", frameon=False, fontsize=8)

    fig.suptitle("Handwritten Digits (1,797 x 64): PCA vs t-SNE", fontsize=12)
    fig.tight_layout()
    fig.savefig(outdir / "w02_digits_pca_tsne.png", bbox_inches="tight")
    plt.close(fig)

    return {
        "n_samples": int(X.shape[0]),
        "n_features": int(X.shape[1]),
        "pca": {
            "explained_variance_2d": round(float(pca.explained_variance_ratio_.sum()), 4),
            "trustworthiness": round(float(trustworthiness(X, pca_coords, n_neighbors=12)), 4),
            "silhouette": round(float(silhouette_score(pca_coords, y)), 4),
        },
        "tsne": {
            "perplexity": 30,
            "trustworthiness": round(float(trustworthiness(X, tsne_coords, n_neighbors=12)), 4),
            "silhouette": round(float(silhouette_score(tsne_coords, y)), 4),
        },
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Run W02 dimensionality reduction supplementary benchmark.")
    parser.add_argument("--penguins-csv", required=True, type=Path, help="Path to pe_size.csv")
    parser.add_argument(
        "--outdir",
        default=Path("public/artifacts/supplementary"),
        type=Path,
        help="Output directory for figures and JSON metrics",
    )
    args = parser.parse_args()
    args.outdir.mkdir(parents=True, exist_ok=True)

    summary = {
        "experiment": "w02_dimred",
        "penguins_pca": run_penguins_pca(args.penguins_csv, args.outdir),
        "wdbc_tsne": run_wdbc_tsne(args.outdir),
        "digits_comparison": run_digits_comparison(args.outdir),
    }

    out_json = args.outdir / "w02_metrics.json"
    out_json.write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {out_json}")


if __name__ == "__main__":
    main()
