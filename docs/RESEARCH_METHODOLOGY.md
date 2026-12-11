# Academic Research Layer & Methodology

## M.Tech Research Proposal & Empirical Study Framework

**Project Title:**  
*AIPath: An Adaptive, Multimodal and Experiment-Driven Intelligent Learning Platform for Beginner-Level Artificial Intelligence Education*

**Principal Investigator / Architect:** Full-Stack AI/ML Research Team  
**Discipline:** Computer Science & Engineering / AI Education & Intelligent Tutoring Systems (ITS)

---

## 1. Abstract & Introduction

Beginners approaching Artificial Intelligence education face a steep "triple barrier":
1. **Mathematical abstraction:** Linear algebra, multivariable calculus, and probability are often introduced theoretically without intuitive visualization.
2. **Boilerplate programming overhead:** Novices struggle with complex environments, package dependencies (PyTorch, TensorFlow, CUDA), and data preprocessing syntax before understanding core algorithmic mechanisms.
3. **Passive knowledge consumption:** Traditional MOOCs offer video lectures with low retention, lacking interactive experiment loops or instant Socratic tutoring.

**AIPath** addresses this challenge through an original, experiment-driven intelligent tutoring architecture (*The Learning Atelier*). By unifying dual-mode visual/coding experimentation, conversational Socratic AI tutoring, and an evidence-based recommendation engine, AIPath investigates whether multimodal experiment-driven interventions significantly improve conceptual mastery and self-efficacy compared to traditional lecture-based instructional designs.

---

## 2. Theoretical Grounding & Literature Review

AIPath integrates four established educational theories:

1. **Constructivist Learning Theory (Piaget & Papert):** Knowledge is actively constructed through experimentation, parameter tuning, and immediate observable feedback (implemented in the **Experiment Studio**).
2. **Cognitive Load Theory (Sweller):** By separating high-level concept exploration (No-Code Mode) from implementation syntax (Coding Mode), cognitive load is minimized, allowing beginners to focus on core concepts.
3. **Zone of Proximal Development & Scaffolding (Vygotsky):** The **AI Tutor** provides adaptive hints and step-by-step guidance before revealing solutions, ensuring learners operate continuously within their ZPD.
4. **Mastery Learning (Bloom):** Progression across the 12 curriculum stages requires verified knowledge check attempts and practical execution, preventing ungrounded advancement.

---

## 3. Core Research Questions (RQs)

- **RQ 1 (Learning Gain):** Does an experiment-first learning model (combining no-code parameter exploration with guided coding) yield statistically significant higher normalized learning gains (\(g\)) than conventional tutorial-based instruction?
- **RQ 2 (Self-Efficacy & Cognitive Load):** How does multimodal Socratic tutoring (voice and grounded RAG citations) impact student cognitive load and perceived self-efficacy in beginner AI topics?
- **RQ 3 (Adaptive Efficacy):** To what extent does an evidence-based rule engine (driven by objective assessment attempts and coding execution errors) reduce time-to-mastery compared to static curriculum navigation?

---

## 4. Experimental Design & Methodology

### 4.1 Study Participants & Cohorts
- **Sample Size (\(N\)):** 120 undergraduate engineering and science students with zero prior machine learning coursework.
- **Randomized Controlled Trial (RCT):**
  - **Group A (Experimental Group, \(n=60\)):** Learning through AIPath with interactive visual experiments, isolated coding labs, and Socratic AI tutoring.
  - **Group B (Control Group, \(n=60\)):** Learning through equivalent textbook and static code notebook materials without interactive visual experimentation or conversational tutoring.

### 4.2 Study Timeline & Procedure
```
Week 1: Pre-test (Diagnostic Assessment) & Baseline Survey
Weeks 2-3: Core Module Learning (AI Foundations, Python, Machine Learning)
Week 4: Mid-point Evaluation & Experiment Studio Challenges
Weeks 5-6: Advanced Topics (Deep Learning, Vision, NLP, RAG, Agents)
Week 7: Capstone Project Submission
Week 8: Post-test, Delayed Recall Assessment, and System Usability Scale (SUS)
```

---

## 5. Metrics & Statistical Formulations

### 5.1 Normalized Learning Gain (\(g\))
To evaluate knowledge acquisition independent of initial baseline knowledge, Hake’s normalized learning gain is computed for each student:

\[
g = \frac{\text{Post-test Score} - \text{Pre-test Score}}{\text{Maximum Score} - \text{Pre-test Score}}
\]

- High gain: \(g \ge 0.7\)
- Medium gain: \(0.3 \le g < 0.7\)
- Low gain: \(g < 0.3\)

### 5.2 Statistical Testing
1. **Paired Samples t-test:** To test intra-group pre/post-test performance improvements within Group A and Group B.
2. **Two-sample Independent t-test / Mann-Whitney U test:** To compare normalized learning gain \(g\) between Group A and Group B.
3. **One-Way ANOVA:** To evaluate mastery variance across different curriculum topics (Computer Vision vs. NLP vs. Generative AI).
4. **Regression Analysis:** To assess correlation between total experiment runs, code executions, and final capstone project scores.

---

## 6. Telemetry & Data Logging

AIPath records fine-grained, objective event traces in the `learning_events` table:
- `event_type`: `diagnostic_submit`, `lesson_viewed`, `experiment_run`, `code_run`, `quiz_attempt`, `tutor_query`, `project_milestone`.
- `metadata_json`: Parameter configurations, execution timing (ms), error types, test case pass rates, and model accuracy.

---

## 7. Ethical Considerations & Privacy Preservation

1. **Informed Consent:** Participation in telemetry logging is optional and opt-in.
2. **Zero PII Exposure:** Exported research data strips emails, real names, and IP addresses.
3. **Cryptographic Salt Hashing:** Each student record is anonymized using SHA-256 with a private institutional salt:
   \[
   \text{ID}_{\text{anon}} = \text{SHA256}(\text{salt} \parallel \text{user\_id})[0:16]
   \]
4. **Data Minimization:** No raw student webcam or audio streams are persisted to disk; Web Speech APIs execute client-side in the browser.
