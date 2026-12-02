# Domain Model — Agriculture et élevage

**Project:** Terre & Troupeau  
**Status:** Draft v1.0  
**Co-development:** OpenCode (Human–AI)

---

## 1. Overview

The domain model structures the software around real agricultural concepts. Entities, processes, and constraints are modeled with fidelity to actual agronomy. The player influences the simulation through management decisions that ripple across interconnected systems.

## 2. Core Entities

### 2.1 Farm

The top-level container. Owns fields, livestock, treasury, equipment, and seed bank.

| Attribute | Type | Description |
|-----------|------|-------------|
| `id` | string | Unique identifier |
| `name` | string | Farm name |
| `treasury` | number (EUR) | Available cash |
| `season` | enum | Spring / Summer / Autumn / Winter |
| `day` | number | Current day within season |
| `year` | number | Current year |
| `fields` | Field[] | Owned parcels |
| `livestock` | Animal[] | Owned animals |
| `equipment` | Equipment[] | Tractors, tools, irrigation |
| `seedBank` | string[] | Unlocked variety IDs (seed bank) |

### 2.2 Field

A parcel of land with independent soil state.

| Attribute | Type | Description |
|-----------|------|-------------|
| `id` | string | Unique identifier |
| `size` | number (hectares) | Field area |
| `soil` | SoilState | Current soil chemistry |
| `crop` | CropInstance \| null | Currently planted crop |
| `biodiversityIndex` | number (0–100) | Local biodiversity level |
| `waterRetention` | number (0–100) | Based on soil organic matter |
| `x`, `y` | number | Position on map canvas |

### 2.3 SoilState

Models soil chemistry and physics per field.

| Attribute | Type | Range | Description |
|-----------|------|-------|-------------|
| `nitrogen` | number | 0–100 | Available nitrogen for crops |
| `organicMatter` | number | 0–100 | Humus / organic content |
| `pH` | number | 3.0–10.0 | Soil acidity/alkalinity (optimal ~6.0–7.0) |
| `compaction` | number | 0–100 | Soil compaction from machinery (0 = loose) |
| `moisture` | number | 0–100 | Current water content |
| `carbon` | number | 0–100 | Sequestered soil carbon |

### 2.4 CropInstance

A crop planted in a specific field.

| Attribute | Type | Description |
|-----------|------|-------------|
| `variety` | CropVariety | Crop type definition |
| `plantingDay` | number | Day it was planted |
| `growthStage` | number (0–100) | Progress to maturity |
| `health` | number (0–100) | Current plant health |
| `waterStress` | number (0–100) | Cumulative water deficit |

### 2.5 CropVariety

Definition of a crop type with real agronomic properties.

| Attribute | Type | Description |
|-----------|------|-------------|
| `id` | string | e.g. "wheat", "maize", "legume", "rapeseed" |
| `name` | string | Display name |
| `growthDays` | number | Days to maturity |
| `nitrogenDemand` | number | N consumed per day |
| `nitrogenFixation` | number | N added to soil (legumes only) |
| `waterDemand` | number | Water consumed per day |
| `frostTolerance` | number (0–100) | Resistance to frost damage |
| `heatTolerance` | number (0–100) | Resistance to heatwave damage |
| `yieldPerHa` | number | Harvest yield (tons/hectare) |
| `marketPrice` | number | EUR per ton (base) |
| `seasonCompatibility` | Season[] | Which seasons it can be planted in |
| `rootDepth` | number | Affects compaction impact and water access |

### 2.6 Animal

Livestock entity.

| Attribute | Type | Description |
|-----------|------|-------------|
| `id` | string | Unique identifier |
| `species` | string | e.g. "cattle", "sheep", "chicken" |
| `count` | number | Number of animals |
| `health` | number (0–100) | Herd health |
| `currentPaddock` | Field \| null | Field currently grazing |
| `daysInPaddock` | number | Days spent in current paddock |

### 2.7 WeatherEvent

Climate events affecting the simulation.

| Attribute | Type | Description |
|-----------|------|-------------|
| `type` | enum | Frost / Heatwave / HeavyRain / Drought / Normal |
| `severity` | number (0–100) | Intensity |
| `durationDays` | number | How long it lasts |
| `startDay` | number | Day of season when event activates |

> Implementation note (M2): weather events are stored at farm level (`farm.weatherEvents`) and applied to all fields during the active window.

### 2.8 Equipment

Farm machinery and tools.

| Attribute | Type | Description |
|-----------|------|-------------|
| `id` | string | e.g. "tractor", "seeder", "irrigation", "plow" |
| `owned` | boolean | Whether player owns it |
| `fuelConsumption` | number | Per use |
| `compactionImpact` | number | Soil compaction added per use |
| `maintenanceCost` | number | Per season |

