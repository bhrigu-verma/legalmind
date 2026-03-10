# 🧠 LegalMind India — AI/ML Strategy

> Fine-tuning strategy optimized for Indian legal domain, Indian languages, and Indian regulatory frameworks.

---

## Model 1: Indian Legal NER & Clause Classification (InLegalBERT)

### Why InLegalBERT over LegalBERT?

Standard LegalBERT (nlpaueb/legal-bert-base-uncased) is trained on EU/US legal corpora. Indian legal language has unique characteristics:
- Mixed English-Hindi legal terminology ("notwithstanding" + "प्रावधान")
- Indian act references ("Section 135 of Companies Act, 2013")
- Rupee denominations in lakhs/crores (not millions/billions)
- Indian date formats (DD/MM/YYYY)
- State-specific terminology

**Base Model**: `law-ai/InLegalBERT` (pre-trained on Indian legal corpora from Indian Kanoon, SCI judgments)
**Fallback**: `nlpaueb/legal-bert-base-uncased` + continued pre-training on Indian corpus

### Training Data Sources

```
Indian Legal Datasets:
├── Indian Kanoon Corpus
│   ├── Supreme Court of India judgments (~50K documents)
│   ├── High Court judgments (~200K documents)
│   ├── Tribunal orders (NCLT, ITAT, SEBI SAT)
│   └── Pre-processed clause-level annotations
│
├── Indian Contract Corpus (to be built)
│   ├── Government tender documents (public, CPPP portal)
│   ├── MCA filings (public company filings)
│   ├── SEBI disclosure documents
│   ├── Open-source Indian contract templates
│   └── Synthetic Indian contracts (generated via GPT-4 + legal expert review)
│
├── Augmentation from Global Datasets
│   ├── CUAD Dataset (510 contracts, adapted for Indian clause types)
│   ├── LEDGAR (80K+ SEC paragraphs, filtered for relevant clauses)
│   ├── Contract-NLI (adapted for Indian context)
│   └── AttentionXML legal classification data
│
├── Regulatory Text
│   ├── Full text of DPDPA 2023 (all sections + rules)
│   ├── Full text of IT Act 2000 (94 sections + amendments)
│   ├── Companies Act 2013 (470 sections)
│   ├── Indian Contract Act 1872 (all sections)
│   ├── GST Act + Rules (CGST, SGST, IGST)
│   ├── Labour Codes 2020 (4 codes)
│   ├── SEBI Regulations (LODR, ICDR, Takeover Code)
│   ├── FEMA Act + RBI circulars
│   ├── Arbitration & Conciliation Act 1996
│   └── State Stamp Acts (all 28 states + 8 UTs)
│
└── Annotation Strategy
    ├── Phase 1: Semi-automated using GPT-4 + rule-based pre-annotation
    ├── Phase 2: Legal expert review (2 annotators + 1 adjudicator)
    ├── Phase 3: Active learning loop (model flags uncertain cases)
    ├── Inter-annotator agreement target: Cohen's Kappa > 0.85
    └── Total target: ~25K annotated contract clauses
```

### Training Configuration

```
Task 1: Indian Clause Classification (30+ categories)

Categories (see ARCHITECTURE.md for full list):
  Standard: 17 categories (indemnification, termination, etc.)
  India-specific: 15 categories (GST, TDS, DPDPA, stamp duty, etc.)

Architecture: Shared InLegalBERT encoder + classification head
Loss: Focal Loss (handles class imbalance — GST clauses are rare in global data)
Metrics: Macro F1, Per-class F1, Confusion matrix

Task 2: Indian Legal Entity Recognition (17 entity types)

Architecture: Shared InLegalBERT encoder + CRF layer for sequence labeling
Encoding: BIO tagging scheme
Special handling:
  - MONETARY_VALUE_INR: Regex pre-annotation for ₹/Rs. patterns
  - GSTIN: Pattern matching (15-digit alphanumeric)
  - PAN: Pattern matching (ABCDE1234F)
  - CIN: Pattern matching (U/L + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits + 1 digit)
  - AADHAAR: Redacted in training data (privacy-first)
  
Training Config:
  Multi-task head: shared encoder + task-specific heads
  Epochs: 10
  Learning rate: 2e-5 with linear warmup (10% steps) + cosine decay
  Batch size: 16
  Max sequence length: 512 (with sliding window for longer clauses)
  Gradient accumulation: 4 steps
  Optimizer: AdamW (weight decay 0.01)
  Mixed precision: FP16
  Hardware: Single RTX 4090 / A10G (24GB VRAM)
  Training time: ~6-8 hours

Evaluation Targets:
  Clause Classification F1 (macro): > 0.85
  Indian-specific clause F1: > 0.82 (harder due to less training data)
  NER F1 (entity-level): > 0.83
  MONETARY_VALUE_INR F1: > 0.92 (regex-assisted)
  REGULATORY_REFERENCE F1: > 0.88
  Cross-reference resolution accuracy: > 0.88
```

