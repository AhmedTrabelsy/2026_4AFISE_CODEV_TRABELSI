import type { CropVariety, Season } from './types'

export const CROP_VARIETIES: Record<string, CropVariety> = {
  wheat: {
    id: 'wheat',
    name: 'Blé (Wheat)',
    growthDays: 20,
    nitrogenDemand: 2,
    nitrogenFixation: 0,
    waterDemand: 1,
    frostTolerance: 60,
    heatTolerance: 50,
    yieldPerHa: 3.5,
    marketPrice: 200,
    seasonCompatibility: ['autumn', 'spring'],
    rootDepth: 3,
  },
  maize: {
    id: 'maize',
    name: 'Maïs (Maize)',
    growthDays: 25,
    nitrogenDemand: 4,
    nitrogenFixation: 0,
    waterDemand: 3,
    frostTolerance: 20,
    heatTolerance: 70,
    yieldPerHa: 6.0,
    marketPrice: 180,
    seasonCompatibility: ['spring', 'summer'],
    rootDepth: 4,
  },
  legume: {
    id: 'legume',
    name: 'Légumineuse (Legume)',
    growthDays: 18,
    nitrogenDemand: 1,
    nitrogenFixation: 3,
    waterDemand: 2,
    frostTolerance: 50,
    heatTolerance: 40,
    yieldPerHa: 2.0,
    marketPrice: 250,
    seasonCompatibility: ['spring', 'autumn'],
    rootDepth: 2,
  },
  rapeseed: {
    id: 'rapeseed',
    name: 'Colza (Rapeseed)',
    growthDays: 22,
    nitrogenDemand: 3,
    nitrogenFixation: 0,
    waterDemand: 2,
    frostTolerance: 70,
    heatTolerance: 30,
    yieldPerHa: 2.5,
    marketPrice: 350,
    seasonCompatibility: ['autumn', 'spring'],
    rootDepth: 3,
  },
}

export function getVariety(id: string): CropVariety | undefined {
  return CROP_VARIETIES[id]
}
