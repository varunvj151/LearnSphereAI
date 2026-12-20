# LearnSphere AI — Competitive Analysis

**Date:** 2026-12-20  
**Purpose:** Ground LearnSphere AI's product positioning in verifiable public facts from existing AR/3D and AI-powered educational platforms.

---

## 1. Competitor Profiles

### 1.1 Assemblr EDU
- **Website:** https://www.assemblrworld.com/
- **Main purpose:** All-in-one AR/3D content creation, presentation, and virtual classroom platform for K–12 schools.
- **Target users:** Kindergarten to senior high school teachers, students, and schools.
- **Major features:**
  - Large library of premade interactive 3D teaching aids ("Edu Kits" — reported as 6,000+ animated/interactive objects) and ready-to-use lesson slides.
  - Drag-and-drop 3D/AR scene editor and block-based visual coding.
  - AR projection for classrooms across web, tablets, and smartphones.
  - Virtual classroom management (assignments, sharing, student projects).
- **Strengths:** Mature cross-platform 3D creation ecosystem, large asset library, low barrier for teachers to author visual lessons.
- **Established limitations (public):** Freemium model gates full 3D library access, media integration, and custom marker quotas behind paid Pro tiers (Single, Group, School). Focused heavily on K–12 authoring rather than adaptive concept-level mastery or deeply context-aware AI tutoring coupled to 3D sub-components.
- **What LearnSphere should learn from it:** Clean presentation of subject-categorized lessons, ready-to-use interactive teaching aids, and low-friction classroom sharing.
- **Differentiation opportunity:** Integrating component-aware AI tutoring directly with concept-level adaptive assessment and pre/post-test learning measurement inside a unified workflow.

---

### 1.2 Merge EDU (`merge3d.ai/edu`)
- **Website:** https://merge3d.ai/edu
- **Main purpose:** Hands-on tactile AR/3D science platform centered around the physical or printable Merge Cube.
- **Target users:** K–12 students, science labs, libraries, and schools.
- **Major features:**
  - *Merge Explorer* (standards-aligned science simulations), *Merge HoloGlobe* (Earth/satellite data), and *Merge Object Viewer*.
  - *Merge Creator Suite* with text-to-3D AI object generation, uploader/builder, and multimedia labels with AI label suggestions.
  - Camera-based Cube Mode supporting physical foam cubes and free printable PDF paper cubes.
- **Strengths:** Memorable tactile "hold it in your hand" AR interaction, strong K–12 science catalog, and emerging AI-assisted content creation.
- **Established limitations (public):**
  - Full Cube Mode requires camera hardware and physical or printed Merge Cube targets; paper cubes are less durable and more sensitive to lighting conditions.
  - Shared Lab licenses ($499–$999/year for 10–30 concurrent devices) do **not** include student data tracking, saved work, or Creator/AI tools; those require individual named-account Class/School tiers.
- **What LearnSphere should learn from it:** Printable marker/paper-target accessibility for low-cost classrooms, clear model labeling, and engaging science visualizations.
- **Differentiation opportunity:** Browser-first open platform supporting all five learner pathways (Children through Lifelong Learners), no proprietary physical cube required, and closed-loop mastery tracking linked to an 8-mode AI tutor.

---

### 1.3 TutAR (Infusory Future Tech Labs)
- **Listing:** https://play.google.com/store/apps/details?id=com.Infusory.TutARPro
- **Main purpose:** AI- and AR-enabled interactive 3D teaching whiteboard tailored for teachers, tutors, and interactive flat panels (IFPs).
- **Target users:** Classroom teachers, online tutors, and schools using smart boards/IFPs (KG to Grade 12).
- **Major features:**
  - Curriculum-mapped 3D model library spanning core school subjects.
  - Smart digital whiteboard with drawing/annotation layered over 3D/AR visuals.
  - AI smart search for finding 3D models and AI teaching tools.
  - Offline access, screen-sharing, and recording without green-screen/VFX setups.
- **Strengths:** Strong orientation toward Indian/classroom teaching workflows, offline support, and smart-board/IFP compatibility.
- **Established limitations (public):** Positioned primarily as a **teacher-facing presentation and whiteboard tool** rather than a self-directed, adaptive student learning engine with pre/post assessment and individual concept mastery analytics.
- **What LearnSphere should learn from it:** Practical offline-first thinking, fast model discovery, and clean visual annotation tools suitable for real classrooms.
- **Differentiation opportunity:** Learner-centric adaptive workflow (`DISCOVER → EXPLORE → UNDERSTAND → INTERACT → ASSESS → ADAPT → MASTER`) with transparent mastery scoring and guided self-study.

---

### 1.4 BrightXR
- **Website:** https://brightxr.in/
- **Main purpose:** India-focused AR/VR/AI education platform turning 2D textbooks into interactive 3D/VR experiences.
- **Target users:** Indian K–12 students, teachers, parents, and schools (CBSE, ICSE, State Boards).
- **Major features:**
  - Textbook page scanning to launch 3D AR holograms.
  - VR labs and virtual field trips (supports standalone headsets like Meta Quest, mobile, and WebGL).
  - *BrighTa* real-time voice AI tutor aligned with Indian syllabi, with Hindi and English language support.
  - Teacher and parent dashboards, gamification, and offline mode.
