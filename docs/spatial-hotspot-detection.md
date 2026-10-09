# Spatial Hotspot Detection Documentation

## Overview

CityPulse implements spatial incident clustering using 2D geographic grid partitioning.

This enables immediate identification of recurring environmental hazard areas (e.g. localized drain overflows, repeat dumping sites) without the computational overhead of complex GIS databases.

---

## 1. Algorithm & Grid Partitioning

```mermaid
flowchart TD
    Load["Load Active & Unresolved Reports"] --> Filter["Filter Valid Coordinates & Window <= 30 Days"]
    Filter --> Partition["Assign Grid Cell Key:<br/>cellLat = Math.floor(latitude / 0.005)<br/>cellLng = Math.floor(longitude / 0.005)"]
    Partition --> Group["Group Reports by Grid Cell Key<br/>cellKey = `${cellLat}_${cellLng}`"]
    Group --> Threshold{"Count >= 3 Reports?"}
    Threshold -- No --> Ignore["Discard Cell"]
    Threshold -- Yes --> Cluster["Form Hotspot Cluster"]
    Cluster --> Centroid["Calculate Centroid & Metrics:<br/>Avg Priority, Max Priority, Category Breakdown"]
    Centroid --> Output["Return Hotspots Array"]
```

### Report Grouping & Grid Cell Assignment

1. **Filtering**: Select all active, unresolved environmental incidents filed within the configured time window (`windowDays`, default: 30 days). Exclude resolved incidents and reports with unprovided or sentinel coordinates `(0, 0)`.
2. **Coordinate Discretization**: Convert continuous geographic coordinates into integer grid cell indices (`cellLat`, `cellLng`) by dividing by `cellSizeDegrees` (default: `0.005°`) and applying `Math.floor`:
   $$\text{cellLat} = \left\lfloor \frac{\text{latitude}}{\text{cellSizeDegrees}} \right\rfloor, \quad \text{cellLng} = \left\lfloor \frac{\text{longitude}}{\text{cellSizeDegrees}} \right\rfloor$$
3. **String Key Grouping**: Combine grid indices into a string key (`cellKey = \`${cellLat}_${cellLng}\``) and group matching reports using a hash map:
   $$\text{GridKey} = \text{cellLat} \mathbin{\text{\_}} \text{cellLng}$$
4. **Cluster Formation**: If a grid cell key accumulates $\ge \text{minClusterSize}$ reports (default: 3 reports), a spatial hotspot cluster is formed. The cluster centroid is calculated as the mean latitude and longitude of all reports in that cell.

---

## 2. Latitude Ground Distance Variation

While $1^\circ$ of latitude spans approximately $111 \text{ km}$ everywhere on Earth (yielding a north-south cell height of $0.005 \times 111 \text{ km} \approx 555 \text{ m} \approx 550 \text{ m}$), $1^\circ$ of longitude contracts away from the equator by $\cos(\text{latitude})$:

$$\text{East-West Cell Width (km)} \approx 111 \times \text{cellSizeDegrees} \times \cos(\text{latitude})$$

Consequently, the physical east-west ground width of a $0.005^\circ$ cell varies depending on latitude:
- **Equator ($0^\circ$)**: $\approx 555 \text{ meters} \times 555 \text{ meters}$
- **Hyderabad ($17.44^\circ\text{N}$)**: $\approx 555 \text{ meters (N-S)} \times 530 \text{ meters (E-W)}$
- **Bengaluru ($12.97^\circ\text{N}$)**: $\approx 555 \text{ meters (N-S)} \times 540 \text{ meters (E-W)}$
- **Mid-Latitudes ($40.00^\circ\text{N}$)**: $\approx 555 \text{ meters (N-S)} \times 425 \text{ meters (E-W)}$

---

## 3. Configurable Parameters

| Parameter | Type | Default Value | Description |
| :--- | :---: | :---: | :--- |
| `cellSizeDegrees` | `number` | `0.005` (`0.005°`) | Geographic grid cell step size in degrees (approx. ~550m at equator; ground width contracts with latitude). |
| `minClusterSize` | `number` | `3` | Minimum number of eligible active reports in a grid cell required to trigger a spatial hotspot cluster. |
| `windowDays` | `number` | `30` | Maximum age in days for active unresolved reports to be included in hotspot detection and recurrence matching. |

---

## 4. Worked Example

Suppose four reports are submitted in Hyderabad near Begumpet:
- Report A: `(17.4415, 78.4655)` $\rightarrow$ Grid cell `3488_15693`
- Report B: `(17.4420, 78.4660)` $\rightarrow$ Grid cell `3488_15693`
- Report C: `(17.4428, 78.4668)` $\rightarrow$ Grid cell `3488_15693`
- Report D: `(17.4435, 78.4675)` $\rightarrow$ Grid cell `3488_15693`

Since all 4 reports map to grid key `3488_15693`, and $4 \ge 3$, a spatial hotspot cluster is detected with centroid `(17.44245, 78.46645)`.
