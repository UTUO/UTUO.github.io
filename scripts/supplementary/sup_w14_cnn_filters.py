#!/usr/bin/env python3
"""Supplementary W14: Deterministic Offline CNN Filters & Procedural Shape Benchmark.

100% offline, deterministic, and dependency-light:
  - No network downloads (no ImageNet/Fashion-MNIST fetch)
  - No scikit-learn import
  - Part A: 3x3 manual convolution kernels (vertical edge, horizontal edge, blur,
    sharpen) + 2-layer stacked ReLU convolution on a procedural geometric test card
  - Part B: Procedural 28x28 4-class geometric shape dataset (circle, square, cross,
    triangle) trained with a compact Keras Conv2D network
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path

os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import tensorflow as tf


def conv2d_same(img: np.ndarray, kernel: np.ndarray) -> np.ndarray:
    kh, kw = kernel.shape
    ph, pw = kh // 2, kw // 2
    padded = np.pad(img, ((ph, ph), (pw, pw)), mode="edge")
    h, w = img.shape
    out = np.zeros((h, w), dtype=np.float32)
    for dy in range(kh):
        for dx in range(kw):
            out += kernel[dy, dx] * padded[dy:dy + h, dx:dx + w]
    return out


def make_procedural_test_image(size: int = 64) -> np.ndarray:
    img = np.full((size, size), 0.12, dtype=np.float32)
    # Bright square & inner hollow frame
    img[10:28, 10:28] = 0.92
    img[14:24, 14:24] = 0.20
    # Vertical & horizontal bars
    img[10:54, 42:46] = 0.88
    img[42:46, 10:54] = 0.88
    # Circle ring in top-right quadrant
    yy, xx = np.ogrid[:size, :size]
    dist = np.sqrt((yy - 20) ** 2 + (xx - 48) ** 2)
    img[(dist >= 6.0) & (dist <= 9.0)] = 0.95
    # Subtle checkerboard in bottom-left quadrant
    for r in range(34, 54, 4):
        for c in range(10, 30, 4):
            if ((r + c) // 4) % 2 == 0:
                img[r:r + 2, c:c + 2] = 0.78
    return np.clip(img, 0.0, 1.0)


def run_part_a_filters(outdir: Path) -> dict:
    base = make_procedural_test_image(64)

    kernels = {
        "vertical_edge": np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=np.float32),
        "horizontal_edge": np.array([[-1, -2, -1], [0, 0, 0], [1, 2, 1]], dtype=np.float32),
        "box_blur": np.full((3, 3), 1.0 / 9.0, dtype=np.float32),
        "sharpen": np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]], dtype=np.float32),
    }

    outputs = {name: conv2d_same(base, k) for name, k in kernels.items()}
    # Two-layer stacked convolution: ReLU(vert) -> horiz edge
    layer1_relu = np.maximum(0.0, outputs["vertical_edge"])
    two_layer = np.maximum(0.0, conv2d_same(layer1_relu, kernels["horizontal_edge"]))

    fig, axes = plt.subplots(2, 3, figsize=(11.5, 7.2), dpi=160)
    panels = [
        ("Original Procedural Card (64x64)", base, "gray", None),
        ("3x3 Vertical Edge (Sobel X)", np.abs(outputs["vertical_edge"]), "magma", None),
        ("3x3 Horizontal Edge (Sobel Y)", np.abs(outputs["horizontal_edge"]), "magma", None),
        ("3x3 Box Blur (sum = 1.0)", outputs["box_blur"], "gray", (0.0, 1.0)),
        ("3x3 Sharpen (sum = 1.0)", np.clip(outputs["sharpen"], 0.0, 1.0), "gray", (0.0, 1.0)),
        ("2-Layer Conv: ReLU(Vert) -> Horiz", two_layer, "viridis", None),
    ]

    for ax, (title, data, cmap, clim) in zip(axes.flat, panels):
        kwargs = {"cmap": cmap}
        if clim is not None:
            kwargs["vmin"], kwargs["vmax"] = clim
        ax.imshow(data, **kwargs)
        ax.set_title(title, fontsize=10)
        ax.set_xticks([])
        ax.set_yticks([])

    fig.suptitle("Deterministic 3x3 Convolution Filters & 2-Layer Feature Stacking", fontsize=12)
    fig.tight_layout()
    fig.savefig(outdir / "w14_cnn_filters.png", bbox_inches="tight")
    plt.close(fig)

    filter_stats = {}
    for name, arr in outputs.items():
        filter_stats[name] = {
            "kernel_sum": round(float(kernels[name].sum()), 4),
            "output_mean": round(float(arr.mean()), 4),
            "output_std": round(float(arr.std()), 4),
            "output_max": round(float(arr.max()), 4),
        }
    filter_stats["two_layer_stacked"] = {
        "output_mean": round(float(two_layer.mean()), 4),
        "output_std": round(float(two_layer.std()), 4),
        "output_max": round(float(two_layer.max()), 4),
        "active_fraction": round(float((two_layer > 0.1).mean()), 4),
    }
    return filter_stats


def generate_shape_dataset(n_per_class: int, seed: int) -> tuple[np.ndarray, np.ndarray, list[str]]:
    rng = np.random.default_rng(seed)
    classes = ["circle", "square", "cross", "triangle"]
    images = []
    labels = []
    yy, xx = np.mgrid[0:28, 0:28]

    for cls_idx, cls_name in enumerate(classes):
        for _ in range(n_per_class):
            canvas = np.zeros((28, 28), dtype=np.float32)
            cy = rng.uniform(11.0, 17.0)
            cx = rng.uniform(11.0, 17.0)
            scale = rng.uniform(5.5, 8.2)

            if cls_name == "circle":
                dist = np.sqrt((yy - cy) ** 2 + (xx - cx) ** 2)
                mask = (dist >= scale - 1.9) & (dist <= scale + 0.6)
                canvas[mask] = 1.0
            elif cls_name == "square":
                dy = np.abs(yy - cy)
                dx = np.abs(xx - cx)
                outer = (dy <= scale) & (dx <= scale)
                inner = (dy <= scale - 2.2) & (dx <= scale - 2.2)
                canvas[outer & (~inner)] = 1.0
            elif cls_name == "cross":
                arm_v = (np.abs(xx - cx) <= 1.6) & (np.abs(yy - cy) <= scale)
                arm_h = (np.abs(yy - cy) <= 1.6) & (np.abs(xx - cx) <= scale)
                canvas[arm_v | arm_h] = 1.0
            else:  # triangle
                top_y = cy - scale
                bot_y = cy + scale * 0.85
                in_y = (yy >= top_y) & (yy <= bot_y)
                frac = np.clip((yy - top_y) / max(bot_y - top_y, 1e-5), 0.0, 1.0)
                half_w = frac * scale
                in_x = np.abs(xx - cx) <= half_w
                inner_x = np.abs(xx - cx) <= np.maximum(0.0, half_w - 2.2)
                inner_y = yy <= bot_y - 2.0
                canvas[in_y & in_x & (~(inner_x & inner_y))] = 1.0

            noise = rng.normal(0.0, 0.06, size=(28, 28)).astype(np.float32)
            canvas = np.clip(canvas + noise, 0.0, 1.0)
            images.append(canvas)
            labels.append(cls_idx)

    X = np.array(images, dtype=np.float32)[..., None]
    y = np.array(labels, dtype=np.int32)
    perm = rng.permutation(len(y))
    return X[perm], y[perm], classes


def run_part_b_keras_cnn(outdir: Path) -> dict:
    np.random.seed(42)
    tf.random.set_seed(42)

    X_train, y_train, class_names = generate_shape_dataset(150, seed=42)
    X_val, y_val, _ = generate_shape_dataset(40, seed=142)
    X_test, y_test, _ = generate_shape_dataset(50, seed=242)

    model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(28, 28, 1)),
        tf.keras.layers.Conv2D(16, (3, 3), activation="relu", padding="same"),
        tf.keras.layers.MaxPooling2D((2, 2)),
        tf.keras.layers.Conv2D(32, (3, 3), activation="relu", padding="same"),
        tf.keras.layers.MaxPooling2D((2, 2)),
        tf.keras.layers.Flatten(),
        tf.keras.layers.Dense(32, activation="relu"),
        tf.keras.layers.Dense(len(class_names), activation="softmax"),
    ])

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.002),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )

    history = model.fit(
        X_train,
        y_train,
        validation_data=(X_val, y_val),
        epochs=12,
        batch_size=32,
        verbose=0,
    )

    test_loss, test_acc = model.evaluate(X_test, y_test, verbose=0)
    probs = model.predict(X_test, verbose=0)
    preds = np.argmax(probs, axis=1)

    n_cls = len(class_names)
    cm = np.zeros((n_cls, n_cls), dtype=int)
    for t, p in zip(y_test, preds):
        cm[int(t), int(p)] += 1

    # Extract learned Layer-1 filters: shape (3, 3, 1, 16)
    conv1_weights = model.layers[0].get_weights()[0][:, :, 0, :]

    fig = plt.figure(figsize=(13.5, 4.3), dpi=160)
    gs = fig.add_gridspec(1, 3, width_ratios=[1.15, 1.0, 1.15])

    ax0 = fig.add_subplot(gs[0, 0])
    epochs = np.arange(1, len(history.history["accuracy"]) + 1)
    ax0.plot(epochs, history.history["accuracy"], color="#0066cc", marker="o", markersize=4, label="Train Acc")
    ax0.plot(epochs, history.history["val_accuracy"], color="#1b7f4b", marker="s", markersize=4, label="Val Acc")
    ax0.set_ylim(0.0, 1.05)
    ax0.set_xlabel("Epoch")
    ax0.set_ylabel("Accuracy")
    ax0.set_title("Keras CNN Learning Curve (12 Epochs)")
    ax0.legend(frameon=False, fontsize=8.5)
    ax0.spines["top"].set_visible(False)
    ax0.spines["right"].set_visible(False)
    ax0.grid(alpha=0.22, linestyle="--", linewidth=0.6)

    ax1 = fig.add_subplot(gs[0, 1])
    im = ax1.imshow(cm, cmap="Blues")
    ax1.set_xticks(range(n_cls), class_names, rotation=20)
    ax1.set_yticks(range(n_cls), class_names)
    ax1.set_xlabel("Predicted")
    ax1.set_ylabel("Actual")
    ax1.set_title(f"Test Confusion Matrix (Acc = {test_acc*100:.1f}%)")
    for r in range(n_cls):
        for c in range(n_cls):
            val = cm[r, c]
            ax1.text(c, r, str(val), ha="center", va="center",
                     color="white" if val > cm.max() * 0.5 else "#1d1d1f", fontsize=10, fontweight="bold")
    fig.colorbar(im, ax=ax1, fraction=0.046, pad=0.04)

    # Grid of 16 learned 3x3 filters inside right panel
    sub_gs = gs[0, 2].subgridspec(4, 4, wspace=0.15, hspace=0.15)
    for idx in range(16):
        sub_ax = fig.add_subplot(sub_gs[idx // 4, idx % 4])
        filt = conv1_weights[:, :, idx]
        sub_ax.imshow(filt, cmap="RdBu_r", vmin=-np.max(np.abs(conv1_weights)), vmax=np.max(np.abs(conv1_weights)))
        sub_ax.set_xticks([])
        sub_ax.set_yticks([])
    # Add panel title using invisible outer axes
    outer_ax = fig.add_subplot(gs[0, 2], frameon=False)
    outer_ax.set_xticks([])
    outer_ax.set_yticks([])
    outer_ax.set_title("16 Learned Layer-1 3x3 Kernels", pad=10)

    fig.tight_layout()
    fig.savefig(outdir / "w14_cnn_benchmark.png", bbox_inches="tight")
    plt.close(fig)

    return {
        "dataset": "procedural_4_shapes_28x28",
        "classes": class_names,
        "n_train": int(len(X_train)),
        "n_val": int(len(X_val)),
        "n_test": int(len(X_test)),
        "epochs": 12,
        "trainable_params": int(model.count_params()),
        "final_train_accuracy": round(float(history.history["accuracy"][-1]), 4),
        "final_val_accuracy": round(float(history.history["val_accuracy"][-1]), 4),
        "test_loss": round(float(test_loss), 4),
        "test_accuracy": round(float(test_acc), 4),
        "confusion_matrix": cm.tolist(),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Run W14 offline CNN filters and Keras benchmark.")
    parser.add_argument(
        "--outdir",
        default=Path("public/artifacts/supplementary"),
        type=Path,
        help="Output directory for figures and JSON metrics",
    )
    args = parser.parse_args()
    args.outdir.mkdir(parents=True, exist_ok=True)

    summary = {
        "experiment": "w14_cnn_filters",
        "tensorflow_version": tf.__version__,
        "part_a_filters": run_part_a_filters(args.outdir),
        "part_b_keras_cnn": run_part_b_keras_cnn(args.outdir),
    }

    out_json = args.outdir / "w14_metrics.json"
    out_json.write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {out_json}")


if __name__ == "__main__":
    main()
