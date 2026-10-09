# Spatial Hotspot Detection Documentation

## Overview

CityPulse implements spatial incident clustering using 2D geographic grid partitioning.

This enables immediate identification of recurring environmental hazard areas (e.g. localized drain overflows, repeat dumping sites) without the computational overhead of complex GIS databases.

---

## 1. Algorithm & Grid Partitioning

1. **Filtering**: Select all active, unresolved environmental incidents filed within the configured time window (`windowDays`, default: 30 days) with non-zero valid coordinates.
2. **Grid Mapping**: Assign each report to a 2D spatial grid cell key based on its latitude and longitude:
   $$\text{GridKey} = \left\lfloor \frac{\text{latitude}}{\text{cellSizeDegrees}} \right\rfloor \text{\_} \left\lfloor \frac{\text{longitude}}{\text{cellSizeDegrees}} \right\rfloor$$
3. **Thresholding**: Group reports by `GridKey`. Retain only cells containing at least `minClusterSize` reports (default: 3 reports).
4. **Metric Aggregation**: For each cluster, calculate:
   - Centroid location (mean latitude and mean longitude of all cluster reports).
   - Report count.
   - Average priority score.
   - Highest priority score.
   - Category frequency breakdown.

---

## 2. Configurable Parameters

| Parameter | Default | Description |
| :--- | :---: | :--- |
| `cellSizeDegrees` | `0.005°` (~550m) | Grid square dimension in geographic degrees. |
| `minClusterSize` | `3` reports | Minimum number of reports in a grid cell to form a cluster. |
| `windowDays` | `30` days | Maximum age in days for eligible reports. |

---

## 3. Worked Example

Suppose four reports are submitted in Hyderabad near Begumpet:
- Report A: `(17.4415, 78.4655)` $\rightarrow$ Grid cell `3488_15693`
- Report B: `(17.4420, 78.4660)` $\rightarrow$ Grid cell `3488_15693`
- Report C: `(17.4428, 78.4668)` $\rightarrow$ Grid cell `3488_15693`
- Report D: `(17.4435, 78.4675)` $\rightarrow$ Grid cell `3488_15693`

Since all 4 reports map to grid key `3488_15693`, and $4 \ge 3$, a spatial hotspot cluster is detected with centroid `(17.44245, 78.46645)`.
