import { GoogleGenAI } from '@google/genai';

export interface NutritionRequestInput {
  productName: string;
  fodderType: string;
  weightKg: number;
  animalType: 'buffalo' | 'cow' | 'heifer' | 'bull';
  animalCount: number;
  milkYieldLiters: number;
  moistureHint: 'fresh' | 'wet' | 'dry';
  lang: 'en' | 'ur';
}

export interface NutritionAnalysisResult {
  productName: string;
  dryMatterPct: number;
  crudeProteinPct: number;
  tdnEnergyPct: number;
  ndfFiberPct: number;
  moisturePct: number;
  calciumPct: number;
  phosphorusPct: number;
  meMjPerKgDm: number;
  totalDryMatterKg: number;
  totalProteinKg: number;
  recommendedDailyKgPerAnimal: number;
  estimatedDaysForHerd: number;
  summary: string;
  bestFor: string;
  feedingTips: string[];
}

const NUTRITION_SCHEMA = {
  type: 'object',
  properties: {
    productName: { type: 'string' },
    dryMatterPct: { type: 'number' },
    crudeProteinPct: { type: 'number' },
    tdnEnergyPct: { type: 'number' },
    ndfFiberPct: { type: 'number' },
    moisturePct: { type: 'number' },
    calciumPct: { type: 'number' },
    phosphorusPct: { type: 'number' },
    meMjPerKgDm: { type: 'number' },
    totalDryMatterKg: { type: 'number' },
    totalProteinKg: { type: 'number' },
    recommendedDailyKgPerAnimal: { type: 'number' },
    estimatedDaysForHerd: { type: 'number' },
    summary: { type: 'string' },
    bestFor: { type: 'string' },
    feedingTips: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'productName',
    'dryMatterPct',
    'crudeProteinPct',
    'tdnEnergyPct',
    'ndfFiberPct',
    'moisturePct',
    'calciumPct',
    'phosphorusPct',
    'meMjPerKgDm',
    'totalDryMatterKg',
    'totalProteinKg',
    'recommendedDailyKgPerAnimal',
    'estimatedDaysForHerd',
    'summary',
    'bestFor',
    'feedingTips',
  ],
};

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function validateNutritionInput(raw: Record<string, unknown>): NutritionRequestInput {
  const productName = String(raw.productName || 'Mix Grass')
    .trim()
    .slice(0, 120);
  const fodderType = String(raw.fodderType || 'green_grass')
    .trim()
    .slice(0, 40);
  const animalRaw = String(raw.animalType || 'buffalo');
  const animalType: NutritionRequestInput['animalType'] =
    animalRaw === 'cow' || animalRaw === 'heifer' || animalRaw === 'bull' ? animalRaw : 'buffalo';
  const moistureRaw = String(raw.moistureHint || 'fresh');
  const moistureHint: NutritionRequestInput['moistureHint'] =
    moistureRaw === 'wet' || moistureRaw === 'dry' ? moistureRaw : 'fresh';
  const lang: 'en' | 'ur' = raw.lang === 'ur' ? 'ur' : 'en';

  return {
    productName: productName || 'Mix Grass',
    fodderType,
    weightKg: clampNum(raw.weightKg, 1, 50000, 40),
    animalType,
    animalCount: Math.round(clampNum(raw.animalCount, 1, 1000, 10)),
    milkYieldLiters: clampNum(raw.milkYieldLiters, 0, 80, 12),
    moistureHint,
    lang,
  };
}

export async function calculateAiNutrition(
  input: NutritionRequestInput
): Promise<NutritionAnalysisResult> {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const languageRule =
    input.lang === 'ur'
      ? 'Write summary, bestFor, and feedingTips strictly in natural Pakistani Urdu. Always use کتر instead of گھاس for chopped fodder (e.g., مکس کتر, مکئی کتر; describe Mix Grass as نیپیئر اور مکئی کتر کا مکس; never write گھاس).'
      : 'Write summary, bestFor, and feedingTips in clear, practical English for Karachi dairy farm owners. Refer to the mixed fodder as Mix Grass (mix of Napier and Maize grass).';

  const prompt = [
    `Calculate realistic dairy cattle nutrition values for this fodder lot from Karachi, Pakistan:`,
    `- Product: ${input.productName} (category: ${input.fodderType})`,
    `- Lot Weight (as-fed): ${input.weightKg} kg`,
    `- Moisture Condition: ${input.moistureHint}`,
    `- Herd: ${input.animalCount} ${input.animalType}(s), average milk yield ${input.milkYieldLiters} liters/day per animal`,
    ``,
    `Return accurate JSON matching the schema where:`,
    `- Percentages are on a standard Dry Matter (DM) basis (except dryMatterPct and moisturePct which sum to ~100).`,
    `- totalDryMatterKg = weightKg * (dryMatterPct / 100).`,
    `- totalProteinKg = totalDryMatterKg * (crudeProteinPct / 100).`,
    `- recommendedDailyKgPerAnimal = practical as-fed kg/head/day of this fodder.`,
    `- estimatedDaysForHerd = how many days ${input.weightKg} kg lasts for ${input.animalCount} animals at that daily intake.`,
    `- feedingTips = 3 short actionable farm tips (include roughage/concentrate balance & fresh water advice).`,
  ].join('\n');

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: prompt,
    system_instruction: `You are a dairy livestock nutritionist advising farms in Cattle Colony and Memon Goth, Karachi. Return precise numeric fodder analysis values grounded in NRC/tropical dairy fodder tables. ${languageRule}`,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: NUTRITION_SCHEMA,
    },
    store: false,
  });

  const outputText = interaction.output_text;
  if (!outputText) {
    throw new Error('AI returned an empty nutrition response.');
  }

  const parsed = JSON.parse(outputText) as NutritionAnalysisResult;
  return parsed;
}
