# Scoring System — Terre & Troupeau

**Project:** Terre & Troupeau  
**Status:** Accepted (M2 implementation aligned)  
**Co-development:** OpenCode (Human–AI)

---

## 1. Overview

The game uses **four competing scores** (0–100 each) that reflect the real tensions of farm management. The player must balance them — no single score can be maximized without trade-offs against the others.

| Score | Range | What It Represents |
|-------|-------|-------------------|
| **Profit** | 0–100 | Economic viability |
| **Soil Health** | 0–100 | Long-term land productivity |
| **Biodiversity** | 0–100 | Ecosystem resilience |
| **Carbon** | 0–100 | Soil carbon sequestration |

## 2. Score Formulas

### 2.1 Profit Score

```
profit = clamp(0, 100, (treasury - 5000) / 10000 * 100)
```

> Current engine constants: `initialTreasury = 5000`, `targetProfitDelta = 10000` (see `calculateScores` in `engine.ts`).

- Based on cash flow relative to a target profit threshold
- Revenue from crop sales, animal products
- Costs: seeds, fertilizer, fuel, equipment maintenance, labor
- Market price fluctuations affect revenue
- **Trade-off:** Intensive farming boosts short-term profit but damages soil and biodiversity

### 2.2 Soil Health Score

```
soilHealth = average(fields.map(f => 
  (f.soil.nitrogen * 0.3) +
  (f.soil.organicMatter * 0.3) +
  (100 - f.soil.compaction) * 0.2 +
  (100 - abs(f.soil.pH - 6.5) / 3.5 * 20) * 0.2
))
```

- Nitrogen availability (30%)
- Organic matter content (30%)
- Low compaction (20%)
- pH near optimal 6.5 (20%)
- **Trade-off:** Tillage and heavy machinery increase compaction; cover crops and crop rotation improve soil

### 2.3 Biodiversity Score

```
biodiversity = average(fields.map(f => f.biodiversityIndex))
```

> `diversityMultiplier` is a balancing lever reserved for future tuning; current engine uses the plain average.

- Per-field biodiversity index based on crop diversity, hedgerows, pollinator presence
- Monoculture penalty: same crop family repeatedly → significant reduction
- Crop rotation bonus
- Fertilizer/pesticide overuse reduces biodiversity
- **Trade-off:** Specializing in one high-value crop increases profit but reduces biodiversity

### 2.4 Carbon Score

```
carbon = average(fields.map(f => f.soil.carbon))
```

> `sequestrationMultiplier` is a balancing lever reserved for future tuning; current engine uses the plain average.

- Based on soil carbon content per field
- Cover crops, reduced tillage, organic matter buildup → carbon ↑
- Overgrazing, bare fallow, intensive tillage → carbon ↓
- **Trade-off:** Practices that build carbon often have lower immediate profit

## 3. Score Interactions (Trade-Off Matrix)

| Action | Profit | Soil | Biodiversity | Carbon |
|--------|--------|------|--------------|--------|
| Intensive monoculture | ⬆️ | ⬇️ | ⬇️⬇️ | ⬇️ |
| Crop rotation | ⬆️ (medium) | ⬆️ | ⬆️ | ⬆️ |
| Cover cropping | ⬇️ (short term) | ⬆️⬆️ | ⬆️ | ⬆️⬆️ |
| Heavy fertilization | ⬆️ | ⬆️ (short) | ⬇️⬇️ | ⬇️ |
| Rotational grazing | ➖ | ⬆️ | ⬆️ | ⬆️ |
| Overgrazing | ⬆️ (short) | ⬇️⬇️ | ⬇️⬇️ | ⬇️⬇️ |
| Irrigation | ⬆️ (drought) | ➖ | ➖ | ➖ |
| Tillage / plowing | ⬆️ (planting) | ⬇️ | ⬇️ | ⬇️ |

## 4. Game Over & Win Conditions

### Game Over (any triggers)

- **Profit collapse:** Treasury below −threshold for 3 consecutive seasons
- **Soil degradation:** Average soil health below 20 for 2 consecutive seasons (land becomes unproductive)
- **Biodiversity collapse:** Average biodiversity below 10 (ecosystem failure, pollinator loss)

### Win Condition

- Survive `N` seasons (default: 8 years / 32 seasons)
- All four scores above 60 at the end
- Treasury positive

## 5. Missions / Goals

| Mission | Objective | Reward |
|---------|-----------|--------|
| "First Harvest" | Harvest any crop | Unlock basic seed varieties |
| "Soil Builder" | Reach Soil Health 70 | Unlock cover crop varieties |
| "Biodiversity Guardian" | Reach Biodiversity 70 | Unlock hedgerow/pollinator bonuses |
| "Carbon Farmer" | Reach Carbon 70 | Carbon credit subsidy unlocked |
| "Regenerative Master" | All scores > 60 simultaneously | Game win condition |

## 6. Seed Bank (Limited Fantasy Element)

Heirloom varieties unlocked through missions:

| Variety | Trait | Agronomic Basis |
|---------|-------|-----------------|
| "Drought Wheat" | Lower water demand | Real drought-tolerant cultivars |
| "Fast Maize" | Shorter growth cycle | Early-maturing varieties |
| "Nitro Clover" | Higher nitrogen fixation | Real legume varieties |
| "Frost Rye" | Higher frost tolerance | Cold-hardy cereal varieties |

Each has real trade-offs: drought wheat may have lower yield, fast maize may need more nitrogen, etc.

## 7. Co-Development Traceability

This scoring system is documented before implementation. It serves as:
- The acceptance criteria for the gamification feature
- A reference for balancing during playtesting
- A section in the final project report (`/rapport/`)
