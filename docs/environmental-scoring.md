# Environmental Priority Scoring Documentation

## Overview

CityPulse calculates a deterministic priority score between **0 and 100** for every reported environmental incident.

The scoring model is designed to be **explainable**, returning a factor-by-factor breakdown with human-readable justifications alongside the numeric score.

---

## 1. Scoring Factors & Weights

The raw priority score is computed by summing six budget components (maximum total 100 points):

| Factor | Weight / Range | Source Data | Description & Rule |
| :--- | :---: | :--- | :--- |
| **Base Severity** | 5 – 30 pts | `issue.severity` | `critical`: 30, `high`: 20, `medium`: 10, `low`: 5. Defaults to `medium` (10 pts) if unspecified. |
| **Category Environmental Impact** | 10 – 20 pts | `issue.category` | `industrial-waste`: 20, `toxic-chemicals`: 20, `air-pollution`: 18, `waterlogging`: 15, `waste-accumulation`: 15, `drainage-blockage`: 12, `water-leak`: 10, `other-environmental`: 10. |
| **Geographic Recurrence** | 0 – 15 pts | `assessRecurrence()` | Count of nearby incidents ($\le 0.005^\circ$, ~550m) within 30 days. $\ge 5$ count: 15 pts; $3–4$: 10 pts; $1–2$: 5 pts; $0$: 0 pts. |
| **Awaiting Resolution Time** | 0 – 15 pts | `issue.createdAt` | Calculated as `Math.min(Math.round(hoursElapsed * 0.25), 15)`. |
| **Evidence Confidence** | 0 – 10 pts | `issue.evidence` | `verified`: 10 pts, `corroborated`: 7 pts, `single_report`: 3 pts, `unconfirmed`: 0 pts. |
| **Community Support** | 0 – 10 pts | `issue.votes` | Computed as `Math.min(votes * 1, 10)`. |

---

## 2. Status Multipliers

After summing the 6 raw factor components, a status multiplier is applied to reflect resolution lifecycle progress:

- **`reported`**: $\times 1.0$ (100% of raw sum preserved).
- **`in-progress`**: $\times 0.7$ (30% reduction applied to raw score).
- **`resolved`**: Priority forced to **0** (incident resolved).

---

## 3. Priority Labels & Colors

Final normalized score determines the label and UI badge color:

- **Score $\ge 80$**: `Critical` (Red)
- **Score $60 – 79$**: `High` (Orange)
- **Score $40 – 59$**: `Medium` (Yellow)
- **Score $< 40$**: `Low` (Green)

---

## 4. Worked Calculation Example

Consider an **industrial chemical spill report**:
- Severity: `critical` $\rightarrow$ **30 pts**
- Category: `industrial-waste` $\rightarrow$ **20 pts**
- Recurrence: 4 nearby incidents in last 30 days $\rightarrow$ **10 pts**
- Age: Pending for 40 hours ($40 \times 0.25 = 10$) $\rightarrow$ **10 pts**
- Evidence: 3 citizen photos attached (`corroborated` level) $\rightarrow$ **7 pts**
- Community Upvotes: 8 votes ($8 \times 1 = 8$) $\rightarrow$ **8 pts**
- **Raw Sum**: $30 + 20 + 10 + 10 + 7 + 8 = 85$
- Status: `reported` ($\times 1.0$) $\rightarrow$ **Final Score = 85 (Critical)**