## 3. Processes

### 3.1 Crop Growth (per day)

```
growth += growthRate(variety, season, temperature)
nitrogen -= variety.nitrogenDemand
waterStress += max(0, variety.waterDemand - availableWater)
health = f(nitrogen, waterStress, weatherEvents, pests)
if growth >= 100 → mature, ready for harvest
```

### 3.2 Soil Nitrogen Cycle (per day)

- Crops consume nitrogen based on variety
- Legumes fix nitrogen (add to soil)
- Organic matter mineralizes → releases nitrogen slowly
- Heavy rain can leach nitrogen (loss)
- Fertilizer application adds nitrogen (but costs money, can harm biodiversity)

### 3.3 Organic Matter Dynamics

- Crop residues after harvest add organic matter
- Cover crops add organic matter
- Tillage / plowing oxidizes organic matter (loss)
- Overgrazing reduces organic matter
- Organic matter improves water retention and nitrogen mineralization

### 3.4 Rotational Grazing

- Animals graze a paddock for N days
- Overgrazing threshold: if daysInPaddock > max, soil degrades, biodiversity drops
- Manure adds nitrogen and organic matter to the grazed field
- Moving animals to a new paddock allows recovery

### 3.5 Weather Effects

| Event | Effect on Crops | Effect on Soil | Effect on Livestock |
|-------|----------------|----------------|---------------------|
| Frost | Damage to sensitive crops | Minimal | Minimal |
| Heatwave | Water stress ↑, growth ↓ | Moisture ↓ | Health ↓ if no shade/water |
| Heavy Rain | Can damage mature crops | Nitrogen leaching, compaction ↑ | Minimal |
| Drought | Water stress ↑↑, yield ↓ | Moisture ↓↓ | Water stress, health ↓ |

### 3.6 Biodiversity Dynamics

- Monoculture (same crop family repeatedly) → biodiversity ↓
- Crop rotation → biodiversity ↑
- Hedgerows / field margins → biodiversity ↑
- Pesticide/fertilizer overuse → biodiversity ↓
- Pollinators affect yield of certain crops

### 3.7 Carbon Sequestration

- Cover crops → carbon ↑
- Reduced tillage → carbon ↑
- Organic matter buildup → carbon ↑
- Overgrazing → carbon ↓
- Bare soil (fallow) → carbon ↓

## 4. Constraints

| Constraint | Description |
|------------|-------------|
| **Season windows** | Crops can only be planted in compatible seasons |
| **Labor/time** | *Planned (M5)* — player has limited actions per day (energy constraint) |
| **Capital** | Purchases limited by treasury |
| **Equipment** | Some operations require owned equipment |
| **Soil limits** | pH is clamped to 3.0–10.0; optimal pH is ~6.5. Growth penalty outside 5.5–7.5 is a design target (not yet enforced in engine growth) |
| **Overgrazing** | Paddock degradation if animals stay too long |
| **Water** | Irrigation requires equipment and water source |

## 5. Player Actions (Domain Operations)

| Action | Precondition | Effects |
|--------|--------------|---------|
| `plant(field, variety)` | Season compatible, variety in seed bank, field empty | CropInstance created, treasury − 100 seed cost *(treasury guard: planned)* |
| `harvest(field)` | Crop mature | Yield added to inventory, treasury + revenue, soil nitrogen − |
| `graze(animals, field)` | Animals owned, field has grass | Manure added, grass consumed, daysInPaddock +1 |
| `movePaddock(animals, field)` | Animals owned, target field available | currentPaddock changed, daysInPaddock reset |
| `fertilize(field, type)` | Tractor owned, treasury ≥ cost | Soil nitrogen +, organic matter +/− (organic), treasury − cost, biodiversity − (synthetic) |
| `irrigate(field)` | Irrigation equipment owned | Soil moisture +, treasury − 30 *(treasury guard: planned)* |
| `purchase(item)` | Treasury ≥ cost | Item added, treasury − cost |
| `rest()` | *Planned (M5)* | Day advances, energy restored |

## 6. Domain Invariants

- Soil nitrogen ≥ 0 and ≤ 100
- Soil pH between 3.0 and 10.0
- Field crop growth stage between 0 and 100
- Animal health between 0 and 100
- Treasury can go negative (debt) but triggers game-over risk
- Crop variety season compatibility is respected at planting time

## 7. Co-Development Traceability

This domain model was developed through spec-driven development:
- Written **before** simulation engine implementation
- Reviewed and updated as simulation reveals edge cases
- Serves as the single source of truth for domain entities and processes
- Any change to domain logic must be reflected here first
