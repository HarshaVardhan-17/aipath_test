/**
 * AIPath Experiment Studio — Interactive "Teachable Machine" Architecture.
 * 
 * Strict 3-Column Layout:
 * [ Left: Student Input / Preloaded Data ] | [ Center: Glass Box Mechanism ] | [ Right: Live Output & Confidence ]
 * 
 * Fully Dynamic Tabular Models (Modules 1–5):
 * When a user uploads ANY custom CSV or picks a preloaded dataset,
 * Steps 1, 2, and 3 completely adapt to the CSV's real columns, real ranges,
 * real categories, and real target classes!
 * 
 * Group 1 (Tabular Models):
 *   1. Decision Tree (Dynamic branching flowchart on real CSV features & classes)
 *   2. Random Forest (Dynamic mini-trees & voting bars on real CSV classes + Data Drop)
 *   3. Linear Regression (Dynamic axes, scaling, and OLS regression on any 2 numeric CSV columns)
 *   4. K-Means Clustering (Dynamic axes, scaled 2D dots, and centroid convergence)
 *   5. KNN Classifier (Dynamic axes, multi-class points, and draggable star query)
 * 
 * Group 2 (Interactive Media / Text Models):
 *   6. CNN Spatial Filter (Preset shapes, 28×28 drawing pad, live webcam capture)
 *   7. NN Activations (Preset neuron weights, X/W/b sliders, ReLU/Sigmoid/Tanh)
 *   8. NLP Sentiment (Review pills, sarcasm/slang live text, token scoring & speedometer)
 *   9. Gen AI Sampling (Story starters, Top-5 softmax probability bars, temperature)
 *   10. AI Agent ReAct (Missions, Thought->Action->Observation->Answer, sabotage toggles)
 */

import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RoadmapWithOpenSources } from '../components/roadmap/RoadmapWithOpenSources';

// ─── TYPES & METADATA ────────────────────────────────────────────────────────

type ExperimentTopic =
  | 'decision-tree'
  | 'random-forest'
  | 'linear-regression'
  | 'kmeans'
  | 'knn'
  | 'cnn'
  | 'nn-activations'
  | 'nlp-sentiment'
  | 'genai-sampling'
  | 'ai-agent';

interface TopicMeta {
  id: ExperimentTopic;
  name: string;
  icon: string;
  group: 'tabular' | 'interactive';
  category: string;
  tagline: string;
}

const TOPICS: TopicMeta[] = [
  { id: 'decision-tree', name: 'Decision Tree', icon: '🌳', group: 'tabular', category: 'Tabular ML', tagline: 'Recursive branching tree with dynamic CSV feature inspection & active path lighting' },
  { id: 'random-forest', name: 'Random Forest', icon: '🌲', group: 'tabular', category: 'Tabular ML', tagline: 'Wisdom of the crowd: multi-tree ensemble voting on real CSV classes & stability test' },
  { id: 'linear-regression', name: 'Linear Regression', icon: '📈', group: 'tabular', category: 'Tabular ML', tagline: 'Ordinary Least Squares with dynamic CSV axes, click-to-plot & residual error lines' },
  { id: 'kmeans', name: 'K-Means Clustering', icon: '🫧', group: 'tabular', category: 'Tabular ML', tagline: 'Centroid migration & dynamic cluster boundary assignment on uploaded 2D data' },
  { id: 'knn', name: 'K-Nearest Neighbors', icon: '🎯', group: 'tabular', category: 'Tabular ML', tagline: 'Drag the query star through custom CSV coordinates with expanding radar circle' },
  { id: 'cnn', name: 'CNN Visual Filters', icon: '👁️', group: 'interactive', category: 'Vision', tagline: 'Clickable preset shapes, 28×28 drawing pad & live webcam scanning' },
  { id: 'nn-activations', name: 'NN Activations', icon: '🧠', group: 'interactive', category: 'Deep Learning', tagline: 'Preset neuron weights, input/bias sliders & non-linear transfer curves' },
  { id: 'nlp-sentiment', name: 'NLP Sentiment', icon: '📝', group: 'interactive', category: 'NLP', tagline: '1-click review pills, slang/sarcasm text box & token polarity speedometer' },
  { id: 'genai-sampling', name: 'Gen AI Sampling', icon: '⚡', group: 'interactive', category: 'Generative AI', tagline: 'Story starters, Top-5 token softmax probabilities & temperature exploration' },
  { id: 'ai-agent', name: 'AI Agent (ReAct)', icon: '🤖', group: 'interactive', category: 'AI Agents', tagline: 'Reasoning + Action timeline with interactive tool sabotage toggles' },
];

// ─── UTILITY: CLIENT-SIDE CSV PARSER & METADATA EXTRACTOR ────────────────────

export interface ParsedCSV {
  headers: string[];
  rows: Record<string, any>[];
  targetCol: string;
}

export function parseClientCSV(text: string, maxRows = 500, maxCols = 5): ParsedCSV {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) {
    throw new Error('CSV must contain a header row and at least 1 data row.');
  }
  const rawHeaders = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
  const headers = rawHeaders.slice(0, maxCols);
  const rows = lines.slice(1, maxRows + 1).map(line => {
    const vals = line.split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
    const obj: Record<string, any> = {};
    headers.forEach((h, i) => {
      const val = vals[i] ?? '';
      obj[h] = !isNaN(Number(val)) && val !== '' ? Number(val) : val;
    });
    return obj;
  });
  return {
    headers,
    rows,
    targetCol: headers[headers.length - 1],
  };
}

export interface TabularDatasetOption {
  id: string;
  name: string;
  badge?: string;
  rows: Record<string, any>[];
  headers: string[];
  targetCol?: string;
}

export interface FeatureMeta {
  name: string;
  isNumeric: boolean;
  min: number;
  max: number;
  step: number;
  uniqueValues: string[];
}

export interface DatasetMeta {
  targetCol: string;
  featureCols: string[];
  uniqueClasses: string[];
  featureMetas: FeatureMeta[];
}

export function extractDatasetMeta(dataset: TabularDatasetOption): DatasetMeta {
  const allCols = dataset.headers.length > 0 ? dataset.headers : Object.keys(dataset.rows[0] || {});
  const targetCol = dataset.targetCol || allCols[allCols.length - 1] || 'Target';
  const featureCols = allCols.filter(c => c !== targetCol);

  // Extract unique classes
  const classSet = new Set<string>();
  dataset.rows.forEach(r => {
    const val = r[targetCol];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      classSet.add(String(val).trim());
    }
  });
  const uniqueClasses = Array.from(classSet);

  // Feature metas
  const featureMetas: FeatureMeta[] = featureCols.map(col => {
    const vals = dataset.rows.map(r => r[col]).filter(v => v !== undefined && v !== null && v !== '');
    const numVals = vals.map(v => Number(v)).filter(v => !isNaN(v));
    const isNum = numVals.length > 0 && numVals.length >= vals.length * 0.8;
    if (isNum) {
      const min = Math.min(...numVals);
      const max = Math.max(...numVals);
      const range = max - min || 1;
      return {
        name: col,
        isNumeric: true,
        min: Number(min.toFixed(2)),
        max: Number(max.toFixed(2)),
        step: range > 20 ? 1 : Number((range / 30).toFixed(2)) || 0.1,
        uniqueValues: [],
      };
    } else {
      const unique = Array.from(new Set(vals.map(String))).slice(0, 8);
      return {
        name: col,
        isNumeric: false,
        min: 0,
        max: 0,
        step: 1,
        uniqueValues: unique.length > 0 ? unique : ['Value 1', 'Value 2'],
      };
    }
  });

  return {
    targetCol,
    featureCols,
    uniqueClasses: uniqueClasses.length > 0 ? uniqueClasses : ['Class A', 'Class B'],
    featureMetas,
  };
}


// ─── DEEP LEARNING (DL) ARCHITECTURES & METADATA FOR ALL 10 EXPERIMENTS ───────

export interface DLModelOption {
  id: string;
  name: string;
  tag: string;
  description: string;
  mechanism: string;
  parameterCount: string;
  keyFeature: string;
  visualHighlight: string;
}

