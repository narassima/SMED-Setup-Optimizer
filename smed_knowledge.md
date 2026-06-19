# SMED Knowledge Base & Operational Guidelines

This reference contains structured industry research, mathematical parameters, process templates, and rules for compiling single-minute exchange of die (SMED) optimizations.

---

## 1. Mathematical Formulas & Variable Definitions

### Takt Time ($T$)
The reference clock setting the pace of customer demand.
$$T = \frac{\text{Available Production Time}}{\text{Customer Demand (Units)}}$$
*   **Available Production Time**: Shift length minus planned breaks, maintenance meetings, and lunch.
*   **Customer Demand**: The output volume required per shift.

### Process Cycle Efficiency (PCE)
Measures the percentage of lead time that represents true value-added work.
$$\text{PCE} = \frac{\text{Value-Added Time (VA)}}{\text{Total Lead Time (LT)}} \times 100\%$$
*   **Value-Added Time (VA)**: The sum of physical machine work times.
*   **Total Lead Time (LT)**: The total elapsed duration including queue bottlenecks.

### Economic Lot Size ($Q^*$)
Directly influenced by changeover setup cost ($S$) and holding rate ($H$).
$$Q^* = \sqrt{\frac{2 \cdot D \cdot S}{H}}$$
*   **$D$ (Annual Demand)**: Total volume required per year.
*   **$S$ (Setup Cost)**: Proportional to changeover downtime.
*   **$H$ (Carrying Cost)**: Cost to store a unit in inventory.
*   *Key Insight*: Reducing $S$ by **75%** allows reducing batch size $Q^*$ by **50%** without shifting inventory holding targets.

---

## 2. Hard Constraints & Prerequisite Rules

### Sequence Constraints
- A task cannot be moved to "External" if its preceding prerequisite task remains "Internal".
- Staging and prep work must precede installation; cleanup must follow removal.

### Stoppage Constraints
- **Physical Lock**: Steps that physically modify machine internals (e.g., removing a bolting plate) cannot be performed while the machine is running. Redesign requires modular slide-in fixtures.
- **Safety Lock**: Tasks involving electrical hazards, hot platens, or moving parts are safety-locked. They require offline pre-heating or offline testing fixtures to clear.
- **Tooling Lock**: Adjustments requiring the template model in place to center. Resolving this requires standardization of die height or fixed physical stops.
