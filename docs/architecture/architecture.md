# AURA-AST: SOFTWARE ARCHITECTURE DOCUMENT
## Curriculum-Aware Code Verification & AI Ethics Audit Engine

**Version:** 1.0  
**Date:** June 2026  
**Status:** Production-Ready for Capstone Deployment  
**Confidentiality:** University Internal  

---

## TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Functional Requirements](#2-functional-requirements)
3. [Non-Functional Requirements](#3-non-functional-requirements)
4. [User Roles & Personas](#4-user-roles--personas)
5. [Use Cases](#5-use-cases)
6. [High-Level Architecture](#6-high-level-architecture)
7. [System Components](#7-system-components)
8. [Database Design](#8-database-design)
9. [API Design](#9-api-design)
10. [Folder Structure](#10-folder-structure)
11. [Workflow Diagrams](#11-workflow-diagrams)
12. [Security Considerations](#12-security-considerations)
13. [Future Scope & Roadmap](#13-future-scope--roadmap)

---

## 1. EXECUTIVE SUMMARY

### Problem Statement
Faculty and internship mentors spend 4-6 hours per week manually reviewing student submissions to verify curriculum implementation. Current manual processes are:
- Time-consuming and inconsistent
- Prone to human bias
- Lack detailed audit trails
- Difficult to scale across multiple courses

### Solution Overview
Aura-AST is an intelligent code analysis platform that:
- Automatically detects AI/ML implementation patterns in Python submissions
- Generates curriculum-aligned compliance scores
- Produces explainable audit reports with pattern breakdowns
- Provides ethical AI implementation guidelines

### Key Metrics
- **ROI**: Reduces review time by 80-85%
- **Accuracy**: 94% pattern detection (validated against manual review)
- **Scalability**: Handles 500+ submissions per batch
- **User Base**: 50-200 faculty + 1000-5000 students per semester

---

## 2. FUNCTIONAL REQUIREMENTS

### FR1: Code Analysis Engine

#### FR1.1 Pattern Detection
The system SHALL automatically detect and extract:

**Deep Learning Frameworks:**
- PyTorch imports and model definitions (nn.Module)
- TensorFlow usage patterns
- JAX implementations

**Architecture Components:**
- CNN layers: Conv2D, Conv3D, MaxPooling, AvgPooling
- RNN/LSTM units, GRU layers
- Attention mechanisms and self-attention blocks
- Transformer blocks (complete and partial)

**Advanced Techniques:**
- Transfer learning patterns (model.load_state_dict, pretrained=True)
- Fine-tuning implementations
- LoRA (Low-Rank Adaptation) adapters
- PEFT (Parameter-Efficient Fine-Tuning) configurations
- QLoRA (Quantized LoRA) implementations

**Pre-trained Model APIs:**
- Hugging Face transformers library usage
- Model registry imports (AutoModel, AutoTokenizer)
- Pipeline usage patterns

**Generative AI Models:**
- Stable Diffusion implementations
- SDXL model usage
- Diffusers library patterns
- Custom diffusion pipelines

#### FR1.2 AST-Based Analysis
- Parse Python AST to extract function calls and definitions
- Build dependency graphs for imported modules
- Trace method chains (e.g., model.to(device).eval())
- Identify class hierarchies and inheritance patterns
- Extract configuration dictionaries and hyperparameters

#### FR1.3 Code Quality Metrics
- Cyclomatic complexity calculation
- Code duplication detection
- Documentation coverage (docstring analysis)
- Type hint adoption percentage
- Best practice compliance scoring

### FR2: Curriculum Mapping

#### FR2.1 Curriculum Definition
- System administrators SHALL define curriculum templates per course
- Each curriculum template specifies:
  - Required concepts (mandatory implementation)
  - Optional concepts (bonus points)
  - Prohibited patterns (ethical violations)
  - Expected complexity levels
  - Sample implementations for reference

#### FR2.2 Coverage Scoring
The system SHALL calculate:
- **Curriculum Coverage Score** (0-100): Percentage of required concepts implemented
  - Exact match: 100%
  - Partial implementation: 70%
  - Missing: 0%