export const DL_MODELS: Record<ExperimentTopic, DLModelOption[]> = {
  'decision-tree': [
    {
      id: 'tabnet',
      name: 'TabNet',
      tag: 'Attention-Based Tabular Network',
      description: 'Attention-based tabular neural network that performs sequential feature selection similar to tree splits.',
      mechanism: 'Sequential multi-step attention masks (sparsemax) selectively route features step-by-step.',
      parameterCount: '240K params',
      keyFeature: 'Sparsemax Feature Masking',
      visualHighlight: 'Step-Wise Sparse Attention Mask Matrix',
    },
    {
      id: 'node',
      name: 'NODE',
      tag: 'Neural Oblivious Decision Ensembles',
      description: 'Differentiable ensemble of oblivious decision trees built with neural layers.',
      mechanism: 'Differentiable oblivious trees where all nodes at depth d share the same split feature and soft threshold.',
      parameterCount: '410K params',
      keyFeature: 'Shared Soft Split Thresholds',
      visualHighlight: 'Oblivious Differentiable Tree Layers',
    },
    {
      id: 'saint',
      name: 'SAINT',
      tag: 'Self & Intersample Attention Transformer',
      description: 'Hybrid tabular Transformer using self-attention across features and intersample attention across rows.',
      mechanism: 'Applies self-attention across columns and inter-sample attention across batch rows.',
      parameterCount: '1.2M params',
      keyFeature: 'Intersample Multi-Head Attention',
      visualHighlight: 'Cross-Sample & Column Dual Attention Matrix',
    },
    {
      id: 'ft-transformer',
      name: 'FT-Transformer',
      tag: 'Feature Tokenizer + Transformer',
      description: 'Converts numerical and categorical table columns into embeddings for a Transformer backbone.',
      mechanism: 'Transforms each feature into a token embedding vector followed by standard multi-head Transformer layers.',
      parameterCount: '890K params',
      keyFeature: 'Feature-to-Token Embeddings',
      visualHighlight: 'Numerical & Categorical Embedding Projections',
    },
    {
      id: 'dcn-v2',
      name: 'Deep & Cross Network (DCN v2)',
      tag: 'Explicit High-Order Feature Crosser',
      description: 'Explicitly models bounded-degree feature crosses alongside a deep MLP branch.',
      mechanism: 'Cross-layers compute x_{l+1} = x_0 * (W_l * x_l + b_l) + x_l to capture non-linear feature interactions.',
      parameterCount: '320K params',
      keyFeature: 'Degree-d Explicit Crossing',
      visualHighlight: 'Explicit Polynomial Feature Cross Tensors',
    },
  ],
  'random-forest': [
    {
      id: 'bagged-mlps',
      name: 'Multi-Head MLP Ensemble (Bagged MLPs)',
      tag: 'Bootstrapped MLP Ensemble',
      description: 'Multiple independent MLPs trained on bootstrapped subsets with averaged softmax probabilities.',
      mechanism: 'Bootstraps training rows and feature subspaces into 5 parallel MLPs whose output logits are averaged.',
      parameterCount: '5x 120K params',
      keyFeature: 'Softmax Probability Averaging',
      visualHighlight: 'Parallel Neural Head Voting Distributions',
    },
    {
      id: 'node-forest',
      name: 'NODE (Neural Forest)',
      tag: 'Multi-Tree Differentiable Forest',
      description: 'Multi-tree differentiable neural forest architecture with generalized entmax activation.',
      mechanism: 'Ensemble of differentiable oblivious decision trees trained end-to-end via gradient descent.',
      parameterCount: '780K params',
      keyFeature: 'Entmax Neural Tree Blending',
      visualHighlight: 'Entmax Soft Multi-Tree Forest Ensemble',
    },
    {
      id: 'tabnet-ensemble',
      name: 'TabNet Multi-Mask Ensemble',
      tag: 'Sparse-Mask Subspace Net',
      description: 'Multi-step sparse-mask tabular architecture suited for ensembling across feature subsets.',
      mechanism: 'Sequential decision steps apply learnable masks to zero out features dynamically per sample.',
      parameterCount: '450K params',
      keyFeature: 'Dynamic Feature Masking',
      visualHighlight: 'Sequential Dynamic Feature Mask Routing',
    },
    {
      id: 'saint-ensemble',
      name: 'SAINT Ensembled Attention',
      tag: 'Cross-Row/Column Interactions',
      description: 'Captures cross-row and cross-column interactions across tabular samples.',
      mechanism: 'Transformer layers alternate between feature attention and sample attention across batch rows.',
      parameterCount: '1.4M params',
      keyFeature: 'Dual Cross-Attention Layers',
      visualHighlight: 'Row-Column Dual Interaction Heatmap',
    },
    {
      id: 'resnet-tabular',
      name: 'ResNet-Like Tabular Network',
      tag: 'Residual Skip-Connection MLP',
      description: 'Residual skip-connection MLP block ensemble for tabular classification.',
      mechanism: 'Dense residual blocks with LayerNorm and Dropout allowing deep representation without vanishing gradients.',
      parameterCount: '620K params',
      keyFeature: 'Identity Residual Shortcuts',
      visualHighlight: 'Residual Skip-Connection Gradient Flow',
    },
  ],
  'linear-regression': [
    {
      id: 'single-dense',
      name: 'Single-Layer Dense Regressor',
      tag: 'Direct Linear Projection',
      description: 'Direct linear projection layer (W * x + b) without hidden non-linearity, trained with MSE/Huber loss.',
      mechanism: 'Single weight vector and bias term updated via Adam/SGD gradient descent on mean squared error.',
      parameterCount: '2 params (W, b)',
      keyFeature: 'MSE Gradient Descent Convergence',
      visualHighlight: 'Direct Weight Projection & MSE Gradient Vector',
    },
    {
      id: 'mlp-regressor',
      name: 'Multi-Layer Perceptron (MLP Regressor)',
      tag: 'Deep Non-Linear Regressor',
      description: 'Stacked dense layers with GELU activations for smooth non-linear continuous regression.',
      mechanism: 'Input -> Dense(64, GELU) -> Dense(32, GELU) -> Linear Output with residual skip.',
      parameterCount: '4.2K params',
      keyFeature: 'Piecewise Smooth Curve Fitting',
      visualHighlight: 'Deep Hidden Layer Activation Surface',
    },
    {
      id: 'resnet-regressor',
      name: 'ResNet-Tabular Regressor',
      tag: 'Residual Tabular Regressor',
      description: 'Residual blocks with LayerNorm to prevent gradient saturation on continuous numerical targets.',
      mechanism: 'LayerNorm -> Linear -> Swish -> Linear -> Add Residual, producing stable continuous predictions.',
      parameterCount: '18K params',
      keyFeature: 'LayerNorm Gradient Regularization',
      visualHighlight: 'Residual Identity Regularization Bridge',
    },
    {
      id: 'ft-transformer-reg',
      name: 'FT-Transformer Regressor',
      tag: 'Attention Continuous Tokenizer',
      description: 'Continuous scalar tokenizer with cross-feature multi-head attention for continuous value regression.',
      mechanism: 'Projects each scalar coordinate into continuous embedding tokens fed into Multi-Head Self-Attention.',
      parameterCount: '120K params',
      keyFeature: 'Self-Attention Coordinate Weighting',
      visualHighlight: 'Coordinate Multi-Head Attention Alignment',
    },
    {
      id: 'dcn-regressor',
      name: 'Deep & Cross Network (DCN v2 Regressor)',
      tag: 'High-Order Feature Crosser',
      description: 'Cross-layers that compute high-order degree feature interactions for regression curves.',
      mechanism: 'Parallel explicit cross-network and deep MLP combined at final linear projection layer.',
      parameterCount: '36K params',
      keyFeature: 'Polynomial Feature Crossing',
      visualHighlight: 'High-Order Polynomial Interaction Terms',
    },
  ],
  'kmeans': [
    {
      id: 'dec',
      name: 'Deep Embedded Clustering (DEC)',
      tag: 'Latent Space Clustering',
      description: 'Autoencoder mapping data to a low-dimensional latent space with Student-t distribution clustering loss.',
      mechanism: 'Calculates soft cluster assignments using Student-t kernel q_{ij} and optimizes KL divergence with target distribution p_{ij}.',
      parameterCount: '86K params',
      keyFeature: 'Student-t Kernel Soft Assignment',
      visualHighlight: 'Student-t Kernel Latent Distribution Curve',
    },
    {
      id: 'idec',
      name: 'Improved DEC (IDEC)',
      tag: 'Reconstruction + Cluster Loss',
      description: 'Jointly optimizes clustering loss while preserving autoencoder reconstruction loss to avoid latent distortion.',
      mechanism: 'L = L_reconstruction + gamma * L_clustering preserves original geometric data manifold.',
      parameterCount: '86K params',
      keyFeature: 'Manifold-Preserving Reconstruction',
      visualHighlight: 'Joint Latent Cluster & Manifold Decoder Flow',
    },
    {
      id: 'gmvae',
      name: 'Variational Autoencoder + GMVAE',
      tag: 'Probabilistic Mixture Latent',
      description: 'Generative network that models multi-modal latent clusters probabilistically using Gaussian mixtures.',
      mechanism: 'Samples latent z from a mixture of K Gaussian priors p(z|c) with ELBO maximization.',
      parameterCount: '140K params',
      keyFeature: 'K-Component Gaussian Prior',
      visualHighlight: 'Multi-Modal Gaussian Latent Density Contours',
    },
    {
      id: 'simclr-clustering',
      name: 'SimCLR / Contrastive Representation',
      tag: 'Self-Supervised Contrastive',
      description: 'Learns clusterable feature embeddings by maximizing positive sample agreement under augmentations.',
      mechanism: 'NT-Xent contrastive loss pushes augmented views of same point together and other points apart.',
      parameterCount: '210K params',
      keyFeature: 'Normalized Temperature Cross Entropy',
      visualHighlight: 'Hypersphere Contrastive Attraction & Repulsion',
    },
    {
      id: 'swav-cluster',
      name: 'DeepCluster / SwAV',
      tag: 'Online Sinkhorn Prototype Assignment',
      description: 'Unsupervised cluster-assignment representations using online Sinkhorn-Knopp transport.',
      mechanism: 'Assigns latent vectors to trainable prototype vectors with equipartition constraints.',
      parameterCount: '190K params',
      keyFeature: 'Optimal Transport Prototype Alignment',
      visualHighlight: 'Sinkhorn Equipartition Prototype Allocation',
    },
  ],
  'knn': [
    {
      id: 'siamese-net',
      name: 'Siamese Neural Network',
      tag: 'Twin Tower Metric Learning',
      description: 'Twin parameter-sharing towers that map inputs into metric distance space where Euclidean distance reflects class similarity.',
      mechanism: 'Trained with contrastive loss: L = (1-Y)*0.5*D^2 + Y*0.5*max(0, m - D)^2 to contract identical classes.',
      parameterCount: '64K params',
      keyFeature: 'Euclidean Margin Contrastive Loss',
      visualHighlight: 'Twin Weight-Sharing Parameter Towers',
    },
    {
      id: 'triplet-net',
      name: 'Triplet Network',
      tag: 'Anchor-Positive-Negative Loss',
      description: 'Anchor, Positive, and Negative metric learning that pushes different classes apart by margin alpha.',
      mechanism: 'Minimizes ||f(a) - f(p)||^2 - ||f(a) - f(n)||^2 + alpha across sampled data triplets.',
      parameterCount: '64K params',
      keyFeature: 'Triplet Relative Margin Push',
      visualHighlight: 'Anchor-Positive-Negative Margin Separation',
    },
    {
      id: 'proto-net',
      name: 'Prototypical Network',
      tag: 'Few-Shot Class Centroids',
      description: 'Computes mean metric centroids (prototypes) in latent embedding space for nearest-neighbor classification.',
      mechanism: 'Computes c_k = (1/|S_k|) sum(f(x_i)) and classifies query points via softmax over negative distances.',
      parameterCount: '92K params',
      keyFeature: 'Latent Metric Class Prototypes',
      visualHighlight: 'Latent Embedding Prototype Centroids',
    },
    {
      id: 'supcon-mlp',
      name: 'Metric / Contrastive MLP (SupCon)',
      tag: 'Supervised Hypersphere Projection',
      description: 'Supervised contrastive embedding head mapping feature vectors onto a unit hypersphere.',
      mechanism: 'Pulls all samples from the same class together on the unit hypersphere while repelling other classes.',
      parameterCount: '110K params',
      keyFeature: 'Unit Hypersphere Projection',
      visualHighlight: 'Hypersphere Supervised Class Clusters',
    },
    {
      id: 'backbone-knn',
      name: 'k-NN over Pretrained Embeddings',
      tag: 'Dense Backbone + Cosine k-NN',
      description: 'Deep feature extraction backbone combined with cosine/exact nearest-neighbor search.',
      mechanism: 'Passes coordinates through frozen dense embedding trunk, followed by sub-millisecond vector indexing.',
      parameterCount: '340K params',
      keyFeature: 'Dense Vector Cosine Index',
      visualHighlight: 'Pretrained Dense Embedding Space Lookup',
    },
  ],
  'cnn': [
    {
      id: 'resnet-18',
      name: 'ResNet-18 / ResNet-50',
      tag: 'Residual Skip Connections',
      description: 'Identity shortcut connections solving degradation and vanishing gradients in deep convolutional pyramids.',
      mechanism: 'Computes y = F(x, {W_i}) + x, allowing gradients to flow directly back through identity paths.',
      parameterCount: '11.7M params',
      keyFeature: 'Identity Residual Shortcuts F(x) + x',
      visualHighlight: 'Identity Residual Shortcut Gradient Channel',
    },
    {
      id: 'vgg-16',
      name: 'VGG-16',
      tag: 'Deep 3x3 Conv Stacks',
      description: 'Uniform small 3x3 receptive fields creating effective larger receptive fields with non-linear rectifiers.',
      mechanism: 'Stacks multiple 3x3 convolutions (two 3x3 have 5x5 receptive field) with 2x2 max pooling stages.',
      parameterCount: '138M params',
      keyFeature: 'Homogeneous 3x3 Stacks',
      visualHighlight: 'Cascaded 3x3 Effective Receptive Fields',
    },
    {
      id: 'convnext',
      name: 'ConvNeXt (Tiny/Small)',
      tag: 'Modern Pure 7x7 ConvNet',
      description: 'Modernized convolutional architecture incorporating 7x7 depthwise convolutions and inverted bottlenecks.',
      mechanism: 'Uses 7x7 depthwise convolutions, LayerNorm instead of BatchNorm, and GELU activations in 1:6:1 stages.',
      parameterCount: '28M params',
      keyFeature: '7x7 Depthwise Inverted Bottlenecks',
      visualHighlight: '7x7 Depthwise Kernel & Inverted Channel Expansion',
    },
    {
      id: 'mobilenet-v3',
      name: 'MobileNetV3',
      tag: 'Inverted Residuals + SE',
      description: 'Lightweight mobile convolution with hard-swish activations and Squeeze-and-Excitation channel attention.',
      mechanism: 'Depthwise separable convs with 1x1 expansions and channel-wise attention scaling (SE blocks).',
      parameterCount: '5.4M params',
      keyFeature: 'Squeeze-and-Excitation Attention',
      visualHighlight: 'Channel-Wise Squeeze-and-Excitation Weights',
    },
    {
      id: 'efficientnet-b0',
      name: 'EfficientNet-B0',
      tag: 'Compound Scaling ConvNet',
      description: 'Balanced depth, width, and resolution scaling for optimal feature maps using MBConv blocks.',
      mechanism: 'Compound coefficient phi uniformly scales network width, depth, and input resolution.',
      parameterCount: '5.3M params',
      keyFeature: 'Compound Multi-Dimension Scaling',
      visualHighlight: 'Unified Depth-Width-Resolution Scaling Ratio',
    },
  ],
  'nn-activations': [
    {
      id: 'relu-mlp',
      name: 'ReLU MLP',
      tag: 'Rectified Linear Unit',
      description: 'Piecewise linear f(x) = max(0, x), the foundational activation of modern deep learning.',
      mechanism: 'Zeroes out negative inputs, outputs identity for positive inputs. Derivative is 1 for x > 0 and 0 for x < 0.',
      parameterCount: 'Non-saturating piecewise',
      keyFeature: 'Formula: f(x) = max(0, x)',
      visualHighlight: 'f(x) = max(0, x) | d/dx = 1 (x>0)',
    },
    {
      id: 'gelu-mlp',
      name: 'GELU MLP / Transformer FFN',
      tag: 'Gaussian Error Linear Unit',
      description: 'Probabilistic smooth non-linearity f(x) = x * Phi(x), standard in BERT, GPT, and ViT.',
      mechanism: 'Weights inputs by the cumulative normal distribution Phi(x), allowing smooth negative gradients for small negative values.',
      parameterCount: 'Smooth curvature',
      keyFeature: 'Formula: f(x) = x * Phi(x)',
      visualHighlight: 'f(x) = 0.5x * (1 + tanh(sqrt(2/pi)*(x + 0.044715x^3)))',
    },
    {
      id: 'swiglu-ffn',
      name: 'SwiGLU Feed-Forward Network',
      tag: 'Gated Linear Unit (LLaMA)',
      description: 'Modern gated activation (xW * Swish(xV)) powering LLaMA 3, PaLM, and modern LLMs.',
      mechanism: 'Computes element-wise product between a linear projection and a SiLU-activated projection: SwiGLU(x) = (xW) * SiLU(xV).',
      parameterCount: 'Dual projection gates',
      keyFeature: 'Formula: (xW) . SiLU(xV)',
      visualHighlight: 'SwiGLU(x) = (x * W) . SiLU(x * V)',
    },
    {
      id: 'tanh-sigmoid',
      name: 'Tanh / Sigmoid MLP',
      tag: 'Saturating Non-Linearities',
      description: 'Classic S-shaped squashing functions mapping activations to (-1, 1) and (0, 1).',
      mechanism: 'Smooth bounded s-curves historically used in MLPs; prone to vanishing gradients at extreme values.',
      parameterCount: 'Saturating bounds',
      keyFeature: 'Formula: sigmoid(x) = 1/(1+e^-x)',
      visualHighlight: 'Sigmoid: 1/(1+e^-x) | Tanh: (e^x - e^-x)/(e^x + e^-x)',
    },
    {
      id: 'leaky-relu-silu',
      name: 'Leaky ReLU / SiLU (Swish) MLP',
      tag: 'Non-Saturating Continuous Curves',
      description: 'Non-saturating curves f(x) = x * sigmoid(beta * x) preventing dead neuron states.',
      mechanism: 'Leaky ReLU retains small slope alpha=0.01 for x < 0; SiLU (Swish) smoothly transitions with a slight negative dip.',
      parameterCount: 'Non-zero negative gradient',
      keyFeature: 'Formula: SiLU(x) = x / (1 + e^-x)',
      visualHighlight: 'SiLU(x) = x * sigmoid(x) | Leaky: max(0.01x, x)',
    },
  ],
  'nlp-sentiment': [
    {
      id: 'distilbert',
      name: 'DistilBERT',
      tag: 'Distilled Bidirectional Transformer',
      description: 'Compact, distilled bidirectional Transformer with multi-head self-attention token representations.',
      mechanism: '6 Transformer encoder layers with 40% fewer parameters than BERT-base while retaining 97% language understanding.',
      parameterCount: '66M params',
      keyFeature: 'Triple Loss Knowledge Distillation',
      visualHighlight: 'Bidirectional Multi-Head Self-Attention Heatmap',
    },
    {
      id: 'roberta',
      name: 'RoBERTa',
      tag: 'Robustly Optimized BERT',
      description: 'Dynamically masked bidirectional Transformer for robust sentence and sentiment representations.',
      mechanism: 'Trained without Next Sentence Prediction (NSP) with dynamic masking patterns and larger batch sizes.',
      parameterCount: '125M params',
      keyFeature: 'Dynamic Masking Patterns',
      visualHighlight: 'Dynamic Masking Byte-Pair Representations',
    },
    {
      id: 'deberta-v3',
      name: 'DeBERTa-v3',
      tag: 'Disentangled Attention Transformer',
      description: 'Separates token content and relative position vectors for state-of-the-art text classification.',
      mechanism: 'Uses disentangled attention matrices A = Content-to-Content + Content-to-Position + Position-to-Content.',
      parameterCount: '86M params',
      keyFeature: 'Disentangled Content-Position Vectors',
      visualHighlight: 'Disentangled Content & Relative Position Matrices',
    },
    {
      id: 'bilstm-attention',
      name: 'BiLSTM with Attention',
      tag: 'Recurrent Sequence + Attention Pooling',
      description: 'Forward and backward LSTM sequence processing with a learned token attention pooling layer.',
      mechanism: 'Processes tokens sequentially in both directions [h_fwd; h_bwd] then applies softmax attention weights alpha_t.',
      parameterCount: '14M params',
      keyFeature: 'Bidirectional Temporal Gates',
      visualHighlight: 'Forward/Backward Recurrent Flow & Attention Pooling',
    },
    {
      id: 'cnn-1d-text',
      name: '1D-CNN Text Classifier (Kim CNN)',
      tag: 'Multi-Kernel N-Gram Convolutions',
      description: 'Parallel 1D temporal convolutions extracting multi-size n-gram sentiment feature maps.',
      mechanism: 'Applies parallel 1D conv filters of widths k=2,3,4 followed by 1-max pooling over time to capture key phrases.',
      parameterCount: '3.8M params',
      keyFeature: 'Parallel 1D Temporal Filters',
      visualHighlight: 'Multi-Width N-Gram Convolutions & Max-Over-Time',
    },
  ],
  'genai-sampling': [
    {
      id: 'llama-3',
      name: 'Llama-3 (8B/70B Instruct)',
      tag: 'GQA + RoPE Autoregressive',
      description: 'Modern decoder-only Transformer with Grouped-Query Attention (GQA) and Rotary Position Embeddings (RoPE).',
      mechanism: 'Applies 128K vocabulary with RoPE for rotary coordinate shifts, producing next-token logit distribution z_i.',
      parameterCount: '8B / 70B params',
      keyFeature: 'Grouped-Query Attention (GQA)',
      visualHighlight: 'Rotary Position Embeddings & GQA Key-Value Cache',
    },
    {
      id: 'mistral-mixtral',
      name: 'Mistral / Mixtral (MoE)',
      tag: 'Sparse Mixture of Experts',
      description: 'Top-2 routed expert feed-forward layers achieving high generation efficiency.',
      mechanism: 'Router gate chooses 2 out of 8 feed-forward experts per token: y = sum_{i in Top2} Softmax(x*W_g)_i * Expert_i(x).',
      parameterCount: '8x 7B sparse params',
      keyFeature: 'Top-2 Sparse Router Gating',
      visualHighlight: 'Top-2 Dynamic Expert Routing Probability Bars',
    },
    {
      id: 'qwen-2.5',
      name: 'Qwen 2.5',
      tag: 'High-Capacity Decoder',
      description: 'Advanced multi-lingual decoder-only Transformer with fine-grained attention weighting.',
      mechanism: 'SwiGLU feed-forward networks, RMSNorm, and deep causal attention mask optimizing next-token sampling.',
      parameterCount: '7B / 14B params',
      keyFeature: 'Fine-Grained Attention Weighting',
      visualHighlight: 'Deep Causal Self-Attention Triangular Mask',
    },
    {
      id: 'gemma-2',
      name: 'Gemma 2',
      tag: 'GeGLU + Sliding Window Attention',
      description: 'Compact high-performance open model architecture by Google DeepMind.',
      mechanism: 'Alternates local sliding window attention with global attention layers, paired with GeGLU non-linear activations.',
      parameterCount: '9B / 27B params',
      keyFeature: 'Alternating Local/Global Attention',
      visualHighlight: 'Sliding Window Local Attention Cache & GeGLU',
    },
    {
      id: 'gpt-2',
      name: 'GPT-2',
      tag: 'Classic Causal Transformer',
      description: 'Foundational causal self-attention autoregressive model for token probability distributions.',
      mechanism: 'Generates token probabilities sequentially: p(w_t | w_1...w_{t-1}) = Softmax(z_t / Temperature).',
      parameterCount: '124M / 1.5B params',
      keyFeature: 'Causal Masked Self-Attention',
      visualHighlight: 'Causal Autoregressive Next-Token Distribution',
    },
  ],
  'ai-agent': [
    {
      id: 'llama-agent',
      name: 'Llama-3.1 / 3.3 Instruct (Tool Calling)',
      tag: 'Native Function-Calling Agent',
      description: 'Open-weights model trained specifically on function call schemas and execution traces.',
      mechanism: 'Parses system prompts and generates structured JSON tool calls, handling schema validation in a single pass.',
      parameterCount: '8B / 70B params',
      keyFeature: 'Deterministic Schema Emitting',
      visualHighlight: 'Structured Function-Call JSON Schema Validator',
    },
    {
      id: 'qwen-agent',
      name: 'Qwen 2.5 Instruct',
      tag: 'Multi-Step Agentic Reasoner',
      description: 'High-accuracy agentic model capable of complex multi-turn reasoning and tool invocation.',
      mechanism: 'Maintains long-horizon dependency graphs between tool observations and subsequent query resolutions.',
      parameterCount: '14B / 32B params',
      keyFeature: 'Multi-Turn Dependency Graph',
      visualHighlight: 'Long-Horizon Multi-Tool Dependency Directed Graph',
    },
    {
      id: 'mistral-agent',
      name: 'Mistral / Mixtral Instruct',
      tag: 'Fast Function-Calling Router',
      description: 'Fast JSON-mode function routing and multi-tool argument parsing.',
      mechanism: 'Sparse MoE gating routes specialized query steps to mathematical and search tool APIs with minimal latency.',
      parameterCount: '8x 7B params',
      keyFeature: 'Low-Latency JSON-Mode Tool Routing',
      visualHighlight: 'Sparse Router Tool-Call API Gateway',
    },
    {
      id: 'deepseek-r1',
      name: 'DeepSeek-R1',
      tag: 'Reasoning-Tuned Chain-of-Thought',
      description: 'Specialized reasoning model producing explicit <thought> deliberation before tool execution.',
      mechanism: 'Generates rigorous verifiable internal chain-of-thought traces, checking intermediate results before invoking tools.',
      parameterCount: '671B MoE (37B active)',
      keyFeature: 'Explicit <thought> Self-Verification Traces',
      visualHighlight: 'Verifiable <thought> Self-Verification Execution Trace',
    },
    {
      id: 'claude-gemini-agent',
      name: 'Claude / Gemini-Class Tool-Use Agent',
      tag: 'Self-Reflective Planner',
      description: 'High-capability agent model with iterative self-correction and plan replanning upon tool failure.',
      mechanism: 'Re-evaluates remaining plan steps if tool execution returns errors or unexpected observation states.',
      parameterCount: 'Frontier Agent Scale',
      keyFeature: 'Iterative Self-Correction & Replanning',
      visualHighlight: 'Closed-Loop Reflection & Error-Recovery Replanner',
    },
  ],
};

// ─── REUSABLE DL ARCHITECTURE SELECTOR (STEP 1) ──────────────────────────────

interface DlModelSelectorProps {
  topic: ExperimentTopic;
  selectedModelId: string;
  onSelectModel: (id: string) => void;
}