---

## Model 2: Indian Legal Analysis & Generation (Llama 3.1 8B)

### Why Fine-Tune?

Generic LLMs fail at Indian legal analysis:
- They hallucinate non-existent sections of Indian acts
- They confuse GDPR provisions with DPDPA provisions
- They don't understand lakh/crore notation
- They can't cite specific Indian court judgments
- They generate generic Western-style legal analysis instead of India-specific advice

### Training Data Construction

```
Dataset 1: Indian Contract Summaries (~10K pairs)
  Input:  Full Indian contract text
  Output: Executive summary highlighting:
          - Key parties and their GSTIN/CIN
          - Contract value (in ₹, with lakh/crore notation)
          - Key obligations (per party)
          - Applicable Indian regulations
          - Risk areas specific to Indian law
          - Stamp duty implications
          - Jurisdiction and dispute resolution mechanism

Dataset 2: Indian Risk Analysis (~15K pairs)
  Input:  Clause text + clause type + contract type + state
  Output: {
            "risk_level": "HIGH",
            "risk_score": 0.78,
            "issues": [
              {
                "issue": "Missing TDS clause per Section 194C",
                "severity": "HIGH",
                "indian_law_reference": "Income Tax Act, Section 194C",
                "explanation": "For service contracts exceeding ₹30,000...",
                "market_standard_india": "Standard practice to include TDS deduction clause...",
                "suggested_fix": "Add: 'All payments shall be subject to TDS..."
              }
            ],
            "stamp_duty_note": "Maharashtra stamp duty applicable at 0.1%...",
            "compliance_flags": ["IT_ACT_S194C", "GST_APPLICABILITY"]
          }

Dataset 3: Indian Compliance Mapping (~12K pairs)
  Input:  Clause text + target regulation (e.g., DPDPA 2023)
  Output: Compliance status + specific section mapping + gap analysis
  
  Example:
    Regulation: DPDPA 2023
    Clause: "The Processor shall process personal data only as instructed..."
    Analysis: {
      "status": "PARTIAL",
      "mapped_sections": ["Section 8(1)", "Section 8(3)"],
      "compliant_aspects": ["Processing only on instruction"],
      "gaps": [
        "No mention of consent withdrawal mechanism (Section 6(4))",
        "No provision for data principal access rights (Section 11)",
        "Missing breach notification timeline (Section 8(6))"
      ],
      "penalty_risk": "₹50 crore minimum for significant breach"
    }

Dataset 4: Indian Redline Suggestions (~6K pairs)
  Input:  Original clause + jurisdiction + applicable regulations
  Output: Suggested modification + reasoning grounded in Indian law

Dataset 5: Indian Legal Q&A (~20K pairs)  
  Input:  Natural language question about Indian contracts
  Output: Citation-grounded answer referencing specific Indian act sections + court judgments
  Sources: Indian Kanoon Q&A, legal forums, expert-curated

Dataset 6: Hindi Legal Analysis (~5K pairs)
  Input:  Contract clause (English or Hindi)
  Output: Analysis in Hindi with proper legal Hindi terminology
  Purpose: Hindi output generation capability
```

### QLoRA Configuration