- **Strengths:** Strong local curriculum alignment (CBSE/ICSE/State), regional affordability focus, multi-stakeholder dashboards, and combining AR/VR with a syllabus-aligned AI tutor.
- **Established limitations (public):** Publicly focused on K–12 Indian board curricula and textbook-tied ecosystems rather than cross-lifecycle learning pathways (College, Adults, Lifelong Learners) or transparent, inspectable component-level mastery & pre/post evaluation reporting.
- **What LearnSphere should learn from it:** Regional language accessibility (which motivates LearnSphere's planned English + Tamil support), textbook/card scan-to-learn UX, and lightweight offline resilience.
- **Differentiation opportunity:** Web-standards, hardware-agnostic platform spanning 5 pathways, explicitly open and transparent about its mastery heuristic, evaluation methodology, and AI grounding (citing lesson content and acknowledging limitations).

---

### 1.5 AI-Powered Adaptive Reference: Khanmigo (Khan Academy)
- **Purpose:** Socratic AI tutor and teaching assistant deeply integrated with Khan Academy's courses and exercises.
- **Strengths:** Guardrailed Socratic tutoring, strong exercise-progress awareness, low individual cost ($4/mo; free for teachers in supported regions), and parent oversight.
- **Established limitations (public):**
  - Tightly tethered to Khan Academy's own curriculum and text/2D exercise format.
  - No native 3D anatomical exploration or WebAR scan-to-learn layer.
  - Historically concentrated on U.S. markets and English-language settings.
- **What LearnSphere should learn from it:** Guardrailed tutoring modes (hints, follow-ups, guided questioning instead of just giving answers) and tying AI responses directly to learner performance.
- **Differentiation opportunity:** Combining Socratic/multi-mode AI tutoring with **interactive 3D spatial exploration** so the tutor knows *which exact 3D component* the learner selected.

---

## 2. Feature Comparison Matrix

| Capability | Assemblr EDU | Merge EDU | TutAR | BrightXR | Khanmigo | **LearnSphere AI (Target)** |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Interactive 3D Models | Yes | Yes | Yes | Yes | No | **Yes (web-first GLB)** |
| AR / Marker Experience | Yes | Yes (Cube/Paper) | Yes | Yes (Book scan) | No | **Yes (marker/model-viewer)** |
| 3D Creation Studio / Editor | Yes | Yes | Whiteboard | No (curated) | No | Out of scope (v1) |
| AI Tutor | Limited | AI labels / 3D gen | Smart search / tools | Yes (BrighTa) | Yes (Socratic) | **Yes (8-mode, component-aware)** |
| AI Knows Selected 3D Part | Not documented | Not documented | Not documented | Not documented | N/A | **Core Focus** |
| Adaptive Concept Mastery | Limited | Limited | No (presenter tool) | Partial | Yes (in-platform) | **Yes (transparent heuristic)** |
| Pre-test / Post-test Comparison | Not primary | Not primary | Not primary | Not primary | Not primary | **Core Focus (evaluation-ready)** |
| 5-Pathway Scope (Kids → Lifelong) | K–12 | K–12 | K–12 | K–12 | K–12 / early college | **Yes (shared engine)** |
| Regional Language Planning | Multi-region | Mainly EN | Classroom-oriented | EN + HI | Mainly EN | **EN + Tamil (planned)** |
| Requires Proprietary Hardware | No | Optional Cube | Optimal on IFP | Optional VR | No | **No (standard browser/phone)** |
| Open / Transparent Limitations | Commercial | Commercial | Commercial | Commercial | Nonprofit/Commercial | **Yes (judge-auditable)** |

*Note: Table reflects publicly documented capabilities as of December 2026. "Not documented" indicates a feature was not established from public product documentation — it is not a claim that the capability cannot exist internally.*

---

## 3. Defensible Product Position

LearnSphere AI does **not** claim to have invented 3D viewers, AR markers, AI tutors, or adaptive quizzes individually. Its defensible value lies in:

1. **Tightly integrated closed-loop workflow:** `DISCOVER → EXPLORE → UNDERSTAND → INTERACT → ASSESS → ADAPT → MASTER` in a single browser-first app.
2. **Spatial-context AI tutoring:** Passing the learner's pathway, active lesson, *selected 3D component*, learning objective, and prior mistakes into a grounded 8-mode AI tutor.
3. **Measurable, honest evaluation:** Built-in Pre-Test → Interactive Lesson → Post-Test comparison reporting percentage-point change and concept-level gains without fabricating data.
4. **Hardware-agnostic & accessible:** Standard WebGL/WebAR stack requiring no proprietary foam cube or VR headset, with a modular path to Android (Capacitor) and planned Tamil localization.
5. **Lifelong shared engine:** One reusable content schema serving Children, School Students, College Students, Adults, and Lifelong Learners.