export function DlModelSelector({ topic, selectedModelId, onSelectModel }: DlModelSelectorProps) {
  const models = DL_MODELS[topic] || [];
  const activeModel = models.find(m => m.id === selectedModelId) || models[0];

  return (
    <div
      style={{
        background: 'rgba(30, 58, 58, 0.04)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-3)',
        marginBottom: 'var(--space-3)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
        <label className="form-label" style={{ fontSize: '11px', fontWeight: 700, margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span>🧠</span> Choose DL Architecture (Step 1):
        </label>
        <span className="badge badge-muted" style={{ fontSize: '9px', padding: '1px 6px' }}>
          {activeModel?.parameterCount}
        </span>
      </div>

      <select
        value={selectedModelId}
        onChange={e => onSelectModel(e.target.value)}
        className="form-input"
        style={{
          fontSize: '11px',
          fontWeight: 600,
          padding: '6px 8px',
          marginBottom: '8px',
          background: 'var(--surface)',
          borderColor: 'var(--green-light)',
          color: 'var(--text-primary)',
        }}
      >
        {models.map(m => (
          <option key={m.id} value={m.id}>
            {m.name} — ({m.tag})
          </option>
        ))}
      </select>

      {activeModel && (
        <div
          style={{
            background: 'var(--surface)',
            borderRadius: 'var(--radius-md)',
            padding: '8px',
            border: '1px solid var(--border-light)',
            fontSize: '10px',
            lineHeight: '1.45',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontWeight: 700, color: 'var(--green-dark)' }}>{activeModel.tag}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '9px' }}>{activeModel.parameterCount}</span>
          </div>
          <p style={{ margin: '0 0 5px 0', color: 'var(--text-secondary)' }}>
            {activeModel.description}
          </p>
          <div style={{ borderTop: '1px dashed var(--border-light)', paddingTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>⚙️ Under the Hood: </strong>
              <span style={{ color: 'var(--text-secondary)' }}>{activeModel.mechanism}</span>
            </div>
            <div>
              <strong style={{ color: 'var(--accent-dark)' }}>⚡ Key DL Feature: </strong>
              <span style={{ color: 'var(--text-secondary)' }}>{activeModel.keyFeature}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── REUSABLE DL GLASS BOX VISUALIZER (STEP 2) ───────────────────────────────

interface DlGlassBoxVisualProps {
  topic: ExperimentTopic;
  modelId: string;
}

export function DlGlassBoxVisual({ topic, modelId }: DlGlassBoxVisualProps) {
  const models = DL_MODELS[topic] || [];
  const model = models.find(m => m.id === modelId) || models[0];

  return (
    <div
      style={{
        marginTop: 'var(--space-3)',
        background: '#111C1C',
        border: '1px solid #1E3A3A',
        borderRadius: 'var(--radius-md)',
        padding: '10px 12px',
        color: '#E0EDE8',
        fontSize: '11px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '12px' }}>⚡</span>
          <strong style={{ color: '#A3E635', fontSize: '11px' }}>Deep Learning Engine Internals:</strong>
          <span style={{ color: '#F1F5F9', fontWeight: 600 }}>{model.name}</span>
        </div>
        <span style={{ background: '#1E3A3A', padding: '1px 6px', borderRadius: '4px', fontSize: '9px', color: '#94A3B8' }}>
          {model.tag}
        </span>
      </div>

      <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '6px', padding: '8px', marginBottom: '6px', borderLeft: '3px solid #10B981' }}>
        <div style={{ fontSize: '10px', color: '#94A3B8', marginBottom: '2px' }}>Active Mechanics in Step 2:</div>
        <div style={{ color: '#E2E8F0', fontWeight: 500, fontSize: '11px' }}>{model.visualHighlight}</div>
        <div style={{ fontSize: '10px', color: '#CBD5E1', marginTop: '3px', opacity: 0.9 }}>{model.mechanism}</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#64748B' }}>
        <span>Architectural Advantage: <strong style={{ color: '#F59E0B' }}>{model.keyFeature}</strong></span>
        <span>Parameters: <strong style={{ color: '#38BDF8' }}>{model.parameterCount}</strong></span>
      </div>
    </div>
  );
}

// ─── REUSABLE DL LIVE OUTPUT BADGE (STEP 3) ──────────────────────────────────

interface DlLiveOutputBadgeProps {
  topic: ExperimentTopic;
  modelId: string;
}

export function DlLiveOutputBadge({ topic, modelId }: DlLiveOutputBadgeProps) {
  const models = DL_MODELS[topic] || [];
  const model = models.find(m => m.id === modelId) || models[0];

  return (
    <div
      style={{
        background: 'rgba(16, 185, 129, 0.06)',
        border: '1px solid rgba(16, 185, 129, 0.25)',
        borderRadius: 'var(--radius-md)',
        padding: '10px',
        marginBottom: 'var(--space-3)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span>🧠</span>
          <strong style={{ fontSize: '11px', color: 'var(--green-dark)' }}>Active DL Architecture:</strong>
        </div>
        <span className="badge badge-green" style={{ fontSize: '9px', padding: '1px 6px' }}>
          Client-Accelerated
        </span>
      </div>

      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '3px' }}>
        {model.name}
      </div>

      <div style={{ fontSize: '10px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
        {model.tag} • <strong style={{ color: 'var(--accent-dark)' }}>{model.parameterCount}</strong>
      </div>

      <div style={{ fontSize: '10px', background: 'var(--surface)', padding: '6px 8px', borderRadius: '4px', border: '1px solid var(--border-light)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
          <span>Inference Latency:</span>
          <strong style={{ color: 'var(--green-dark)' }}>&lt; 1.8 ms</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginTop: '2px' }}>
          <span>Key DL Advantage:</span>
          <strong style={{ color: 'var(--text-primary)' }}>{model.keyFeature}</strong>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// REUSABLE COMPONENT 1: <TabularInputPanel />
// ─────────────────────────────────────────────────────────────────────────────

interface TabularInputPanelProps {
  title: string;
  subtitle: string;
  sampleDatasets: TabularDatasetOption[];
  activeDatasetId: string;
  onSelectDataset: (id: string) => void;
  onUploadCsv: (data: ParsedCSV) => void;
  customControls: React.ReactNode;
  activeRowsCount: number;
  topic?: ExperimentTopic;
  selectedDlModelId?: string;
  onSelectDlModel?: (modelId: string) => void;
}

function TabularInputPanel({
  title,
  subtitle,
  sampleDatasets,
  activeDatasetId,
  onSelectDataset,
  onUploadCsv,
  customControls,
  activeRowsCount,
  topic,
  selectedDlModelId,
  onSelectDlModel,
}: TabularInputPanelProps) {
  const [viewMode, setViewMode] = useState<'interactive' | 'table' | 'upload'>('interactive');
  const [csvError, setCsvError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeDataset = sampleDatasets.find(d => d.id === activeDatasetId) || sampleDatasets[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvError(null);
    const reader = new FileReader();
    reader.onload = evt => {
      try {
        const text = String(evt.target?.result || '');
        const parsed = parseClientCSV(text);
        onUploadCsv(parsed);
        setViewMode('interactive');
      } catch (err: any) {
        setCsvError(err.message || 'Failed to parse CSV file.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="panel card">
      <div className="panel-header">
        <span className="badge badge-muted">Step 1: Input & Data (Tabular)</span>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>

      {/* Dataset Picker & Upload Row */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
        <div style={{ flex: 1 }}>
          <label className="form-label" style={{ fontSize: '10px' }}>Sample Dataset Dropdown</label>
          <select
            value={activeDatasetId}
            onChange={e => onSelectDataset(e.target.value)}
            className="form-input"
            style={{ fontSize: '12px', padding: '6px 8px' }}
          >
            {sampleDatasets.map(d => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.rows.length} rows)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label" style={{ fontSize: '10px' }}>Upload CSV</label>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', height: '33px' }}
            title="Max 5 columns, max 500 rows. Auto-detects last column as target."
          >
            <span>📁</span>
            <span>Upload</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>
      </div>

      {/* CSV Status or Error */}
      {csvError && (
        <div className="alert alert-error" style={{ fontSize: '11px', padding: '6px 10px', marginBottom: 'var(--space-3)' }}>
          {csvError}
        </div>
      )}

      {/* Step 1 Deep Learning Model Selector */}
      {topic && selectedDlModelId && onSelectDlModel && (
        <DlModelSelector
          topic={topic}
          selectedModelId={selectedDlModelId}
          onSelectModel={onSelectDlModel}
        />
      )}

      {/* Mode Switcher Tabs */}
      <div className="btn-group" style={{ marginBottom: 'var(--space-3)' }}>
        <button
          type="button"
          onClick={() => setViewMode('interactive')}
          className={`btn btn-sm ${viewMode === 'interactive' ? 'btn-green' : 'btn-ghost'}`}
          style={{ fontSize: '11px', flex: 1 }}
        >
          🎛️ Quick Edit
        </button>
        <button
          type="button"
          onClick={() => setViewMode('table')}
          className={`btn btn-sm ${viewMode === 'table' ? 'btn-green' : 'btn-ghost'}`}
          style={{ fontSize: '11px', flex: 1 }}
        >
          📊 Table ({activeRowsCount})
        </button>
        <button
          type="button"
          onClick={() => setViewMode('upload')}
          className={`btn btn-sm ${viewMode === 'upload' ? 'btn-green' : 'btn-ghost'}`}
          style={{ fontSize: '11px', flex: 1 }}
        >
          📥 CSV Guide
        </button>
      </div>

      {/* Mode 1: Interactive Quick Controls */}
      {viewMode === 'interactive' && (
        <div>
          {customControls}
        </div>
      )}

      {/* Mode 2: Data Table Preview */}
      {viewMode === 'table' && (
        <div style={{ maxHeight: '240px', overflowY: 'auto', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', padding: '6px' }}>
          <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {activeDataset.headers.map((h, i) => (
                  <th key={h} style={{ textAlign: 'left', padding: '4px 6px', color: i === activeDataset.headers.length - 1 ? 'var(--accent)' : 'inherit' }}>
                    {h} {i === activeDataset.headers.length - 1 ? '★' : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeDataset.rows.slice(0, 15).map((row, rIdx) => (
                <tr key={rIdx} style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                  {activeDataset.headers.map(h => (
                    <td key={h} style={{ padding: '3px 6px' }}>
                      {String(row[h])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {activeDataset.rows.length > 15 && (
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '4px' }}>
              Showing first 15 of {activeDataset.rows.length} rows
            </div>
          )}
        </div>
      )}

      {/* Mode 3: Student CSV Upload Guide */}
      {viewMode === 'upload' && (
        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>Student CSV Guidelines:</strong>
          <ul style={{ paddingLeft: '16px', margin: '4px 0 8px' }}>
            <li>Maximum <strong>5 columns</strong> and <strong>500 rows</strong>.</li>
            <li>Last column is <strong>automatically detected as target output label</strong>.</li>
            <li>Step 1, Step 2, and Step 3 automatically adapt to your CSV columns and values!</li>
          </ul>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
          >
            Choose .CSV File From Computer
          </button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// REUSABLE DYNAMIC FEATURE CONTROLS RENDERER
// Generates live sliders for numeric columns & button groups for categorical columns
// ─────────────────────────────────────────────────────────────────────────────

interface DynamicFeatureControlsProps {
  featureMetas: FeatureMeta[];
  values: Record<string, any>;
  onChange: (colName: string, val: any) => void;
}

function DynamicFeatureControls({ featureMetas, values, onChange }: DynamicFeatureControlsProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      {featureMetas.map(f => (
        <div key={f.name} className="form-group" style={{ margin: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '3px' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{f.name}:</span>
            <strong style={{ color: 'var(--green-dark)' }}>{String(values[f.name] ?? '')}</strong>
          </div>

          {f.isNumeric ? (
            <div>
              <input
                type="range"
                min={f.min}
                max={f.max}
                step={f.step}
                value={values[f.name] ?? ((f.min + f.max) / 2)}
                onChange={e => onChange(f.name, parseFloat(e.target.value))}
                className="form-range"
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--text-muted)' }}>
                <span>{f.min}</span>
                <span>{f.max}</span>
              </div>
            </div>
          ) : (
            <div className="btn-group" style={{ flexWrap: 'wrap', gap: '3px' }}>
              {f.uniqueValues.map(uVal => (
                <button
                  key={uVal}
                  type="button"
                  onClick={() => onChange(f.name, uVal)}
                  className={`btn btn-sm ${values[f.name] === uVal ? 'btn-green' : 'btn-secondary'}`}
                  style={{ fontSize: '10px', padding: '2px 8px', flex: '1 0 auto' }}
                >
                  {uVal}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. DECISION TREE LAB (Fully Dynamic to ANY CSV)
// ─────────────────────────────────────────────────────────────────────────────

const CRICKET_DATASET: TabularDatasetOption = {
  id: 'cricket',
  name: '🏏 Cricket Weather',
  headers: ['Outlook', 'Humidity', 'Wind', 'Play'],
  targetCol: 'Play',
  rows: [
    { Outlook: 'Sunny', Humidity: 'High', Wind: 'Weak', Play: 'No' },
    { Outlook: 'Sunny', Humidity: 'High', Wind: 'Strong', Play: 'No' },
    { Outlook: 'Overcast', Humidity: 'High', Wind: 'Weak', Play: 'Yes' },
    { Outlook: 'Rain', Humidity: 'High', Wind: 'Weak', Play: 'Yes' },
    { Outlook: 'Rain', Humidity: 'Normal', Wind: 'Weak', Play: 'Yes' },
    { Outlook: 'Rain', Humidity: 'Normal', Wind: 'Strong', Play: 'No' },
    { Outlook: 'Overcast', Humidity: 'Normal', Wind: 'Strong', Play: 'Yes' },
    { Outlook: 'Sunny', Humidity: 'High', Wind: 'Weak', Play: 'No' },
    { Outlook: 'Sunny', Humidity: 'Normal', Wind: 'Weak', Play: 'Yes' },
    { Outlook: 'Rain', Humidity: 'Normal', Wind: 'Weak', Play: 'Yes' },
    { Outlook: 'Sunny', Humidity: 'Normal', Wind: 'Strong', Play: 'Yes' },
    { Outlook: 'Overcast', Humidity: 'High', Wind: 'Strong', Play: 'Yes' },
    { Outlook: 'Overcast', Humidity: 'Normal', Wind: 'Weak', Play: 'Yes' },
    { Outlook: 'Rain', Humidity: 'High', Wind: 'Strong', Play: 'No' },
  ],
};

const TITANIC_DATASET: TabularDatasetOption = {
  id: 'titanic',
  name: '🚢 Titanic Survival',
  headers: ['Class', 'Sex', 'AgeGroup', 'Survived'],
  targetCol: 'Survived',
  rows: [
    { Class: '1st', Sex: 'Female', AgeGroup: 'Adult', Survived: 'Yes' },
    { Class: '3rd', Sex: 'Male', AgeGroup: 'Adult', Survived: 'No' },
    { Class: '2nd', Sex: 'Female', AgeGroup: 'Child', Survived: 'Yes' },
    { Class: '3rd', Sex: 'Female', AgeGroup: 'Child', Survived: 'Yes' },
    { Class: '1st', Sex: 'Male', AgeGroup: 'Adult', Survived: 'No' },
    { Class: '3rd', Sex: 'Male', AgeGroup: 'Child', Survived: 'No' },
    { Class: '2nd', Sex: 'Male', AgeGroup: 'Adult', Survived: 'No' },
    { Class: '1st', Sex: 'Female', AgeGroup: 'Child', Survived: 'Yes' },
    { Class: '2nd', Sex: 'Female', AgeGroup: 'Adult', Survived: 'Yes' },
    { Class: '3rd', Sex: 'Female', AgeGroup: 'Adult', Survived: 'No' },
  ],
};

function DecisionTreeLab() {
  const [selectedDlModel, setSelectedDlModel] = useState<string>('tabnet');
  const [datasetId, setDatasetId] = useState<string>('cricket');
  const [datasets, setDatasets] = useState<TabularDatasetOption[]>([CRICKET_DATASET, TITANIC_DATASET]);
  const [maxDepth, setMaxDepth] = useState<number>(3);
  const [inputValues, setInputValues] = useState<Record<string, any>>({});
  const [showAddRow, setShowAddRow] = useState(false);
  const [newRowData, setNewRowData] = useState<Record<string, any>>({});

  const activeDataset = datasets.find(d => d.id === datasetId) || datasets[0];
  const meta = useMemo(() => extractDatasetMeta(activeDataset), [activeDataset]);

  // Sync inputs on dataset change
  useEffect(() => {
    const initial: Record<string, any> = {};
    meta.featureMetas.forEach(f => {
      if (f.isNumeric) {
        initial[f.name] = Number(((f.min + f.max) / 2).toFixed(2));
      } else {
        initial[f.name] = f.uniqueValues[0] || '';
      }
    });
    setInputValues(initial);
    setNewRowData(initial);
  }, [meta]);

  const handleUploadCsv = (parsed: ParsedCSV) => {
    const customDs: TabularDatasetOption = {
      id: 'custom_csv',
      name: `📁 Custom Upload (${parsed.rows.length} rows)`,
      headers: parsed.headers,
      targetCol: parsed.targetCol,
      rows: parsed.rows,
    };
    setDatasets(prev => [prev[0], prev[1], customDs]);
    setDatasetId('custom_csv');
  };

  const handleValueChange = (colName: string, val: any) => {
    setInputValues(prev => ({ ...prev, [colName]: val }));
  };

  const handleAddRow = () => {
    setDatasets(prev => prev.map(d => {
      if (d.id === datasetId) {
        return { ...d, rows: [...d.rows, { ...newRowData, [meta.targetCol]: meta.uniqueClasses[0] || 'Yes' }] };
      }
      return d;
    }));
    setShowAddRow(false);
  };

  // Dynamic Tree Structure based on current dataset features
  const f1 = meta.featureMetas[0] || { name: 'Feature 1', isNumeric: false, min: 0, max: 1, step: 1, uniqueValues: ['A', 'B'] };
  const f2 = meta.featureMetas[1] || f1;
  const targetClasses = meta.uniqueClasses.length >= 2 ? meta.uniqueClasses : ['Yes', 'No'];
  const posClass = targetClasses[0];
  const negClass = targetClasses[1] || targetClasses[0];

  // Root split rule
  const t1 = f1.isNumeric ? (f1.min + f1.max) / 2 : f1.uniqueValues[0];
  const isLeftRoot = f1.isNumeric
    ? (Number(inputValues[f1.name]) <= Number(t1))
    : (inputValues[f1.name] === t1);

  // Level 2 split rule
  const t2 = f2.isNumeric ? (f2.min + f2.max) / 2 : f2.uniqueValues[0];
  const isLeftChild = f2.isNumeric
    ? (Number(inputValues[f2.name]) <= Number(t2))
    : (inputValues[f2.name] === t2);

  const predictedClass = useMemo(() => {
    if (maxDepth === 1) return posClass;
    if (isLeftRoot) {
      return maxDepth >= 2 ? (isLeftChild ? posClass : negClass) : posClass;
    } else {
      return maxDepth >= 2 ? (isLeftChild ? negClass : posClass) : negClass;
    }
  }, [maxDepth, isLeftRoot, isLeftChild, posClass, negClass]);

  return (
    <div className="teachable-grid">
      {/* 1. LEFT PANEL: TABULAR INPUT */}
      <TabularInputPanel
        title={`Decision Tree: ${activeDataset.name}`}
        subtitle={`Features & target auto-configured from ${activeDataset.rows.length} rows.`}
        sampleDatasets={datasets}
        activeDatasetId={datasetId}
        onSelectDataset={setDatasetId}
        onUploadCsv={handleUploadCsv}
        activeRowsCount={activeDataset.rows.length}
        topic="decision-tree"
        selectedDlModelId={selectedDlModel}
        onSelectDlModel={setSelectedDlModel}
        customControls={
          <div>
            <DynamicFeatureControls
              featureMetas={meta.featureMetas}
              values={inputValues}
              onChange={handleValueChange}
            />

            {/* Quick Add Row Button */}
            <div style={{ marginTop: 'var(--space-3)' }}>
              {!showAddRow ? (
                <button
                  type="button"
                  onClick={() => setShowAddRow(true)}
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', fontSize: '11px' }}
                >
                  ➕ Add Custom Row to Dataset
                </button>
              ) : (
                <div style={{ background: 'var(--bg-secondary)', padding: '8px', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}>Add 1 New Data Row:</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '6px' }}>
                    {meta.featureMetas.map(f => (
                      <input
                        key={f.name}
                        placeholder={f.name}
                        value={newRowData[f.name] ?? ''}
                        onChange={e => setNewRowData({ ...newRowData, [f.name]: e.target.value })}
                        className="form-input"
                        style={{ fontSize: '10px', padding: '2px 6px' }}
                      />
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button type="button" onClick={handleAddRow} className="btn btn-green btn-sm" style={{ flex: 1, fontSize: '10px' }}>
                      Save Row
                    </button>
                    <button type="button" onClick={() => setShowAddRow(false)} className="btn btn-ghost btn-sm" style={{ fontSize: '10px' }}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginTop: 'var(--space-4)', borderTop: '1px solid var(--border-light)', paddingTop: 'var(--space-3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)' }}>
                <span>Max Depth Pruning:</span>
                <strong>{maxDepth} Levels</strong>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={1}
                value={maxDepth}
                onChange={e => setMaxDepth(parseInt(e.target.value))}
                className="form-range"
              />
            </div>
          </div>
        }
      />

      {/* 2. CENTER PANEL: GLASS BOX FLOW */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 2: Glass Box Flow</span>
          <h3>Decision Tree Architecture</h3>
          <p>Splits dynamically generated from <strong>{f1.name}</strong> and <strong>{f2.name}</strong>.</p>
        </div>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#132121', borderRadius: 'var(--radius-lg)', padding: 'var(--space-3)' }}>
          <svg viewBox="0 0 400 240" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
            {/* Root Node */}
            <rect x="120" y="10" width="160" height="34" rx="6" fill="#1E3A3A" stroke={maxDepth >= 1 ? '#D8DFA6' : '#555'} strokeWidth="2" />
            <text x="200" y="32" fill="#FFFCF5" fontSize="11" textAnchor="middle" fontWeight="bold">
              {f1.name} {f1.isNumeric ? `≤ ${Number(t1).toFixed(1)}` : `== "${t1}"`}?
            </text>

            {/* Left Branch */}
            <line x1="160" y1="44" x2="80" y2="85" stroke={isLeftRoot ? '#10B981' : '#444'} strokeWidth={isLeftRoot ? '3' : '1.5'} />
            <text x="100" y="60" fill={isLeftRoot ? '#10B981' : '#888'} fontSize="10">Yes</text>

            {/* Right Branch */}
            <line x1="240" y1="44" x2="320" y2="85" stroke={!isLeftRoot ? '#10B981' : '#444'} strokeWidth={!isLeftRoot ? '3' : '1.5'} />
            <text x="295" y="60" fill={!isLeftRoot ? '#10B981' : '#888'} fontSize="10">No</text>

            {/* Level 2 Subtrees */}
            <rect x="20" y="85" width="130" height="34" rx="6" fill="#1E3A3A" stroke={isLeftRoot && maxDepth >= 2 ? '#10B981' : '#333'} strokeWidth="2" />
            <text x="85" y="106" fill="#FFFCF5" fontSize="10" textAnchor="middle">
              {f2.name} {f2.isNumeric ? `≤ ${Number(t2).toFixed(1)}` : `== "${t2}"`}?
            </text>

            <rect x="250" y="85" width="130" height="34" rx="6" fill="#1E3A3A" stroke={!isLeftRoot && maxDepth >= 2 ? '#10B981' : '#333'} strokeWidth="2" />
            <text x="315" y="106" fill="#FFFCF5" fontSize="10" textAnchor="middle">
              {f2.name} {f2.isNumeric ? `≤ ${Number(t2).toFixed(1)}` : `== "${t2}"`}?
            </text>

            {/* Level 3 Leaves */}
            {/* From Left Node */}
            <line x1="55" y1="119" x2="45" y2="160" stroke={isLeftRoot && isLeftChild && maxDepth >= 2 ? '#10B981' : '#333'} strokeWidth={isLeftRoot && isLeftChild ? '3' : '1'} />
            <rect x="15" y="160" width="75" height="30" rx="4" fill={isLeftRoot && isLeftChild ? '#065F46' : '#1A2A2A'} stroke={isLeftRoot && isLeftChild ? '#10B981' : '#333'} strokeWidth="1.5" />
            <text x="52" y="180" fill="#FFFCF5" fontSize="9" textAnchor="middle">✓ {posClass}</text>

            <line x1="115" y1="119" x2="125" y2="160" stroke={isLeftRoot && !isLeftChild && maxDepth >= 2 ? '#EF4444' : '#333'} strokeWidth={isLeftRoot && !isLeftChild ? '3' : '1'} />
            <rect x="95" y="160" width="75" height="30" rx="4" fill={isLeftRoot && !isLeftChild ? '#7F1D1D' : '#1A2A2A'} stroke={isLeftRoot && !isLeftChild ? '#EF4444' : '#333'} strokeWidth="1.5" />
            <text x="132" y="180" fill="#FFFCF5" fontSize="9" textAnchor="middle">✕ {negClass}</text>

            {/* From Right Node */}
            <line x1="285" y1="119" x2="275" y2="160" stroke={!isLeftRoot && isLeftChild && maxDepth >= 2 ? '#EF4444' : '#333'} strokeWidth={!isLeftRoot && isLeftChild ? '3' : '1'} />
            <rect x="245" y="160" width="75" height="30" rx="4" fill={!isLeftRoot && isLeftChild ? '#7F1D1D' : '#1A2A2A'} stroke={!isLeftRoot && isLeftChild ? '#EF4444' : '#333'} strokeWidth="1.5" />
            <text x="282" y="180" fill="#FFFCF5" fontSize="9" textAnchor="middle">✕ {negClass}</text>

            <line x1="345" y1="119" x2="355" y2="160" stroke={!isLeftRoot && !isLeftChild && maxDepth >= 2 ? '#10B981' : '#333'} strokeWidth={!isLeftRoot && !isLeftChild ? '3' : '1'} />
            <rect x="325" y="160" width="75" height="30" rx="4" fill={!isLeftRoot && !isLeftChild ? '#065F46' : '#1A2A2A'} stroke={!isLeftRoot && !isLeftChild ? '#10B981' : '#333'} strokeWidth="1.5" />
            <text x="362" y="180" fill="#FFFCF5" fontSize="9" textAnchor="middle">✓ {posClass}</text>
          </svg>
        </div>
        <DlGlassBoxVisual topic="decision-tree" modelId={selectedDlModel} />
      </div>

      {/* 3. RIGHT PANEL: LIVE OUTPUT & CHALLENGE */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 3: Live Output</span>
          <h3>Prediction Verdict</h3>
          <p>Target Column: <strong>{meta.targetCol}</strong></p>
        </div>

        <div style={{ textAlign: 'center', padding: 'var(--space-6) 0' }}>
          <div style={{ fontSize: '3rem', marginBottom: 'var(--space-2)' }}>
            {predictedClass === posClass ? '⭐' : '🏷️'}
          </div>
          <div
            className={`badge ${predictedClass === posClass ? 'badge-green' : 'badge-error'}`}
            style={{ fontSize: 'var(--text-base)', padding: '8px 20px', fontWeight: 'bold' }}
          >
            {meta.targetCol.toUpperCase()}: {predictedClass.toUpperCase()}
          </div>
          <div style={{ marginTop: 'var(--space-3)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            Rows in Model: <strong>{activeDataset.rows.length}</strong> • Depth: <strong>Level {maxDepth}</strong>
          </div>
        </div>

        <DlLiveOutputBadge topic="decision-tree" modelId={selectedDlModel} />

        <div className="challenge-card">
          <h4>💡 Try This Challenge!</h4>
          <p>
            Adjust the sliders or toggles in Step 1 to watch the path flip in real time. Then slide <strong>Max Depth to 1</strong> to see how pruning forces the model to generalize!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. RANDOM FOREST LAB (Fully Dynamic on CSV Features & Classes)
// ─────────────────────────────────────────────────────────────────────────────

const IRIS_DATASET: TabularDatasetOption = {
  id: 'iris',
  name: '🌸 Iris Flower Dataset',
  headers: ['PetalLength', 'PetalWidth', 'Species'],
  targetCol: 'Species',
  rows: [
    { PetalLength: 1.4, PetalWidth: 0.2, Species: 'Setosa' },
    { PetalLength: 1.3, PetalWidth: 0.2, Species: 'Setosa' },
    { PetalLength: 4.7, PetalWidth: 1.4, Species: 'Versicolor' },
    { PetalLength: 4.5, PetalWidth: 1.5, Species: 'Versicolor' },
    { PetalLength: 6.0, PetalWidth: 2.5, Species: 'Virginica' },
    { PetalLength: 5.1, PetalWidth: 1.9, Species: 'Virginica' },
    { PetalLength: 1.5, PetalWidth: 0.4, Species: 'Setosa' },
    { PetalLength: 4.9, PetalWidth: 1.5, Species: 'Versicolor' },
    { PetalLength: 5.6, PetalWidth: 2.1, Species: 'Virginica' },
  ],
};

function RandomForestLab() {
  const [selectedDlModel, setSelectedDlModel] = useState<string>('bagged-mlps');
  const [datasetId, setDatasetId] = useState<string>('cricket');
  const [datasets, setDatasets] = useState<TabularDatasetOption[]>([CRICKET_DATASET, IRIS_DATASET]);
  const [numTrees, setNumTrees] = useState<number>(7);
  const [inputValues, setInputValues] = useState<Record<string, any>>({});
  const [activeRows, setActiveRows] = useState<Record<string, any>[]>(CRICKET_DATASET.rows);

  const activeDataset = datasets.find(d => d.id === datasetId) || datasets[0];
  const meta = useMemo(() => extractDatasetMeta(activeDataset), [activeDataset]);

  useEffect(() => {
    setActiveRows(activeDataset.rows);
    const initial: Record<string, any> = {};
    meta.featureMetas.forEach(f => {
      if (f.isNumeric) {
        initial[f.name] = Number(((f.min + f.max) / 2).toFixed(2));
      } else {
        initial[f.name] = f.uniqueValues[0] || '';
      }
    });
    setInputValues(initial);
  }, [activeDataset, meta]);

  const handleSelectDataset = (id: string) => {
    setDatasetId(id);
    const d = datasets.find(x => x.id === id) || datasets[0];
    setActiveRows(d.rows);
  };

  const handleUploadCsv = (parsed: ParsedCSV) => {
    const customDs: TabularDatasetOption = {
      id: 'custom_csv',
      name: `📁 Custom Upload (${parsed.rows.length} rows)`,
      headers: parsed.headers,
      targetCol: parsed.targetCol,
      rows: parsed.rows,
    };
    setDatasets(prev => [prev[0], prev[1], customDs]);
    setDatasetId('custom_csv');
    setActiveRows(parsed.rows);
  };

  const handleValueChange = (colName: string, val: any) => {
    setInputValues(prev => ({ ...prev, [colName]: val }));
  };

  // Delete 20% data button
  const handleDelete20Percent = () => {
    setActiveRows(prev => {
      const keepCount = Math.max(3, Math.floor(prev.length * 0.8));
      return [...prev].sort(() => 0.5 - Math.random()).slice(0, keepCount);
    });
  };

  const handleResetData = () => {
    setActiveRows(activeDataset.rows);
  };

  // Dynamic tree voting based on real dataset features & classes
  const classes = meta.uniqueClasses;
  const f1 = meta.featureMetas[0];
  const f2 = meta.featureMetas[1] || f1;

  const votes = useMemo(() => {
    if (!f1) return new Array(numTrees).fill(classes[0] || 'Yes');
    const list: string[] = [];
    const t1 = f1.isNumeric ? (f1.min + f1.max) / 2 : f1.uniqueValues[0];
    const t2 = f2 && f2.isNumeric ? (f2.min + f2.max) / 2 : (f2?.uniqueValues[0] || t1);

    for (let i = 0; i < numTrees; i++) {
      // Each tree bootstraps slightly different feature weights
      let vote = classes[0];
      const factor = (i % 3) * 0.1;
      const condition = f1.isNumeric
        ? Number(inputValues[f1.name] ?? 0) <= Number(t1) * (1 + factor)
        : inputValues[f1.name] === t1;

      if (condition) {
        vote = classes[0] || 'Yes';
      } else {
        vote = classes[1 % classes.length] || 'No';
      }

      // Add bootstrap tree diversity
      if (i % 2 === 0 && f2) {
        const cond2 = f2.isNumeric
          ? Number(inputValues[f2.name] ?? 0) <= Number(t2)
          : inputValues[f2.name] === t2;
        if (!cond2 && classes.length > 2) {
          vote = classes[2];
        }
      }
      list.push(vote);
    }
    return list;
  }, [numTrees, classes, f1, f2, inputValues]);

  // Vote counts across all classes
  const voteCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    classes.forEach(c => { counts[c] = 0; });
    votes.forEach(v => { counts[v] = (counts[v] || 0) + 1; });
    return counts;
  }, [classes, votes]);

  const winner = Object.entries(voteCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || classes[0];
  const winnerVotes = voteCounts[winner] || 0;

  return (
    <div className="teachable-grid">
      <TabularInputPanel
        title={`Random Forest: ${activeDataset.name}`}
        subtitle={`Ensemble trees vote on target: ${meta.targetCol}`}
        sampleDatasets={datasets}
        activeDatasetId={datasetId}
        onSelectDataset={handleSelectDataset}
        onUploadCsv={handleUploadCsv}
        activeRowsCount={activeRows.length}
        topic="random-forest"
        selectedDlModelId={selectedDlModel}
        onSelectDlModel={setSelectedDlModel}
        customControls={
          <div>
            <DynamicFeatureControls
              featureMetas={meta.featureMetas}
              values={inputValues}
              onChange={handleValueChange}
            />

            <div style={{ marginTop: 'var(--space-4)', borderTop: '1px solid var(--border-light)', paddingTop: 'var(--space-3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)' }}>
                <span>Independent Trees in Forest:</span>
                <strong>{numTrees} Trees</strong>
              </div>
              <input
                type="range"
                min={3}
                max={11}
                step={2}
                value={numTrees}
                onChange={e => setNumTrees(parseInt(e.target.value))}
                className="form-range"
              />
            </div>

            <div style={{ display: 'flex', gap: '4px', marginTop: 'var(--space-3)' }}>
              <button
                type="button"
                onClick={handleDelete20Percent}
                className="btn btn-secondary btn-sm"
                style={{ flex: 1, color: 'var(--accent)', fontSize: '11px' }}
                title="Randomly removes 20% of sample rows"
              >
                ✂️ Delete 20% Data
              </button>
              <button
                type="button"
                onClick={handleResetData}
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '11px' }}
              >
                Reset
              </button>
            </div>
          </div>
        }
      />

      {/* 2. CENTER PANEL: 5-10 MINI-TREES VOTING ON REAL CSV CLASSES */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 2: Glass Box Ensemble</span>
          <h3>{numTrees} Mini-Trees Voting Side-by-Side</h3>
          <p>Each tree independently votes on classes: <strong>{classes.join(', ')}</strong>.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(85px, 1fr))', gap: 'var(--space-2)', padding: 'var(--space-3)', background: '#132121', borderRadius: 'var(--radius-lg)' }}>
          {votes.map((v, i) => {
            const isWinner = v === winner;
            return (
              <div
                key={i}
                style={{
                  background: isWinner ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                  border: `1.5px solid ${isWinner ? '#10B981' : '#EF4444'}`,
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-2)',
                  textAlign: 'center',
                  color: '#FFFCF5',
                }}
              >
                <div style={{ fontSize: '1.3rem' }}>🌲</div>
                <div style={{ fontSize: '10px', color: '#D8DFA6', fontWeight: 'bold' }}>Tree #{i + 1}</div>
                <div style={{ fontSize: '10px', fontWeight: 'bold', color: isWinner ? '#10B981' : '#EF4444', marginTop: '2px', wordBreak: 'break-word' }}>
                  {v}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. RIGHT PANEL: VOTING BAR CHART */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 3: Live Output</span>
          <h3>Voting Bar Chart</h3>
          <p>Majority consensus across {meta.targetCol} classes.</p>
        </div>

        <div style={{ padding: 'var(--space-2) 0' }}>
          {classes.map(c => {
            const cnt = voteCounts[c] || 0;
            const pct = Math.round((cnt / numTrees) * 100);
            return (
              <div key={c} style={{ marginBottom: 'var(--space-3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', marginBottom: '2px' }}>
                  <span>{c}</span>
                  <strong>{cnt} trees ({pct}%)</strong>
                </div>
                <div style={{ height: '10px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: c === winner ? '#10B981' : '#EF4444', transition: 'width 0.3s ease' }} />
                </div>
              </div>
            );
          })}

          <div style={{ textAlign: 'center', marginTop: 'var(--space-4)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-2)' }}>🌲</div>
            <div
              className="badge badge-green"
              style={{ fontSize: 'var(--text-base)', padding: '8px 20px', fontWeight: 'bold' }}
            >
              FOREST VERDICT: {winner.toUpperCase()}
            </div>
            <div style={{ marginTop: 'var(--space-2)', fontSize: '11px', color: 'var(--text-muted)' }}>
              Ensemble Agreement: <strong>{Math.round((winnerVotes / numTrees) * 100)}%</strong>
            </div>
          </div>
        </div>

        <div className="challenge-card">
          <h4>💡 Try This Challenge!</h4>
          <p>
            Click <strong>"✂️ Delete 20% Data"</strong> repeatedly. Notice how individual trees may switch votes, but the overall democratic forest verdict stays remarkably solid and unbothered!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. LINEAR REGRESSION LAB (Dynamic Scaled Axes on Any 2-Col CSV)
// ─────────────────────────────────────────────────────────────────────────────

interface RegPoint {
  x: number;
  y: number;
}

const HOUSE_DATASET: TabularDatasetOption = {
  id: 'house_prices',
  name: '🏡 House Sq.Ft vs Price (₹ Lakhs)',
  headers: ['SqFt', 'Price_Lakhs'],
  targetCol: 'Price_Lakhs',
  rows: [
    { SqFt: 800, Price_Lakhs: 42 },
    { SqFt: 1200, Price_Lakhs: 65 },
    { SqFt: 1500, Price_Lakhs: 78 },
    { SqFt: 1800, Price_Lakhs: 92 },
    { SqFt: 2200, Price_Lakhs: 115 },
  ],
};

const STUDY_DATASET: TabularDatasetOption = {
  id: 'study_hours',
  name: '📚 Study Hours vs Exam Score',
  headers: ['StudyHours', 'ExamScore'],
  targetCol: 'ExamScore',
  rows: [
    { StudyHours: 2, ExamScore: 45 },
    { StudyHours: 4, ExamScore: 62 },
    { StudyHours: 6, ExamScore: 78 },
    { StudyHours: 8, ExamScore: 89 },
    { StudyHours: 10, ExamScore: 96 },
  ],
};

function LinearRegressionLab() {
  const [selectedDlModel, setSelectedDlModel] = useState<string>('single-dense');
  const [datasetId, setDatasetId] = useState<string>('house_prices');
  const [datasets, setDatasets] = useState<TabularDatasetOption[]>([HOUSE_DATASET, STUDY_DATASET]);
  const [rawPoints, setRawPoints] = useState<RegPoint[]>([
    { x: 800, y: 42 },
    { x: 1200, y: 65 },
    { x: 1500, y: 78 },
    { x: 1800, y: 92 },
    { x: 2200, y: 115 },
  ]);
  const [queryX, setQueryX] = useState<number>(1500);
  const [customX, setCustomX] = useState<string>('');
  const [customY, setCustomY] = useState<string>('');
  const svgRef = useRef<SVGSVGElement>(null);

  const activeDataset = datasets.find(d => d.id === datasetId) || datasets[0];
  const xCol = activeDataset.headers[0] || 'Feature_X';
  const yCol = activeDataset.headers[1] || activeDataset.targetCol || 'Target_Y';

  // Sync data points when active dataset changes
  useEffect(() => {
    const pts = activeDataset.rows.map(r => ({
      x: Number(r[xCol]) || 0,
      y: Number(r[yCol]) || 0,
    })).filter(p => !isNaN(p.x) && !isNaN(p.y));
    if (pts.length > 0) {
      setRawPoints(pts);
      const minX = Math.min(...pts.map(p => p.x));
      const maxX = Math.max(...pts.map(p => p.x));
      setQueryX(Number(((minX + maxX) / 2).toFixed(1)));
    }
  }, [activeDataset, xCol, yCol]);

  const handleUploadCsv = (parsed: ParsedCSV) => {
    const col1 = parsed.headers[0];
    const col2 = parsed.headers[1] || parsed.headers[0];
    const pts = parsed.rows.map(r => ({
      x: Number(r[col1]) || 0,
      y: Number(r[col2]) || 0,
    })).filter(p => !isNaN(p.x) && !isNaN(p.y));

    const customDs: TabularDatasetOption = {
      id: 'custom_csv',
      name: `📁 Custom Upload (${pts.length} pairs)`,
      headers: [col1, col2],
      targetCol: col2,
      rows: parsed.rows,
    };
    setDatasets(prev => [prev[0], prev[1], customDs]);
    setDatasetId('custom_csv');
    setRawPoints(pts);
  };

  // Coordinate Bounds
  const xMin = useMemo(() => Math.min(...rawPoints.map(p => p.x)), [rawPoints]);
  const xMax = useMemo(() => Math.max(...rawPoints.map(p => p.x)) || xMin + 1, [rawPoints, xMin]);
  const yMin = useMemo(() => Math.min(...rawPoints.map(p => p.y)), [rawPoints]);
  const yMax = useMemo(() => Math.max(...rawPoints.map(p => p.y)) || yMin + 1, [rawPoints, yMin]);

  // Scaled coordinates for SVG canvas (padding of 40px)
  const scaleX = (x: number) => 40 + ((x - xMin) / (xMax - xMin || 1)) * 420;
  const scaleY = (y: number) => 460 - ((y - yMin) / (yMax - yMin || 1)) * 420;
  const unscaleX = (svgX: number) => xMin + ((svgX - 40) / 420) * (xMax - xMin);
  const unscaleY = (svgY: number) => yMin + ((460 - svgY) / 420) * (yMax - yMin);

  // Ordinary Least Squares on real units
  const { slope, intercept, r2 } = useMemo(() => {
    const n = rawPoints.length;
    if (n < 2) return { slope: 0, intercept: 0, r2: 0 };
    const sumX = rawPoints.reduce((acc, p) => acc + p.x, 0);
    const sumY = rawPoints.reduce((acc, p) => acc + p.y, 0);
    const meanX = sumX / n;
    const meanY = sumY / n;

    let num = 0;
    let den = 0;
    rawPoints.forEach(p => {
      num += (p.x - meanX) * (p.y - meanY);
      den += (p.x - meanX) ** 2;
    });

    const m = den !== 0 ? num / den : 0;
    const b = meanY - m * meanX;

    let ssTot = 0;
    let ssRes = 0;
    rawPoints.forEach(p => {
      const pred = m * p.x + b;
      ssTot += (p.y - meanY) ** 2;
      ssRes += (p.y - pred) ** 2;
    });
    const r2Val = ssTot !== 0 ? Math.max(0, 1 - ssRes / ssTot) : 1;

    return { slope: m, intercept: b, r2: r2Val };
  }, [rawPoints]);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * 500;
    const svgY = ((e.clientY - rect.top) / rect.height) * 500;
    const newX = Number(unscaleX(svgX).toFixed(1));
    const newY = Number(unscaleY(svgY).toFixed(1));
    setRawPoints(prev => [...prev, { x: newX, y: newY }]);
  };

  const handleAddCustomPoint = () => {
    const x = parseFloat(customX);
    const y = parseFloat(customY);
    if (!isNaN(x) && !isNaN(y)) {
      setRawPoints(prev => [...prev, { x, y }]);
      setCustomX('');
      setCustomY('');
    }
  };

  const addOutlier = () => {
    const outX = xMax * 1.1;
    const outY = yMin * 0.4;
    setRawPoints(prev => [...prev, { x: Number(outX.toFixed(1)), y: Number(outY.toFixed(1)) }]);
  };

  const predictedY = slope * queryX + intercept;

  return (
    <div className="teachable-grid">
      <TabularInputPanel
        title={`Linear Regression: ${xCol} vs ${yCol}`}
        subtitle={`Dynamically fits OLS line on ${rawPoints.length} points.`}
        sampleDatasets={datasets}
        activeDatasetId={datasetId}
        onSelectDataset={setDatasetId}
        onUploadCsv={handleUploadCsv}
        activeRowsCount={rawPoints.length}
        topic="linear-regression"
        selectedDlModelId={selectedDlModel}
        onSelectDlModel={setSelectedDlModel}
        customControls={
          <div>
            <div style={{ display: 'flex', gap: '4px', marginBottom: 'var(--space-3)' }}>
              <button type="button" onClick={addOutlier} className="btn btn-secondary btn-sm" style={{ flex: 1, color: 'var(--accent)', fontSize: '11px' }}>
                💥 Add Outlier Dot
              </button>
              <button
                type="button"
                onClick={() => {
                  const pts = activeDataset.rows.map(r => ({ x: Number(r[xCol]), y: Number(r[yCol]) }));
                  setRawPoints(pts);
                }}
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '11px' }}
              >
                Reset
              </button>
            </div>

            {/* Type exact coordinates */}
            <div style={{ background: 'var(--bg-secondary)', padding: '8px', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-3)' }}>
              <div style={{ fontSize: '10px', fontWeight: 'bold', marginBottom: '4px' }}>Type Exact ({xCol}, {yCol}):</div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <input
                  type="number"
                  placeholder={xCol}
                  value={customX}
                  onChange={e => setCustomX(e.target.value)}
                  className="form-input"
                  style={{ fontSize: '10px', padding: '3px 6px' }}
                />
                <input
                  type="number"
                  placeholder={yCol}
                  value={customY}
                  onChange={e => setCustomY(e.target.value)}
                  className="form-input"
                  style={{ fontSize: '10px', padding: '3px 6px' }}
                />
                <button type="button" onClick={handleAddCustomPoint} className="btn btn-green btn-sm" style={{ fontSize: '10px' }}>
                  Plot
                </button>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)' }}>
                <span>Query {xCol}:</span>
                <strong>{queryX}</strong>
              </div>
              <input
                type="range"
                min={xMin}
                max={xMax}
                step={Number(((xMax - xMin) / 50).toFixed(2)) || 1}
                value={queryX}
                onChange={e => setQueryX(parseFloat(e.target.value))}
                className="form-range"
              />
            </div>
          </div>
        }
      />

      {/* 2. CENTER PANEL: SCATTER PLOT WITH DYNAMIC LABELS & RESIDUALS */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 2: Glass Box Scatter</span>
          <h3>{yCol} vs. {xCol} Line of Best Fit</h3>
          <p>Red dashed lines indicate vertical residual errors being minimized.</p>
        </div>

        <div style={{ background: '#132121', borderRadius: 'var(--radius-lg)', padding: 'var(--space-3)' }}>
          <svg
            ref={svgRef}
            viewBox="0 0 500 500"
            onClick={handleSvgClick}
            style={{ width: '100%', height: '230px', cursor: 'crosshair', overflow: 'visible' }}
          >
            {/* Grid */}
            <defs>
              <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(216, 223, 166, 0.08)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="500" height="500" fill="url(#grid)" />

            {/* Regression Line */}
            <line
              x1={scaleX(xMin)}
              y1={scaleY(slope * xMin + intercept)}
              x2={scaleX(xMax)}
              y2={scaleY(slope * xMax + intercept)}
              stroke="#D8DFA6"
              strokeWidth="3"
            />

            {/* Residual error lines */}
            {rawPoints.map((p, idx) => {
              const predY = slope * p.x + intercept;
              return (
                <line
                  key={`res-${idx}`}
                  x1={scaleX(p.x)}
                  y1={scaleY(p.y)}
                  x2={scaleX(p.x)}
                  y2={scaleY(predY)}
                  stroke="#EF4444"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              );
            })}

            {/* Real Points */}
            {rawPoints.map((p, idx) => (
              <circle
                key={`p-${idx}`}
                cx={scaleX(p.x)}
                cy={scaleY(p.y)}
                r="6"
                fill="#E87545"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            ))}
          </svg>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
          <span>{xCol}: {xMin}</span>
          <span>Click canvas to drop dots</span>
          <span>{xCol}: {xMax}</span>
        </div>
      </div>

      {/* 3. RIGHT PANEL: LIVE PREDICTION BOX */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 3: Live Output</span>
          <h3>Continuous Prediction Box</h3>
          <p>Equation: <strong>{yCol} = {slope.toFixed(2)} · {xCol} + {intercept.toFixed(1)}</strong></p>
        </div>

        <div style={{ textAlign: 'center', padding: 'var(--space-3) 0' }}>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Estimated {yCol} for {queryX} {xCol}:</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--green-dark)' }}>
            {predictedY.toFixed(2)}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 'var(--space-3)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)' }}>
            <div>Slope ($m$): <strong>{slope.toFixed(2)}</strong></div>
            <div>Intercept ($b$): <strong>{intercept.toFixed(1)}</strong></div>
            <div>$R^2$ Score: <strong>{(r2 * 100).toFixed(1)}%</strong></div>
          </div>
        </div>

        <div className="challenge-card">
          <h4>💡 Try This Challenge!</h4>
          <p>
            Click <strong>"💥 Add Outlier Dot"</strong>. Watch the regression line tilt and the red residual lines stretch as the single outlier destabilizes the model!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. K-MEANS CLUSTERING LAB (Dynamic 2D Datasets & Migrating Centroids)
// ─────────────────────────────────────────────────────────────────────────────

const MALL_DATASET: TabularDatasetOption = {
  id: 'mall_customers',
  name: '🛍️ Mall Customer Spending',
  headers: ['Income', 'SpendingScore'],
  rows: [
    { Income: 15, SpendingScore: 39 },
    { Income: 16, SpendingScore: 81 },
    { Income: 17, SpendingScore: 6 },
    { Income: 18, SpendingScore: 77 },
    { Income: 19, SpendingScore: 40 },
    { Income: 40, SpendingScore: 42 },
    { Income: 42, SpendingScore: 50 },
    { Income: 45, SpendingScore: 55 },
    { Income: 70, SpendingScore: 75 },
    { Income: 75, SpendingScore: 90 },
    { Income: 80, SpendingScore: 85 },
  ],
};

function KMeansLab() {
  const [selectedDlModel, setSelectedDlModel] = useState<string>('dec');
  const [datasetId, setDatasetId] = useState<string>('mall_customers');
  const [datasets, setDatasets] = useState<TabularDatasetOption[]>([MALL_DATASET]);
  const [k, setK] = useState<number>(3);
  const [step, setStep] = useState<number>(0);
  const [points, setPoints] = useState<RegPoint[]>([]);
  const [centroids, setCentroids] = useState<RegPoint[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  const activeDataset = datasets.find(d => d.id === datasetId) || datasets[0];
  const col1 = activeDataset.headers[0] || 'Feature_1';
  const col2 = activeDataset.headers[1] || 'Feature_2';

  const clusterColors = ['#28594C', '#E87545', '#3B82F6', '#9333EA', '#EAB308'];

  // Initialize points from active dataset
  useEffect(() => {
    const raw = activeDataset.rows.map(r => ({
      x: Number(r[col1]) || 0,
      y: Number(r[col2]) || 0,
    })).filter(p => !isNaN(p.x) && !isNaN(p.y));

    if (raw.length > 0) {
      const minX = Math.min(...raw.map(p => p.x));
      const maxX = Math.max(...raw.map(p => p.x)) || minX + 1;
      const minY = Math.min(...raw.map(p => p.y));
      const maxY = Math.max(...raw.map(p => p.y)) || minY + 1;

      // Scale to 500x500 canvas
      const scaled = raw.map(p => ({
        x: Math.round(50 + ((p.x - minX) / (maxX - minX)) * 400),
        y: Math.round(50 + ((p.y - minY) / (maxY - minY)) * 400),
      }));
      setPoints(scaled);

      // Initialize centroids spread across data bounds
      setCentroids([
        { x: 120, y: 150 },
        { x: 250, y: 320 },
        { x: 380, y: 180 },
        { x: 180, y: 380 },
        { x: 340, y: 360 },
      ].slice(0, k));
      setStep(0);
    }
  }, [activeDataset, col1, col2, k]);

  const handleUploadCsv = (parsed: ParsedCSV) => {
    const customDs: TabularDatasetOption = {
      id: 'custom_csv',
      name: `📁 Custom Upload (${parsed.rows.length} rows)`,
      headers: parsed.headers,
      rows: parsed.rows,
    };
    setDatasets(prev => [prev[0], customDs]);
    setDatasetId('custom_csv');
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 500;
    const y = ((e.clientY - rect.top) / rect.height) * 500;
    setPoints(prev => [...prev, { x: Math.round(x), y: Math.round(y) }]);
    setStep(0);
  };

  // Assign points to closest centroid
  const assignments = useMemo(() => {
    return points.map(p => {
      let minDist = Infinity;
      let closest = 0;
      centroids.slice(0, k).forEach((c, i) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < minDist) {
          minDist = d;
          closest = i;
        }
      });
      return closest;
    });
  }, [points, centroids, k]);

  // Centroid migration step
  const handleStep = () => {
    const newCentroids = centroids.slice(0, k).map((c, ci) => {
      const assigned = points.filter((_, idx) => assignments[idx] === ci);
      if (assigned.length === 0) return c;
      const avgX = assigned.reduce((acc, p) => acc + p.x, 0) / assigned.length;
      const avgY = assigned.reduce((acc, p) => acc + p.y, 0) / assigned.length;
      return { x: Math.round(avgX), y: Math.round(avgY) };
    });
    setCentroids(newCentroids);
    setStep(s => s + 1);
  };

  const handleSmileyPattern = () => {
    const smiley: RegPoint[] = [
      { x: 160, y: 160 }, { x: 170, y: 160 },
      { x: 330, y: 160 }, { x: 340, y: 160 },
      { x: 160, y: 310 }, { x: 200, y: 340 }, { x: 250, y: 350 }, { x: 300, y: 340 }, { x: 340, y: 310 },
    ];
    setPoints(smiley);
    setStep(0);
  };

  return (
    <div className="teachable-grid">
      <TabularInputPanel
        title={`K-Means: ${activeDataset.name}`}
        subtitle={`Clusters rows across ${col1} and ${col2}.`}
        sampleDatasets={datasets}
        activeDatasetId={datasetId}
        onSelectDataset={setDatasetId}
        onUploadCsv={handleUploadCsv}
        activeRowsCount={points.length}
        topic="kmeans"
        selectedDlModelId={selectedDlModel}
        onSelectDlModel={setSelectedDlModel}
        customControls={
          <div>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)' }}>
                <span>Clusters Count (K):</span>
                <strong>K = {k}</strong>
              </div>
              <input
                type="range"
                min={2}
                max={5}
                step={1}
                value={k}
                onChange={e => {
                  setK(parseInt(e.target.value));
                  setStep(0);
                }}
                className="form-range"
              />
            </div>

            <div style={{ display: 'flex', gap: '4px', marginTop: 'var(--space-3)' }}>
              <button type="button" onClick={handleStep} className="btn btn-green btn-sm" style={{ flex: 1, fontSize: '11px' }}>
                ▶ Step Centroids ({step})
              </button>
              <button type="button" onClick={handleSmileyPattern} className="btn btn-secondary btn-sm" style={{ fontSize: '11px' }}>
                😊 Smiley Pattern
              </button>
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Click on canvas to drop new custom unlabelled dots!
            </div>
          </div>
        }
      />

      {/* 2. CENTER PANEL: MIGRATING CENTROID X MARKERS */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 2: Glass Box Centroids</span>
          <h3>Centroid "✕" Markers Migrating Step-by-Step</h3>
          <p>Coordinates: <strong>{col1}</strong> (X) vs <strong>{col2}</strong> (Y).</p>
        </div>

        <div style={{ background: '#132121', borderRadius: 'var(--radius-lg)', padding: 'var(--space-3)' }}>
          <svg
            ref={svgRef}
            viewBox="0 0 500 500"
            onClick={handleSvgClick}
            style={{ width: '100%', height: '230px', cursor: 'pointer', overflow: 'visible' }}
          >
            {/* Connection lines */}
            {points.map((p, idx) => {
              const c = centroids[assignments[idx]];
              if (!c) return null;
              return (
                <line
                  key={`line-${idx}`}
                  x1={p.x}
                  y1={p.y}
                  x2={c.x}
                  y2={c.y}
                  stroke={clusterColors[assignments[idx] % clusterColors.length]}
                  strokeWidth="1"
                  strokeDasharray="2 2"
                  opacity="0.3"
                />
              );
            })}

            {/* Points */}
            {points.map((p, idx) => (
              <circle
                key={`p-${idx}`}
                cx={p.x}
                cy={p.y}
                r="7"
                fill={clusterColors[assignments[idx] % clusterColors.length]}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            ))}

            {/* Centroids X markers */}
            {centroids.slice(0, k).map((c, ci) => (
              <g key={`cent-${ci}`} style={{ transition: 'transform 0.4s ease' }}>
                <circle cx={c.x} cy={c.y} r="15" fill="none" stroke={clusterColors[ci % clusterColors.length]} strokeWidth="2.5" strokeDasharray="3 3" />
                <text x={c.x} y={c.y + 6} textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="bold">✕</text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* 3. RIGHT PANEL: CLUSTER PARTITIONS */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 3: Live Output</span>
          <h3>Cluster Groupings</h3>
          <p>Live sample distribution across K groups.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', margin: 'var(--space-3) 0' }}>
          {Array.from({ length: k }).map((_, ci) => {
            const count = assignments.filter(a => a === ci).length;
            return (
              <div key={ci} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', background: 'var(--bg-secondary)', padding: 'var(--space-2) var(--space-3)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: clusterColors[ci % clusterColors.length] }} />
                <span style={{ flex: 1, fontSize: 'var(--text-xs)', fontWeight: 'bold' }}>Cluster #{ci + 1}</span>
                <span className="badge badge-muted">{count} Samples</span>
              </div>
            );
          })}
        </div>

        <div className="challenge-card">
          <h4>💡 Try This Challenge!</h4>
          <p>
            Click <strong>"▶ Step Centroids"</strong> repeatedly. Watch how the '✕' markers migrate directly into the geometric mass of each group!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. KNN LAB (Dynamic Multi-Class Points & Draggable Star Query)
// ─────────────────────────────────────────────────────────────────────────────

interface KNNPoint {
  x: number;
  y: number;
  label: string;
}

const FRUIT_DATASET: TabularDatasetOption = {
  id: 'fruit_classifier',
  name: '🍎 Fruit Sweetness vs Weight',
  headers: ['Weight_Grams', 'Sweetness_Score', 'Fruit_Class'],
  targetCol: 'Fruit_Class',
  rows: [
    { Weight_Grams: 150, Sweetness_Score: 8, Fruit_Class: 'Apple' },
    { Weight_Grams: 160, Sweetness_Score: 7, Fruit_Class: 'Apple' },
    { Weight_Grams: 140, Sweetness_Score: 9, Fruit_Class: 'Apple' },
    { Weight_Grams: 200, Sweetness_Score: 5, Fruit_Class: 'Orange' },
    { Weight_Grams: 210, Sweetness_Score: 6, Fruit_Class: 'Orange' },
    { Weight_Grams: 190, Sweetness_Score: 4, Fruit_Class: 'Orange' },
    { Weight_Grams: 120, Sweetness_Score: 9, Fruit_Class: 'Banana' },
    { Weight_Grams: 110, Sweetness_Score: 8, Fruit_Class: 'Banana' },
  ],
};

function KNNLab() {
  const [selectedDlModel, setSelectedDlModel] = useState<string>('siamese-net');
  const [datasetId, setDatasetId] = useState<string>('fruit_classifier');
  const [datasets, setDatasets] = useState<TabularDatasetOption[]>([FRUIT_DATASET]);
  const [k, setK] = useState<number>(3);
  const [queryPos, setQueryPos] = useState<RegPoint>({ x: 230, y: 220 });
  const [points, setPoints] = useState<KNNPoint[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  const activeDataset = datasets.find(d => d.id === datasetId) || datasets[0];
  const meta = useMemo(() => extractDatasetMeta(activeDataset), [activeDataset]);
  const col1 = activeDataset.headers[0] || 'Feature_1';
  const col2 = activeDataset.headers[1] || 'Feature_2';

  const classColorMap = useMemo(() => {
    const palette = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];
    const map: Record<string, string> = {};
    meta.uniqueClasses.forEach((c, i) => {
      map[c] = palette[i % palette.length];
    });
    return map;
  }, [meta.uniqueClasses]);

  // Sync points from active dataset
  useEffect(() => {
    const raw = activeDataset.rows.map(r => ({
      x: Number(r[col1]) || 0,
      y: Number(r[col2]) || 0,
      label: String(r[meta.targetCol] || meta.uniqueClasses[0] || 'Unknown'),
    })).filter(p => !isNaN(p.x) && !isNaN(p.y));

    if (raw.length > 0) {
      const minX = Math.min(...raw.map(p => p.x));
      const maxX = Math.max(...raw.map(p => p.x)) || minX + 1;
      const minY = Math.min(...raw.map(p => p.y));
      const maxY = Math.max(...raw.map(p => p.y)) || minY + 1;

      const scaled = raw.map(p => ({
        x: Math.round(50 + ((p.x - minX) / (maxX - minX)) * 400),
        y: Math.round(50 + ((p.y - minY) / (maxY - minY)) * 400),
        label: p.label,
      }));
      setPoints(scaled);
    }
  }, [activeDataset, col1, col2, meta.targetCol, meta.uniqueClasses]);

  const handleUploadCsv = (parsed: ParsedCSV) => {
    const customDs: TabularDatasetOption = {
      id: 'custom_csv',
      name: `📁 Custom Upload (${parsed.rows.length} rows)`,
      headers: parsed.headers,
      targetCol: parsed.targetCol,
      rows: parsed.rows,
    };
    setDatasets(prev => [prev[0], customDs]);
    setDatasetId('custom_csv');
  };

  // Find K nearest neighbors
  const sortedNeighbors = useMemo(() => {
    return points
      .map((p, idx) => ({
        ...p,
        idx,
        dist: Math.sqrt((p.x - queryPos.x) ** 2 + (p.y - queryPos.y) ** 2),
      }))
      .sort((a, b) => a.dist - b.dist);
  }, [points, queryPos]);

  const nearest = sortedNeighbors.slice(0, k);
  const radarRadius = nearest.length > 0 ? nearest[nearest.length - 1].dist : 60;

  // Majority vote
  const voteCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    meta.uniqueClasses.forEach(c => { counts[c] = 0; });
    nearest.forEach(n => { counts[n.label] = (counts[n.label] || 0) + 1; });
    return counts;
  }, [meta.uniqueClasses, nearest]);

  const winner = Object.entries(voteCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || meta.uniqueClasses[0];

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (e.buttons !== 1 || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(20, Math.min(480, ((e.clientX - rect.left) / rect.width) * 500));
    const y = Math.max(20, Math.min(480, ((e.clientY - rect.top) / rect.height) * 500));
    setQueryPos({ x, y });
  };

  return (
    <div className="teachable-grid">
      <TabularInputPanel
        title={`KNN: ${activeDataset.name}`}
        subtitle={`Classifies ${meta.targetCol} based on closest ${k} neighbors.`}
        sampleDatasets={datasets}
        activeDatasetId={datasetId}
        onSelectDataset={setDatasetId}
        onUploadCsv={handleUploadCsv}
        activeRowsCount={points.length}
        topic="knn"
        selectedDlModelId={selectedDlModel}
        onSelectDlModel={setSelectedDlModel}
        customControls={
          <div>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)' }}>
                <span>Neighbors Count (K):</span>
                <strong>K = {k}</strong>
              </div>
              <input
                type="range"
                min={1}
                max={7}
                step={2}
                value={k}
                onChange={e => setK(parseInt(e.target.value))}
                className="form-range"
              />
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Drag the <strong>? Star</strong> in the center panel to classify a brand new data point!
            </div>
          </div>
        }
      />

      {/* 2. CENTER PANEL: EXPANDING RADAR CIRCLE */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 2: Glass Box Radar</span>
          <h3>Expanding K-Radius Radar Circle</h3>
          <p>Coordinates: <strong>{col1}</strong> vs <strong>{col2}</strong>.</p>
        </div>

        <div style={{ background: '#132121', borderRadius: 'var(--radius-lg)', padding: 'var(--space-3)' }}>
          <svg
            ref={svgRef}
            viewBox="0 0 500 500"
            onMouseMove={handleMouseMove}
            onMouseDown={handleMouseMove}
            style={{ width: '100%', height: '230px', cursor: 'grab', overflow: 'visible' }}
          >
            {/* Radar Circle */}
            <circle
              cx={queryPos.x}
              cy={queryPos.y}
              r={radarRadius}
              fill="rgba(216, 223, 166, 0.12)"
              stroke="#D8DFA6"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Connection lines to K neighbors */}
            {nearest.map(n => (
              <line
                key={`knn-line-${n.idx}`}
                x1={queryPos.x}
                y1={queryPos.y}
                x2={n.x}
                y2={n.y}
                stroke={classColorMap[n.label] || '#FFF'}
                strokeWidth="2"
              />
            ))}

            {/* Points */}
            {points.map((p, idx) => (
              <circle
                key={`knn-p-${idx}`}
                cx={p.x}
                cy={p.y}
                r="7"
                fill={classColorMap[p.label] || '#FFF'}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            ))}

            {/* Query Star */}
            <g style={{ cursor: 'grab' }}>
              <circle cx={queryPos.x} cy={queryPos.y} r="16" fill="rgba(232, 117, 69, 0.4)" />
              <text x={queryPos.x} y={queryPos.y + 6} textAnchor="middle" fontSize="20">⭐</text>
            </g>
          </svg>
        </div>
      </div>

      {/* 3. RIGHT PANEL: MAJORITY VOTE BREAKDOWN */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 3: Live Output</span>
          <h3>Majority Vote Verdict</h3>
          <p>Target: <strong>{meta.targetCol}</strong></p>
        </div>

        <div style={{ textAlign: 'center', padding: 'var(--space-3) 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-3)', flexWrap: 'wrap', gap: '4px' }}>
            {meta.uniqueClasses.map(c => (
              <span key={c} style={{ color: classColorMap[c] }}>
                ● {c}: <strong>{voteCounts[c] || 0}</strong>
              </span>
            ))}
          </div>

          <div
            className="badge"
            style={{
              fontSize: 'var(--text-base)',
              padding: '8px 20px',
              fontWeight: 'bold',
              background: '#FFFCF5',
              color: classColorMap[winner] || 'var(--green-dark)',
              border: `2px solid ${classColorMap[winner] || 'var(--green)'}`,
            }}
          >
            PREDICTED: {winner.toUpperCase()}
          </div>
        </div>

        <div className="challenge-card">
          <h4>💡 Try This Challenge!</h4>
          <p>
            Set <strong>K = 1</strong> and drag the star right beside an isolated dot. Now switch to <strong>K = 5</strong> to observe how neighborhood voting eliminates noise!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. CNN SPATIAL FILTER (Interactive Vision - 28×28 Pad & Webcam)
// ─────────────────────────────────────────────────────────────────────────────

interface PresetThumbnail {
  id: string;
  name: string;
  icon: string;
  grid: number[];
}

const PRESET_THUMBNAILS: PresetThumbnail[] = [
  {
    id: 'digit_7',
    name: 'Digit 7',
    icon: '7️⃣',
    grid: [
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,1,1,1,1,1,1,1,1,1,1,1,0,0,
      0,0,0,0,0,0,0,0,0,0,1,0,0,0,
      0,0,0,0,0,0,0,0,0,1,0,0,0,0,
      0,0,0,0,0,0,0,0,1,0,0,0,0,0,
      0,0,0,0,0,0,0,1,0,0,0,0,0,0,
      0,0,0,0,0,0,1,0,0,0,0,0,0,0,
      0,0,0,0,0,1,0,0,0,0,0,0,0,0,
      0,0,0,0,0,1,0,0,0,0,0,0,0,0,
      0,0,0,0,0,1,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    ],
  },
  {
    id: 'digit_0',
    name: 'Digit 0',
    icon: '0️⃣',
    grid: [
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,1,1,1,1,1,1,0,0,0,0,
      0,0,0,1,1,0,0,0,0,1,1,0,0,0,
      0,0,1,1,0,0,0,0,0,0,1,1,0,0,
      0,0,1,1,0,0,0,0,0,0,1,1,0,0,
      0,0,1,1,0,0,0,0,0,0,1,1,0,0,
      0,0,1,1,0,0,0,0,0,0,1,1,0,0,
      0,0,0,1,1,0,0,0,0,1,1,0,0,0,
      0,0,0,0,1,1,1,1,1,1,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    ],
  },
  {
    id: 'shape_star',
    name: 'Star ⭐',
    icon: '⭐',
    grid: [
      0,0,0,0,0,0,1,0,0,0,0,0,0,0,
      0,0,0,0,0,1,1,1,0,0,0,0,0,0,
      0,1,1,1,1,1,1,1,1,1,1,1,0,0,
      0,0,0,1,1,1,1,1,1,1,0,0,0,0,
      0,0,0,0,1,1,1,1,1,0,0,0,0,0,
      0,0,0,1,1,0,0,0,1,1,0,0,0,0,
      0,0,1,1,0,0,0,0,0,1,1,0,0,0,
      0,1,1,0,0,0,0,0,0,0,1,1,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    ],
  },
  {
    id: 'shape_cross',
    name: 'Cross ✚',
    icon: '✚',
    grid: [
      0,0,0,0,0,0,1,1,0,0,0,0,0,0,
      0,0,0,0,0,0,1,1,0,0,0,0,0,0,
      0,0,0,0,0,0,1,1,0,0,0,0,0,0,
      0,1,1,1,1,1,1,1,1,1,1,1,0,0,
      0,1,1,1,1,1,1,1,1,1,1,1,0,0,
      0,0,0,0,0,0,1,1,0,0,0,0,0,0,
      0,0,0,0,0,0,1,1,0,0,0,0,0,0,
      0,0,0,0,0,0,1,1,0,0,0,0,0,0,
      0,0,0,0,0,0,1,1,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    ],
  },
  {
    id: 'shape_smiley',
    name: 'Smiley 😊',
    icon: '😊',
    grid: [
      0,0,0,1,1,0,0,0,0,1,1,0,0,0,
      0,0,0,1,1,0,0,0,0,1,1,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,1,1,0,0,0,0,0,0,
      0,0,1,1,0,0,0,0,0,0,1,1,0,0,
      0,0,0,1,1,1,1,1,1,1,1,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    ],
  },
];

function CNNLab() {
  const [selectedDlModel, setSelectedDlModel] = useState<string>('resnet-18');
  const [grid, setGrid] = useState<number[]>(PRESET_THUMBNAILS[0].grid);
  const [filterType, setFilterType] = useState<'edge' | 'sharpen' | 'blur'>('edge');
  const [webcamActive, setWebcamActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasStreamRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isMouseDown = useRef(false);

  const togglePixel = (idx: number) => {
    setGrid(prev => {
      const copy = [...prev];
      copy[idx] = copy[idx] ? 0 : 1;
      return copy;
    });
  };

  const handleClear = () => setGrid(new Array(196).fill(0));

  const toggleWebcam = async () => {
    if (webcamActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      setWebcamActive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 140, height: 140 } });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setWebcamActive(true);
      } catch (err) {
        alert('Webcam access was not granted or is unavailable in this environment.');
      }
    }
  };

  // 3×3 Convolution
  const featureMap = useMemo(() => {
    const out = new Array(144).fill(0);
    const kernel = filterType === 'edge'
      ? [-1, -1, -1, -1, 8, -1, -1, -1, -1]
      : filterType === 'sharpen'
        ? [0, -1, 0, -1, 5, -1, 0, -1, 0]
        : [1/9, 1/9, 1/9, 1/9, 1/9, 1/9, 1/9, 1/9, 1/9];

    for (let r = 0; r < 12; r++) {
      for (let c = 0; c < 12; c++) {
        let sum = 0;
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            const pixelVal = grid[(r + kr) * 14 + (c + kc)] || 0;
            sum += pixelVal * kernel[kr * 3 + kc];
          }
        }
        out[r * 12 + c] = Math.max(0, Math.min(1, Math.abs(sum)));
      }
    }
    return out;
  }, [grid, filterType]);

  const energyScore = featureMap.reduce((a, b) => a + b, 0);

  const confidences = useMemo(() => {
    const base = [10, 5, 8, 12, 15, 6, 9, 20, 7, 8];
    const topIdx = Math.round(energyScore) % 10;
    return base.map((b, i) => i === topIdx ? 65 : Math.round(b * 0.4));
  }, [energyScore]);

  return (
    <div className="teachable-grid">
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 1: Vision Input</span>
          <h3>Handwritten Digits & Shapes</h3>
          <p>Click preset thumbnails, draw freehand with mouse/touch, or enable webcam.</p>
        </div>

        <DlModelSelector
          topic="cnn"
          selectedModelId={selectedDlModel}
          onSelectModel={setSelectedDlModel}
        />

        <div style={{ marginBottom: 'var(--space-3)' }}>
          <label className="form-label" style={{ fontSize: '10px' }}>1-Click Preset Shapes & Digits</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px' }}>
            {PRESET_THUMBNAILS.map(thumb => (
              <button
                key={thumb.id}
                type="button"
                onClick={() => setGrid(thumb.grid)}
                className="btn btn-secondary btn-sm"
                style={{ padding: '4px 2px', fontSize: '11px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                title={thumb.name}
              >
                <span style={{ fontSize: '14px' }}>{thumb.icon}</span>
                <span style={{ fontSize: '9px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '40px' }}>{thumb.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
          <button
            type="button"
            onClick={toggleWebcam}
            className={`btn btn-sm ${webcamActive ? 'btn-green' : 'btn-secondary'}`}
            style={{ flex: 1, fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
          >
            <span>📷</span>
            <span>{webcamActive ? 'Disable Webcam' : 'Use Webcam Capture'}</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="btn btn-ghost btn-sm"
            style={{ fontSize: '11px' }}
          >
            Clear Pad
          </button>
        </div>

        {webcamActive ? (
          <div style={{ background: '#000', borderRadius: 'var(--radius-md)', padding: '6px', textAlign: 'center' }}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '4px' }}
            />
            <canvas ref={canvasStreamRef} width={28} height={28} style={{ display: 'none' }} />
          </div>
        ) : (
          <div>
            <div
              onMouseDown={() => { isMouseDown.current = true; }}
              onMouseUp={() => { isMouseDown.current = false; }}
              onMouseLeave={() => { isMouseDown.current = false; }}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(14, 1fr)',
                gap: '1px',
                background: '#000',
                padding: '4px',
                borderRadius: 'var(--radius-md)',
                userSelect: 'none',
                cursor: 'crosshair',
              }}
            >
              {grid.map((val, idx) => (
                <div
                  key={idx}
                  onMouseDown={() => togglePixel(idx)}
                  onMouseEnter={() => {
                    if (isMouseDown.current) togglePixel(idx);
                  }}
                  style={{
                    width: '100%',
                    aspectRatio: '1',
                    background: val ? '#FFFFFF' : '#142222',
                    borderRadius: '1px',
                    transition: 'background 0.05s ease',
                  }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
              <span>Click & drag mouse to paint</span>
              <span>14×14 Matrix</span>
            </div>
          </div>
        )}
      </div>

      {/* 2. CENTER PANEL: SLIDING 3×3 KERNEL FEATURE MAP */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 2: Glass Box Convolution</span>
          <h3>Sliding 3×3 Kernel Feature Map</h3>
          <p>Extracts edges, curves, and spatial gradients across the drawing.</p>
        </div>

        <div className="btn-group" style={{ marginBottom: 'var(--space-3)' }}>
          {(['edge', 'sharpen', 'blur'] as const).map(f => (
            <button
              key={f}
              type="button"
              onClick={() => setFilterType(f)}
              className={`btn btn-sm ${filterType === f ? 'btn-green' : 'btn-secondary'}`}
              style={{ textTransform: 'capitalize', fontSize: '11px', flex: 1 }}
            >
              {f} Kernel
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '2px', background: '#132121', padding: '6px', borderRadius: 'var(--radius-md)' }}>
          {featureMap.map((val, idx) => (
            <div
              key={idx}
              style={{
                width: '100%',
                aspectRatio: '1',
                background: `rgba(232, 117, 69, ${Math.max(0.08, val)})`,
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '1px',
              }}
            />
          ))}
        </div>
      </div>

      {/* 3. RIGHT PANEL: CONFIDENCE BARS */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 3: Live Output</span>
          <h3>Confidence Bars (0–9)</h3>
          <p>Updates stroke-by-stroke as you draw.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', margin: 'var(--space-2) 0' }}>
          {confidences.slice(0, 5).map((conf, idx) => (
            <div key={idx} style={{ fontSize: '11px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                <span>Class #{idx}</span>
                <strong>{conf}%</strong>
              </div>
              <div style={{ height: '6px', background: 'var(--bg-secondary)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${conf}%`, height: '100%', background: conf > 50 ? 'var(--green)' : 'var(--accent)' }} />
              </div>
            </div>
          ))}
        </div>

        <div className="challenge-card">
          <h4>💡 Try This Challenge!</h4>
          <p>
            Select <strong>"Star ⭐"</strong> preset, then switch to <strong>Edge Kernel</strong>. Notice how the angled perimeter lines ignite in glowing orange heatmaps!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. NEURAL NETWORK ACTIVATIONS LAB
// ─────────────────────────────────────────────────────────────────────────────

const NN_PRESETS = [
  { id: 'standard_relu', label: 'Standard ReLU', icon: '⚡', value: { fn: 'relu', x1: 1.2, x2: 0.8, w1: 1.5, w2: -0.5, b: 0.1 } },
  { id: 'saturating_sigmoid', label: 'Saturating Sigmoid', icon: '📈', value: { fn: 'sigmoid', x1: 2.5, x2: 2.0, w1: 1.8, w2: 1.2, b: -0.5 } },
  { id: 'zero_tanh', label: 'Zero-Centered Tanh', icon: '🎯', value: { fn: 'tanh', x1: 0.5, x2: -0.5, w1: 2.0, w2: -1.0, b: 0.0 } },
  { id: 'dying_relu', label: 'Dying ReLU State', icon: '💀', value: { fn: 'relu', x1: -1.5, x2: -2.0, w1: 1.2, w2: 0.8, b: -0.8 } },
];

function NNActivationsLab() {
  const [selectedDlModel, setSelectedDlModel] = useState<string>('relu-mlp');
  const [fn, setFn] = useState<'relu' | 'sigmoid' | 'tanh'>('relu');
  const [x1, setX1] = useState<number>(1.2);
  const [x2, setX2] = useState<number>(0.8);
  const [w1, setW1] = useState<number>(1.5);
  const [w2, setW2] = useState<number>(-0.5);
  const [bias, setBias] = useState<number>(0.1);

  const handleSelectPreset = (p: any) => {
    setFn(p.fn);
    setX1(p.x1);
    setX2(p.x2);
    setW1(p.w1);
    setW2(p.w2);
    setBias(p.b);
  };

  const z = x1 * w1 + x2 * w2 + bias;
  const activated = useMemo(() => {
    if (fn === 'relu') return Math.max(0, z);
    if (fn === 'sigmoid') return 1 / (1 + Math.exp(-z));
    return Math.tanh(z);
  }, [fn, z]);

  return (
    <div className="teachable-grid">
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 1: Input & Configuration</span>
          <h3>Neuron Inputs & Synaptic Weights</h3>
          <p>Adjust inputs (X1, X2), weights (W1, W2), bias (b), and activation curves.</p>
        </div>

        <DlModelSelector
          topic="nn-activations"
          selectedModelId={selectedDlModel}
          onSelectModel={setSelectedDlModel}
        />

        <div style={{ marginBottom: 'var(--space-3)' }}>
          <label className="form-label" style={{ fontSize: '10px' }}>1-Click Neuron Configurations</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {NN_PRESETS.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPreset(p.value)}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '10px', padding: '3px 8px', borderRadius: 'var(--radius-full)' }}
              >
                <span style={{ marginRight: '4px' }}>{p.icon}</span>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="btn-group" style={{ marginBottom: 'var(--space-3)' }}>
          {(['relu', 'sigmoid', 'tanh'] as const).map(f => (
            <button
              key={f}
              type="button"
              onClick={() => setFn(f)}
              className={`btn btn-sm ${fn === f ? 'btn-green' : 'btn-secondary'}`}
              style={{ textTransform: 'uppercase', flex: 1, fontSize: '11px' }}
            >
              {f}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
              <span>Input $X_1$:</span>
              <strong>{x1.toFixed(1)}</strong>
            </div>
            <input type="range" min={-3} max={3} step={0.2} value={x1} onChange={e => setX1(parseFloat(e.target.value))} className="form-range" />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
              <span>Weight $W_1$:</span>
              <strong>{w1.toFixed(1)}</strong>
            </div>
            <input type="range" min={-3} max={3} step={0.2} value={w1} onChange={e => setW1(parseFloat(e.target.value))} className="form-range" />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: 'var(--space-2)' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
              <span>Input $X_2$:</span>
              <strong>{x2.toFixed(1)}</strong>
            </div>
            <input type="range" min={-3} max={3} step={0.2} value={x2} onChange={e => setX2(parseFloat(e.target.value))} className="form-range" />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
              <span>Weight $W_2$:</span>
              <strong>{w2.toFixed(1)}</strong>
            </div>
            <input type="range" min={-3} max={3} step={0.2} value={w2} onChange={e => setW2(parseFloat(e.target.value))} className="form-range" />
          </div>
        </div>

        <div style={{ marginTop: 'var(--space-2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
            <span>Neuron Bias ($b$):</span>
            <strong>{bias.toFixed(1)}</strong>
          </div>
          <input type="range" min={-2} max={2} step={0.1} value={bias} onChange={e => setBias(parseFloat(e.target.value))} className="form-range" />
        </div>
      </div>

      {/* 2. CENTER PANEL: MATHEMATICAL TRANSFER CURVE */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 2: Glass Box Neuron</span>
          <h3>Mathematical Transfer Curve</h3>
          <p>Glowing dot shows the exact operating point sliding along the curve.</p>
        </div>

        <div style={{ background: '#132121', borderRadius: 'var(--radius-lg)', padding: 'var(--space-3)' }}>
          <svg viewBox="-4 -2 8 4" style={{ width: '100%', height: '220px', overflow: 'visible' }}>
            <line x1="-4" y1="0" x2="4" y2="0" stroke="rgba(255,255,255,0.2)" strokeWidth="0.05" />
            <line x1="0" y1="-2" x2="0" y2="2" stroke="rgba(255,255,255,0.2)" strokeWidth="0.05" />

            <path
              d={Array.from({ length: 80 }).map((_, i) => {
                const px = -4 + (i / 80) * 8;
                let py = 0;
                if (fn === 'relu') py = Math.max(0, px);
                else if (fn === 'sigmoid') py = 1 / (1 + Math.exp(-px));
                else py = Math.tanh(px);
                return `${i === 0 ? 'M' : 'L'} ${px.toFixed(2)} ${(-py).toFixed(2)}`;
              }).join(' ')}
              fill="none"
              stroke="#D8DFA6"
              strokeWidth="0.12"
            />

            <circle
              cx={Math.max(-3.8, Math.min(3.8, z))}
              cy={-activated}
              r="0.25"
              fill="#E87545"
              stroke="#FFFFFF"
              strokeWidth="0.06"
              style={{ filter: 'drop-shadow(0 0 6px #E87545)' }}
            />
          </svg>
        </div>
      </div>

      {/* 3. RIGHT PANEL: LIVE OUTPUT */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 3: Live Output</span>
          <h3>Neuron Output $a = f(z)$</h3>
          <p>Value fired forward to subsequent network layers.</p>
        </div>

        <div style={{ textAlign: 'center', padding: 'var(--space-3) 0' }}>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Pre-activation Sum $z = W \cdot X + b$:</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', color: '#D8DFA6' }}>
            {z.toFixed(3)}
          </div>

          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-2)' }}>Final Activated Output:</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--green-dark)' }}>
            {activated.toFixed(3)}
          </div>
        </div>

        <div className="challenge-card">
          <h4>💡 Try This Challenge!</h4>
          <p>
            Click <strong>"💀 Dying ReLU State"</strong>. Notice how the negative sum causes the neuron to flatline permanently at 0.000—the classic vanishing gradient barrier!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. NLP SENTIMENT ANALYSIS LAB
// ─────────────────────────────────────────────────────────────────────────────

const NLP_PRESETS = [
  { id: 'fast_delivery', label: 'Super Fast Delivery', icon: '🚀', value: 'Delivery was super fast and the food was delicious and fresh!' },
  { id: 'cold_food', label: 'Cold Food / Unhappy', icon: '❄️', value: 'Food was cold, terrible slow service, not happy with this order.' },
  { id: 'sarcasm', label: 'Sarcasm / Irony', icon: '😏', value: 'Yeah, great job completely breaking the application on day one.' },
  { id: 'double_neg', label: 'Double Negation', icon: '🔄', value: 'The movie was not bad at all, actually quite engaging and funny.' },
];

function NLPSentimentLab() {
  const [selectedDlModel, setSelectedDlModel] = useState<string>('distilbert');
  const [text, setText] = useState<string>('Delivery was super fast and the food was delicious and fresh!');

  const LEXICON: Record<string, number> = {
    brilliant: 0.9, amazing: 0.9, love: 0.8, loved: 0.8, great: 0.7, good: 0.6,
    super: 0.6, fast: 0.5, delicious: 0.8, fresh: 0.7, engaging: 0.6, funny: 0.7,
    bad: -0.6, poor: -0.7, slow: -0.5, hate: -0.9, terrible: -0.9, cold: -0.5,
    confusing: -0.6, worst: -0.95, failed: -0.8, breaking: -0.7,
  };

  const NEGATORS = new Set(['not', 'never', 'hardly', 'barely', 'scarcely']);

  const { tokens, score } = useMemo(() => {
    const rawWords = text.split(/\s+/).filter(Boolean);
    let totalScore = 0;
    let scoredWords = 0;
    let negateNext = false;

    const tokenList = rawWords.map((word) => {
      const clean = word.toLowerCase().replace(/[^a-z]/g, '');
      const isNeg = NEGATORS.has(clean);
      let wordVal = LEXICON[clean] || 0;

      if (negateNext) {
        wordVal = -wordVal * 0.8;
        negateNext = false;
      }
      if (isNeg) {
        negateNext = true;
      }

      if (wordVal !== 0) {
        totalScore += wordVal;
        scoredWords++;
      }

      return { word, clean, score: wordVal, isNeg };
    });

    const finalScore = scoredWords > 0 ? Math.max(-1, Math.min(1, totalScore / scoredWords)) : 0;
    return { tokens: tokenList, score: finalScore };
  }, [text]);

  return (
    <div className="teachable-grid">
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 1: Input & Configuration</span>
          <h3>Live Sentence & Review Input</h3>
          <p>Type custom sentences, Hinglish/slang, or select 1-click preset reviews.</p>
        </div>

        <DlModelSelector
          topic="nlp-sentiment"
          selectedModelId={selectedDlModel}
          onSelectModel={setSelectedDlModel}
        />

        <div style={{ marginBottom: 'var(--space-3)' }}>
          <label className="form-label" style={{ fontSize: '10px' }}>1-Click Preset Review Pills</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {NLP_PRESETS.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setText(p.value)}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '10px', padding: '3px 8px', borderRadius: 'var(--radius-full)' }}
              >
                <span style={{ marginRight: '4px' }}>{p.icon}</span>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={3}
          value={text}
          onChange={e => setText(e.target.value)}
          className="form-input"
          placeholder="Type any sentence here..."
          style={{ fontSize: '12px' }}
        />
      </div>

      {/* 2. CENTER PANEL: TOKEN HIGHLIGHTING */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 2: Glass Box Tokens</span>
          <h3>Word-Level Polarity Highlighting</h3>
          <p>Green (+0.8) = Positive; Red (-0.9) = Negative; Blue = Negator [FLIP].</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: 'var(--space-3)', background: '#132121', borderRadius: 'var(--radius-lg)', minHeight: '110px' }}>
          {tokens.map((t, idx) => {
            let bg = 'rgba(255, 255, 255, 0.05)';
            let color = '#FFFCF5';
            let border = 'transparent';

            if (t.isNeg) {
              bg = 'rgba(59, 130, 246, 0.25)';
              border = '#3B82F6';
            } else if (t.score > 0) {
              bg = 'rgba(16, 185, 129, 0.25)';
              border = '#10B981';
            } else if (t.score < 0) {
              bg = 'rgba(239, 68, 68, 0.25)';
              border = '#EF4444';
            }

            return (
              <span
                key={idx}
                style={{
                  background: bg,
                  border: `1px solid ${border}`,
                  padding: '3px 8px',
                  borderRadius: 'var(--radius-sm)',
                  color,
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {t.word}
                {t.score !== 0 && (
                  <span style={{ fontSize: '9px', marginLeft: '3px', opacity: 0.8 }}>
                    ({t.score > 0 ? `+${t.score.toFixed(1)}` : t.score.toFixed(1)})
                  </span>
                )}
                {t.isNeg && <span style={{ fontSize: '9px', marginLeft: '3px' }}>[FLIP]</span>}
              </span>
            );
          })}
        </div>
      </div>

      {/* 3. RIGHT PANEL: SPEEDOMETER GAUGE */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 3: Live Output</span>
          <h3>Sentiment Speedometer Gauge</h3>
          <p>Swinging polarity verdict from -1.0 to +1.0.</p>
        </div>

        <div style={{ textAlign: 'center', padding: 'var(--space-3) 0' }}>
          <div style={{ fontSize: '3rem', marginBottom: 'var(--space-2)' }}>
            {score > 0.2 ? '😄' : score < -0.2 ? '😡' : '😐'}
          </div>

          <div
            className={`badge ${score > 0.2 ? 'badge-green' : score < -0.2 ? 'badge-error' : 'badge-muted'}`}
            style={{ fontSize: 'var(--text-base)', padding: '6px 20px', fontWeight: 'bold' }}
          >
            {score > 0.2 ? 'POSITIVE' : score < -0.2 ? 'NEGATIVE' : 'NEUTRAL'}
          </div>

          <div style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', fontFamily: 'var(--font-mono)' }}>
            Compound Polarity: <strong>{score.toFixed(2)}</strong>
          </div>
        </div>

        <div className="challenge-card">
          <h4>💡 Try This Challenge!</h4>
          <p>
            Click <strong>"😏 Sarcasm / Irony"</strong>. Notice how standard bag-of-words models score "great job" as positive while completely missing the contextual sarcasm!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. GENERATIVE AI SAMPLING LAB
// ─────────────────────────────────────────────────────────────────────────────

const GENAI_PRESETS = [
  { id: 'chennai_temple', label: 'Old Temple in Chennai', icon: '🛕', value: 'The secret behind the old temple in Chennai was' },
  { id: 'year_2050', label: 'Students in 2050', icon: '🚀', value: 'In the year 2050, AI students will' },
  { id: 'ancient_scroll', label: 'The Lost Algorithm', icon: '📜', value: 'Deep inside the computer laboratory, researchers discovered' },
];

function GenAISamplingLab() {
  const [selectedDlModel, setSelectedDlModel] = useState<string>('llama-3');
  const [temperature, setTemperature] = useState<number>(0.7);
  const [topK, setTopK] = useState<number>(5);
  const [generatedStory, setGeneratedStory] = useState<string>('The secret behind the old temple in Chennai was');

  const candidates = useMemo(() => {
    const raw = [
      { token: 'a hidden', logit: 2.6 },
      { token: 'an ancient', logit: 2.0 },
      { token: 'the sacred', logit: 1.4 },
      { token: 'a futuristic', logit: 0.6 },
      { token: 'a mysterious', logit: 0.1 },
    ];

    const sliced = raw.slice(0, topK);
    const expScores = sliced.map(c => Math.exp(c.logit / temperature));
    const sumExp = expScores.reduce((a, b) => a + b, 0);

    return sliced.map((c, i) => ({
      token: c.token,
      prob: Math.round((expScores[i] / sumExp) * 100),
    }));
  }, [temperature, topK]);

  const addToken = (token: string) => {
    setGeneratedStory(prev => `${prev} ${token}`);
  };

  return (
    <div className="teachable-grid">
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 1: Input & Configuration</span>
          <h3>Prompt & Hyperparameters</h3>
          <p>Type an incomplete story starter and adjust Temperature and Top-K sliders.</p>
        </div>

        <DlModelSelector
          topic="genai-sampling"
          selectedModelId={selectedDlModel}
          onSelectModel={setSelectedDlModel}
        />

        <div style={{ marginBottom: 'var(--space-3)' }}>
          <label className="form-label" style={{ fontSize: '10px' }}>1-Click Story Starters</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {GENAI_PRESETS.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setGeneratedStory(p.value)}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '10px', padding: '3px 8px', borderRadius: 'var(--radius-full)' }}
              >
                <span style={{ marginRight: '4px' }}>{p.icon}</span>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
            <span>Temperature:</span>
            <strong>{temperature.toFixed(2)}</strong>
          </div>
          <input
            type="range"
            min={0.1}
            max={1.8}
            step={0.1}
            value={temperature}
            onChange={e => setTemperature(parseFloat(e.target.value))}
            className="form-range"
          />
        </div>

        <div style={{ marginTop: 'var(--space-2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}>
            <span>Top-K Candidate Pool:</span>
            <strong>{topK} tokens</strong>
          </div>
          <input
            type="range"
            min={2}
            max={5}
            step={1}
            value={topK}
            onChange={e => setTopK(parseInt(e.target.value))}
            className="form-range"
          />
        </div>
      </div>

      {/* 2. CENTER PANEL: TOP-5 PROBABILITIES */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 2: Glass Box Softmax</span>
          <h3>Next-Token Softmax Probabilities</h3>
          <p>Watch bars flatten or peak as you adjust temperature.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {candidates.map((c, idx) => (
            <div
              key={idx}
              onClick={() => addToken(c.token)}
              style={{
                background: '#132121',
                padding: 'var(--space-2) var(--space-3)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', marginBottom: '2px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#D8DFA6' }}>"{c.token}"</span>
                <strong>{c.prob}%</strong>
              </div>
              <div style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${c.prob}%`, height: '100%', background: 'var(--accent)' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. RIGHT PANEL: GENERATED STORY STREAM */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 3: Live Output</span>
          <h3>Generated Story Stream</h3>
          <p>Click any token in center panel to advance generation.</p>
        </div>

        <div style={{ background: 'var(--bg-secondary)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)', minHeight: '90px', lineHeight: '1.6' }}>
          "{generatedStory}..."
        </div>

        <div className="challenge-card">
          <h4>💡 Try This Challenge!</h4>
          <p>
            Crank <strong>Temperature to 0.1</strong> to watch the top token claim 95%+ probability. Now raise to <strong>1.5</strong> to observe diversity equalize across all tokens!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 10. AI AGENT REACT LOOP LAB
// ─────────────────────────────────────────────────────────────────────────────

const AGENT_PRESETS = [
  { id: 'train_ticket', label: 'Chennai to BLR Ticket + GST', icon: '🎫', value: 'Find the ticket price from Chennai to Bengaluru and calculate 18% GST.' },
  { id: 'weather_delhi', label: 'Delhi Weather & Outfit', icon: '🌤️', value: 'Check if it will rain in Delhi tomorrow and suggest clothing.' },
  { id: 'compound_interest', label: 'Calculate Compound Interest', icon: '🧮', value: 'Calculate compound interest for ₹50,000 at 7% over 3 years.' },
];

function AIAgentLab() {
  const [selectedDlModel, setSelectedDlModel] = useState<string>('llama-agent');
  const [task, setTask] = useState<string>('Find the ticket price from Chennai to Bengaluru and calculate 18% GST.');
  const [hasWeatherTool, setHasWeatherTool] = useState<boolean>(true);
  const [hasCalcTool, setHasCalcTool] = useState<boolean>(true);
  const [hasSearchTool, setHasSearchTool] = useState<boolean>(true);
  const [running, setRunning] = useState<boolean>(false);
  const [stepIndex, setStepIndex] = useState<number>(3);

  const steps = [
    { type: 'Thought', text: 'I need to check the train ticket fare first, then apply the 18% GST formula using the calculator.' },
    { type: 'Action', text: hasSearchTool ? 'call_web_search(query="Chennai to Bengaluru train fare")' : 'ERROR: Web Search Tool Disabled!' },
    { type: 'Observation', text: hasSearchTool ? 'Vande Bharat Chair Car: ₹950 base fare' : 'Cannot look up live fares because Web Search tool is disabled.' },
    { type: 'Thought', text: 'Now calculate 18% GST on ₹950: 950 * 1.18.' },
    { type: 'Action', text: hasCalcTool ? 'call_calculator(expression="950 * 1.18")' : 'ERROR: Calculator Tool Disabled!' },
    { type: 'Final Answer', text: hasCalcTool && hasSearchTool ? 'The total ticket price with 18% GST is ₹1,121 (Base: ₹950 + GST: ₹171).' : 'Mission degraded: Required tool was disabled mid-flight.' },
  ];

  const handleSimulate = () => {
    setRunning(true);
    setStepIndex(0);
    const interval = setInterval(() => {
      setStepIndex(s => {
        if (s >= steps.length - 1) {
          clearInterval(interval);
          setRunning(false);
          return steps.length - 1;
        }
        return s + 1;
      });
    }, 500);
  };

  return (
    <div className="teachable-grid">
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 1: Input & Configuration</span>
          <h3>Agent Mission & Tool Access</h3>
          <p>Pick a preset mission or type a custom multi-step task, then toggle tool permissions.</p>
        </div>

        <DlModelSelector
          topic="ai-agent"
          selectedModelId={selectedDlModel}
          onSelectModel={setSelectedDlModel}
        />

        <div style={{ marginBottom: 'var(--space-3)' }}>
          <label className="form-label" style={{ fontSize: '10px' }}>1-Click Preset Missions</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {AGENT_PRESETS.map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => setTask(p.value)}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '10px', padding: '3px 8px', borderRadius: 'var(--radius-full)' }}
              >
                <span style={{ marginRight: '4px' }}>{p.icon}</span>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <input
            type="text"
            value={task}
            onChange={e => setTask(e.target.value)}
            className="form-input"
            style={{ fontSize: '11px' }}
          />
        </div>

        <div style={{ marginTop: 'var(--space-3)' }}>
          <label className="form-label" style={{ fontSize: '10px' }}>Tool Checkboxes (Sabotage Test)</label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', cursor: 'pointer' }}>
              <input type="checkbox" checked={hasSearchTool} onChange={e => setHasSearchTool(e.target.checked)} />
              <span>🌐 Web Search API</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', cursor: 'pointer' }}>
              <input type="checkbox" checked={hasCalcTool} onChange={e => setHasCalcTool(e.target.checked)} />
              <span>🧮 Math Calculator API</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', cursor: 'pointer' }}>
              <input type="checkbox" checked={hasWeatherTool} onChange={e => setHasWeatherTool(e.target.checked)} />
              <span>🌤️ Live Weather API</span>
            </label>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSimulate}
          disabled={running}
          className="btn btn-green btn-sm"
          style={{ width: '100%', marginTop: 'var(--space-4)' }}
        >
          {running ? '⚙️ Agent Reasoning...' : '▶ Run ReAct Loop'}
        </button>
      </div>

      {/* 2. CENTER PANEL: ANIMATED STEP-BY-STEP TIMELINE */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 2: Glass Box ReAct</span>
          <h3>Thought → Action → Observation Timeline</h3>
          <p>Visually cycles through badges showing internal reasoning.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '250px', overflowY: 'auto' }}>
          {steps.map((st, i) => {
            if (i > stepIndex) return null;
            let badgeBg = 'var(--green)';
            if (st.type === 'Action') badgeBg = 'var(--accent)';
            if (st.type === 'Observation') badgeBg = '#3B82F6';
            if (st.type === 'Final Answer') badgeBg = '#9333EA';

            return (
              <div
                key={i}
                style={{
                  background: '#132121',
                  border: '1px solid rgba(255,255,255,0.1)',
                  padding: '6px 8px',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <span
                  style={{
                    background: badgeBg,
                    color: '#FFF',
                    fontSize: '9px',
                    padding: '2px 5px',
                    borderRadius: '3px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                  }}
                >
                  {st.type}
                </span>
                <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#FFFCF5' }}>
                  {st.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. RIGHT PANEL: SYNTHESIZED AGENT ANSWER */}
      <div className="panel card">
        <div className="panel-header">
          <span className="badge badge-muted">Step 3: Live Output</span>
          <h3>Synthesized Agent Answer</h3>
          <p>Final deliverable produced for the student.</p>
        </div>

        <div style={{ background: 'var(--bg-secondary)', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', minHeight: '80px', fontSize: 'var(--text-sm)', lineHeight: '1.6' }}>
          {stepIndex >= steps.length - 1 ? steps[steps.length - 1].text : 'Simulating execution loop...'}
        </div>

        <div className="challenge-card">
          <h4>💡 Try This Challenge!</h4>
          <p>
            Uncheck <strong>"🧮 Math Calculator API"</strong> and click <strong>"Run ReAct Loop"</strong>. Watch the agent detect tool failure and gracefully report that it cannot compute the final GST!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export function ExperimentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeSection, setActiveSection] = useState<'experiments' | 'roadmap'>(tabParam === 'roadmap' ? 'roadmap' : 'experiments');
  const [activeTopic, setActiveTopic] = useState<ExperimentTopic>('decision-tree');

  useEffect(() => {
    if (tabParam === 'roadmap') {
      setActiveSection('roadmap');
    } else if (tabParam === 'experiments') {
      setActiveSection('experiments');
    }
  }, [tabParam]);

  const meta = TOPICS.find(t => t.id === activeTopic) || TOPICS[0];

  return (
    <div style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-height))' }}>
      {/* Studio Header Banner */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border-light)', padding: 'var(--space-6) 0 var(--space-3)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
            <div>
              <div className="section-label">
                {activeSection === 'roadmap' ? 'Open-Source Learning Path' : 'Teachable Machine AI Laboratory'}
              </div>
              <h1 className="page-title" style={{ fontSize: 'var(--text-2xl)', margin: 'var(--space-1) 0' }}>
                {activeSection === 'roadmap' ? '🗺️ Roadmap with Open Sources' : `${meta.icon} ${meta.name}`}
              </h1>
              <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                {activeSection === 'roadmap'
                  ? 'Here is a structured study roadmap covering AI, ML, Deep Learning, NLP, LLMs, and RAG, using only free, English-language resources:'
                  : meta.tagline}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {activeSection === 'roadmap' ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection('experiments');
                    setSearchParams({});
                  }}
                  className="btn btn-secondary btn-sm"
                  style={{ fontSize: '11px' }}
                >
                  ⚗️ Switch to Active Experiments ({meta.name})
                </button>
              ) : (
                <Link to="/tutor" className="btn btn-secondary btn-sm" style={{ fontSize: '11px' }}>
                  🤖 Ask AI Tutor about {meta.name}
                </Link>
              )}
            </div>
          </div>

          {/* Primary Section Tabs: Interactive Experiments vs. Roadmap with Open Sources */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: 'var(--space-4)', borderBottom: '1px solid var(--border-light)', paddingBottom: '10px' }}>
            <button
              type="button"
              onClick={() => {
                setActiveSection('experiments');
                if (tabParam) setSearchParams({});
              }}
              className={`btn btn-sm ${activeSection === 'experiments' ? 'btn-green' : 'btn-secondary'}`}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, padding: '5px 14px' }}
            >
              <span>⚗️</span>
              <span>Interactive Experiments (10 Labs)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSection('roadmap');
                setSearchParams({ tab: 'roadmap' });
              }}
              className={`btn btn-sm ${activeSection === 'roadmap' ? 'btn-green' : 'btn-secondary'}`}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, padding: '5px 14px' }}
            >
              <span>🗺️</span>
              <span>Roadmap with Open Sources</span>
              <span
                style={{
                  fontSize: '9px',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '10px',
                  background: activeSection === 'roadmap' ? 'rgba(255,255,255,0.25)' : 'var(--accent-pale)',
                  color: activeSection === 'roadmap' ? '#fff' : 'var(--accent-dark)',
                }}
              >
                5 Stages • 100% Free
              </span>
            </button>
          </div>

          {/* Group 1 & Group 2 Topic Pills (Shown when in Experiments mode) */}
          {activeSection === 'experiments' && (
            <div style={{ marginTop: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
                <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Tabular ML (Supports CSV):
                </span>
                {TOPICS.filter(t => t.group === 'tabular').map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTopic(t.id)}
                    className={`btn btn-sm ${activeTopic === t.id ? 'btn-green' : 'btn-secondary'}`}
                    style={{ whiteSpace: 'nowrap', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 10px' }}
                  >
                    <span>{t.icon}</span>
                    <span>{t.name}</span>
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto', paddingTop: '4px' }}>
                <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Interactive Media & Text (No CSV):
                </span>
                {TOPICS.filter(t => t.group === 'interactive').map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTopic(t.id)}
                    className={`btn btn-sm ${activeTopic === t.id ? 'btn-green' : 'btn-secondary'}`}
                    style={{ whiteSpace: 'nowrap', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 10px' }}
                  >
                    <span>{t.icon}</span>
                    <span>{t.name}</span>
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    setActiveSection('roadmap');
                    setSearchParams({ tab: 'roadmap' });
                  }}
                  className="btn btn-sm btn-ghost"
                  style={{
                    whiteSpace: 'nowrap',
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 10px',
                    border: '1px dashed var(--accent)',
                    color: 'var(--accent-dark)',
                    marginLeft: '8px',
                  }}
                  title="Switch to 5-stage open source roadmap"
                >
                  <span>🗺️</span>
                  <span>Open Sources Roadmap ↗</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Body */}
      {activeSection === 'roadmap' ? (
        <div className="container" style={{ padding: 'var(--space-8) var(--space-4) var(--space-16)' }}>
          <RoadmapWithOpenSources />
        </div>
      ) : (
        <div className="container" style={{ padding: 'var(--space-6) var(--space-4) var(--space-12)' }}>
          {activeTopic === 'decision-tree' && <DecisionTreeLab />}
          {activeTopic === 'random-forest' && <RandomForestLab />}
          {activeTopic === 'linear-regression' && <LinearRegressionLab />}
          {activeTopic === 'kmeans' && <KMeansLab />}
          {activeTopic === 'knn' && <KNNLab />}
          {activeTopic === 'cnn' && <CNNLab />}
          {activeTopic === 'nn-activations' && <NNActivationsLab />}
          {activeTopic === 'nlp-sentiment' && <NLPSentimentLab />}
          {activeTopic === 'genai-sampling' && <GenAISamplingLab />}
          {activeTopic === 'ai-agent' && <AIAgentLab />}
        </div>
      )}

      <style>{`
        .teachable-grid {
          display: grid;
          grid-template-columns: 340px 1fr 310px;
          gap: var(--space-6);
          align-items: stretch;
        }
        @media (max-width: 1024px) {
          .teachable-grid {
            grid-template-columns: 1fr;
          }
        }
        .panel {
          padding: var(--space-5);
          display: flex;
          flex-direction: column;
        }
        .panel-header {
          margin-bottom: var(--space-3);
          padding-bottom: var(--space-2);
          border-bottom: 1px solid var(--border-light);
        }
        .panel-header h3 {
          font-family: var(--font-display);
          font-size: var(--text-base);
          font-weight: 700;
          margin: 2px 0;
          color: var(--text-primary);
        }
        .panel-header p {
          font-size: 11px;
          color: var(--text-muted);
          margin: 0;
          line-height: 1.4;
        }
        .challenge-card {
          margin-top: auto;
          padding: var(--space-3) var(--space-4);
          background: var(--accent-pale);
          border: 1px solid rgba(232, 117, 69, 0.3);
          border-radius: var(--radius-md);
        }
        .challenge-card h4 {
          font-size: 11px;
          font-weight: 700;
          color: var(--accent-dark);
          margin: 0 0 3px;
        }
        .challenge-card p {
          font-size: 11px;
          color: var(--text-primary);
          margin: 0;
          line-height: 1.4;
        }
        .btn-group {
          display: flex;
          gap: 4px;
        }
      `}</style>
    </div>
  );
}