```
Base Model: meta-llama/Llama-3.1-8B-Instruct

System Prompt Template:
  "You are LegalMind, an expert Indian contract analyst. You provide precise,
   citation-grounded analysis referencing specific sections of Indian laws
   (Indian Contract Act 1872, DPDPA 2023, IT Act 2000, Companies Act 2013,
   GST Act, SEBI regulations, Labour Codes 2020, FEMA, Arbitration Act 1996).
   
   Always:
   - Reference specific section numbers of Indian acts
   - Use ₹ and lakh/crore notation for amounts
   - Consider state-specific implications (stamp duty, labour laws)
   - Flag DPDPA compliance issues proactively
   - Suggest specific remedial language
   
   Never:
   - Hallucinate non-existent sections or judgments
   - Confuse GDPR with DPDPA
   - Provide legal advice (always add disclaimer)
   - Ignore jurisdiction-specific nuances"

QLoRA Config:
  Quantization: 4-bit NF4 (double quantization enabled)
  LoRA rank: 64
  LoRA alpha: 128
  LoRA dropout: 0.05
  Target modules: all linear layers (q_proj, k_proj, v_proj, o_proj, gate_proj, up_proj, down_proj)
  Learning rate: 1e-4 with cosine schedule
  Warmup ratio: 0.03
  Epochs: 3
  Batch size: 4 (per device)
  Gradient accumulation: 8 (effective batch size: 32)
  Max sequence length: 4096
  Optimizer: Paged AdamW 8-bit
  Hardware: 1x A100 (80GB) or 2x A10G (24GB each)
  Training time: ~12-18 hours

Evaluation:
  Metrics:
    - ROUGE-L for summary quality: > 0.45
    - Legal citation accuracy: > 0.90 (cited sections actually exist)
    - Compliance gap detection recall: > 0.85
    - Risk score correlation with expert: Spearman > 0.78
    - Hindi output quality (human eval): > 4.0/5.0
    - Hallucination rate: < 5% (critical metric)
  
  Eval Set:
    - 500 Indian contracts with expert annotations
    - 200 DPDPA compliance scenarios
    - 150 GST clause validations
    - 100 cross-regulation scenarios
```

---

## Embedding Model Strategy

```
Primary: intfloat/multilingual-e5-large
  - 1024-dim embeddings
  - Supports Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada + English
  - Legal domain adaptation via contrastive fine-tuning on Indian legal pairs

Fine-tuning for Legal Domain:
  Training pairs:
    Positive: (clause_text, relevant_regulation_section)
    Hard negative: (clause_text, similar_but_wrong_regulation_section)
    
  Example:
    Positive: ("The data processor shall process personal data only per instructions",
               "DPDPA 2023 Section 8(1) - Processing by data processor")
    Hard Neg: ("The data processor shall process personal data only per instructions",
               "IT Act 2000 Section 43A - Compensation for failure to protect data")
               
  Training: Contrastive learning with InfoNCE loss
  Hardware: Single A10G, ~4 hours
  Target: Legal retrieval NDCG@10 > 0.80
```

---

## Inference Architecture

```
Production Inference Stack:

┌─────────────────────────────────────────────────┐
│ Request Router (FastAPI)                         │
│ Routes to appropriate model based on task type   │
└──────────┬──────────────────────────┬────────────┘
           │                          │
    ┌──────▼──────┐           ┌───────▼──────────┐
    │ TorchServe  │           │ vLLM Server      │
    │ (InLegalBERT│           │ (Llama 3.1 8B)   │
    │  NER+Classif│           │                   │
    │  )          │           │ • PagedAttention  │
    │             │           │ • Continuous batch │
    │ Batch: 32   │           │ • Speculative     │
    │ Latency:    │           │   decoding        │
    │  <50ms/doc  │           │ • KV cache optim  │
    │             │           │                   │
    │ GPU: T4/A10G│           │ GPU: A10G/A100    │
    └─────────────┘           │ Latency: <2s/req  │
                              └───────────────────┘

Scaling Strategy:
  - InLegalBERT: Horizontal scaling, GPU shared across replicas
  - Llama 3.1: Vertical scaling (larger GPU), queue-based with priority
  - Embedding: CPU-capable for small batches, GPU for bulk indexing
  - Auto-scaling based on queue depth (Celery queue length)

Cost Optimization:
  - Spot instances for batch processing (embedding generation, bulk analysis)
  - Reserved instances for inference servers
  - Model caching: LoRA adapters hot-swapped (future: per-org custom models)
  - Quantization: INT8 for InLegalBERT inference, NF4 for Llama inference
  - Request batching: Group concurrent requests for efficient GPU utilization
```

---

## Data Flywheel & Continuous Improvement

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ User uploads  │────▶│ AI analyzes  │────▶│ User reviews │
│ contract      │     │ contract     │     │ AI output    │
└──────────────┘     └──────────────┘     └──────┬───────┘
                                                  │
                     ┌──────────────┐              │
                     │ Better model │◀─────────────┘
                     │ next quarter │     User corrections =
                     └──────────────┘     training signal
                     
Feedback Loop:
1. User uploads contract → AI extracts clauses, scores risks
2. User corrects misclassified clauses → labeled training data
3. User adds missing compliance flags → compliance training data
4. User edits AI-suggested redlines → better redline training data
5. Quarterly model retraining with accumulated feedback
6. A/B test new model vs production model
7. Champion/challenger deployment

Privacy-Preserving Learning:
  - Federated learning for enterprise clients (data never leaves their infra)
  - Differential privacy for aggregate model updates
  - Opt-in data sharing with clear DPDPA consent
  - Anonymization pipeline before any data enters training pool
```
