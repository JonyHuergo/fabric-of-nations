/**
 * P5b (D-146): the authored catalogue of the 1900 world — the 59 goods (docs/P5B_PLAN.md
 * §1) and the building recipes that make them. Every quantity here is a provisional
 * planning value with its reasoning in the comment or in `docs/P5B_PLAN.md` §1; the
 * builder (`build-goods-1900.mjs`) turns them into validated definitions, derives the
 * reference prices from the cited source rows and sizes outputs per throughput unit.
 *
 * Goods 0-7 keep the ids, keys and P2b prices of the existing catalogue (C-18); only
 * their names change. Goods 8-56 follow the plan's catalogue order; good 57, jewellery and
 * plate, was added by the designer's decision of 2026-11-08 (D-152), and good 58, raw silk, by
 * the designer's request of the same day (D-148 additions, item 12). Good 60, bast fibre, is the
 * P7 close's fibre good (D-166).
 */

/** Goods: [id, key, name, unit, category, group, storable, tradeable]. */
export const GOODS = [
  [0, "grain", "Grain", "kg", "food", "food-agriculture"],
  [1, "livestock", "Meat", "kg", "food", "food-agriculture"],
  [2, "fish", "Fish", "kg", "food", "food-agriculture"],
  [3, "cotton", "Cotton", "kg", "raw", "fibres-forest"],
  [4, "wool", "Wool", "kg", "raw", "fibres-forest"],
  [5, "textiles", "Textiles", "kg", "industrial", "industrial-materials"],
  [6, "clothing", "Clothing", "garment", "industrial", "consumer-manufactures"],
  [7, "food-products", "Processed food and drink", "kg", "food", "food-agriculture"],
  [8, "dairy", "Dairy and eggs", "kg milk-eq.", "food", "food-agriculture"],
  [9, "produce", "Fruit and vegetables", "kg", "food", "food-agriculture"],
  [10, "sugar", "Sugar", "kg", "food", "food-agriculture"],
  [11, "coffee-tea-cocoa", "Coffee, tea and cocoa", "kg", "food", "food-agriculture"],
  [12, "tobacco", "Tobacco", "kg", "raw", "food-agriculture"],
  [13, "rubber", "Rubber", "kg", "raw", "fibres-forest"],
  [14, "timber", "Timber", "m³", "raw", "fibres-forest"],
  [15, "paper", "Paper", "t", "industrial", "fibres-forest"],
  [16, "coal", "Coal", "t", "raw", "mining"],
  [17, "crude-oil", "Crude oil", "t", "raw", "mining"],
  [18, "natural-gas", "Natural gas", "1,000 m³", "raw", "mining", true, true, "pipelines"],
  [19, "iron-ore", "Iron ore", "t Fe", "raw", "mining"],
  [20, "copper-ore", "Copper ore", "t Cu", "raw", "mining"],
  [21, "bauxite", "Bauxite", "t", "raw", "mining"],
  [22, "nitrates", "Nitrates", "t N", "raw", "mining"],
  [23, "uranium", "Uranium", "t U", "raw", "mining"],
  [24, "tin", "Tin", "t", "raw", "mining"],
  [25, "gold", "Gold", "kg", "raw", "mining"],
  [26, "silver", "Silver", "kg", "raw", "mining"],
  [27, "kerosene", "Kerosene", "t", "industrial", "energy"],
  [28, "petrol", "Petrol", "t", "industrial", "energy"],
  [29, "fuel-oil", "Diesel and fuel oil", "t", "industrial", "energy"],
  [30, "electricity", "Electricity", "MWh", "industrial", "energy", false, false],
  [31, "steel", "Steel", "t", "industrial", "industrial-materials"],
  [32, "copper", "Copper", "t", "industrial", "industrial-materials"],
  [33, "aluminium", "Aluminium", "t", "industrial", "industrial-materials"],
  [34, "chemicals", "Chemicals", "t", "industrial", "industrial-materials"],
  [35, "fertiliser", "Fertiliser", "t nutrient", "industrial", "industrial-materials"],
  [36, "plastics", "Plastics", "t", "industrial", "industrial-materials"],
  [37, "construction-materials", "Construction materials", "t", "industrial", "industrial-materials"],
  [38, "machinery", "Machinery", "t", "industrial", "capital-equipment"],
  [39, "electrical-equipment", "Electrical equipment", "t", "industrial", "capital-equipment"],
  [40, "electronic-components", "Electronic components", "unit-eq.", "industrial", "capital-equipment"],
  [41, "motor-vehicles", "Motor vehicles", "vehicle", "industrial", "capital-equipment"],
  [42, "aircraft", "Aircraft", "t airframe", "industrial", "capital-equipment"],
  [43, "ships", "Ships", "gross tonne", "industrial", "capital-equipment"],
  [44, "armaments", "Armaments", "equipment unit", "industrial", "capital-equipment"],
  [45, "household-goods", "Household goods", "unit-eq.", "industrial", "consumer-manufactures"],
  [46, "appliances", "Household appliances", "appliance", "luxury", "consumer-manufactures"],
  [47, "radios", "Radios", "device", "luxury", "consumer-manufactures"],
  [48, "televisions", "Televisions", "device", "luxury", "consumer-manufactures"],
  [49, "computers", "Computers", "device", "luxury", "consumer-manufactures"],
  [50, "mobile-phones", "Mobile phones", "device", "luxury", "consumer-manufactures"],
  [51, "pharmaceuticals", "Pharmaceuticals", "dose-eq.", "industrial", "consumer-manufactures"],
  [52, "commerce", "Commerce", "service unit", "service", "services", false, false],
  [53, "transport-services", "Transport services", "service unit", "service", "services", false, false],
  [54, "communication", "Communication", "service unit", "service", "services", false, false],
  [55, "finance-services", "Finance and professional services", "service unit", "service", "services", false, false],
  [56, "personal-services", "Personal and recreation services", "service unit", "service", "services", false, false],
  // D-152: jewellery, plate and watch cases, made from gold and silver by jewellers; a
  // luxury need. 1 unit = 1 US dollar of 1900 wares at wholesale.
  [57, "jewellery", "Jewellery and plate", "unit-eq.", "luxury", "consumer-manufactures"],
  // D-148 additions, item 12 (designer, 2026-11-08): raw silk, reeled from the cocoon by
  // sericulture farms and bought by textile mills.
  [58, "silk", "Raw silk", "kg", "raw", "fibres-forest"],
  // P6 (D-153, plan §4.3): one standard dwelling, built by residential builders and bought
  // by households with their saving; storable (a builder's unsold houses), never shipped.
  [59, "dwelling", "Dwelling", "dwelling", "industrial", "capital-equipment", true, false],
  // P7 close (D-166; P7 plan §8, option Q16a, designer 2026-11-15): flax, hemp and jute fibre,
  // retted and scutched (flax, hemp) or baled (jute), as the mills bought it; spun and woven
  // into the existing textiles good by the bast-fibre mill.
  [60, "bast-fibre", "Bast fibre (flax, hemp, jute)", "kg", "raw", "fibres-forest"],
];

/**
 * S1 §45.16 (O6 step 2, Q201 (a)): tonnes carried per unit of each good that is carried between a
 * province and its market's hub (storable and tradeable). Authored from the unit's definition,
 * PROVISIONAL: a unit's mass is the mass carried, so a good shipped in a concentrated form counts
 * that form. Goods that are never carried (electricity, services, dwellings) have none.
 */
/**
 * S1 §45.22 (O6 step 4, Q212 (a)): the goods whose 1900 reference price was observed at the
 * producer (a value at the mine, the well or the works, or a national unit value), so they open
 * from their producing provinces. The evidence is each good's price row in build-goods-1900.mjs.
 * Goods priced from 1990 producer prices (basis "1990-producer") are producer-priced too. Every
 * other good was priced at a market (wholesale quotations in New York, Chicago or Liverpool,
 * import or export values, or a defined unit at wholesale) and opens from its hub.
 */
export const PRICE_OBSERVED_AT_PRODUCER = new Set([
  "coal", // price-bituminous-coal-mine: value at the mine / tonnage
  "natural-gas", // energy parity with that coal
  "crude-oil", // price-crude-petroleum: spot value at the wells
  "iron-ore", // price-iron-ore-mines: value at the mines
  "bauxite", // price-bauxite-us: DS-140 unit value
  "steel", // price-steel-billets-ds140: DS-140 unit value
  "aluminium", // price-aluminum-pittsburg: at the works' city
  "electricity", // price-electricity-water-stations-1902: at the stations
  "machinery", // from steel's unit value
  "electrical-equipment", // from steel's and copper's values (steel's unit value dominates)
  "ships", // a cargo steamer's price at the yard (provisional)
]);

const KG = 0.001;
export const TONNES_PER_UNIT = {
  // Goods counted in kilograms or tonnes: the unit.
  grain: KG, livestock: KG, fish: KG, cotton: KG, wool: KG, textiles: KG, "food-products": KG,
  produce: KG, sugar: KG, "coffee-tea-cocoa": KG, tobacco: KG, rubber: KG, gold: KG, silver: KG,
  silk: KG, "bast-fibre": KG,
  paper: 1, coal: 1, "crude-oil": 1, bauxite: 1, tin: 1, kerosene: 1, petrol: 1, "fuel-oil": 1,
  steel: 1, copper: 1, aluminium: 1, chemicals: 1, plastics: 1, "construction-materials": 1,
  machinery: 1, "electrical-equipment": 1,
  dairy: KG, // kg of milk equivalent: fluid milk; butter and cheese carry less
  clothing: 0.0005, // a typical garment, about 0.5 kg
  timber: 0.7, // sawn and round wood, 0.5 to 0.9 t a cubic metre
  "natural-gas": 0.75, // 1,000 m³ at standard conditions, about 0.75 kg a m³ (a pipeline mode comes with S9)
  "iron-ore": 1.7, // a tonne of Fe as ore of about 60 % Fe
  "copper-ore": 4, // a tonne of Cu as concentrate of about 25 % Cu
  nitrates: 6.1, // a tonne of N as Chilean saltpetre, NaNO3, 16.5 % N
  uranium: 1.2, // a tonne of U as ore concentrate (U3O8)
  fertiliser: 4, // a tonne of nutrient as mixed fertiliser of about 25 % nutrient
  "motor-vehicles": 1.2, // a car or light lorry
  aircraft: 1, // a tonne of airframe
  ships: 0, // a ship sails itself to its buyer
  armaments: 1.5, // a field gun with limber, at the unit's value
  "household-goods": 0.0015, // furniture and ironmongery, about 1.5 kg a unit-eq. (15.7 RUSD)
  jewellery: 0.000005, // about 5 g a unit-eq. (15.7 RUSD)
  "electronic-components": 0.00001, // about 10 g a unit-eq. (1 RUSD)
  appliances: 0.04, // from a 5 kg iron to a 70 kg washer
  radios: 0.005, // a typical set of its period
  televisions: 0.02,
  computers: 0.01,
  "mobile-phones": 0.0002,
  pharmaceuticals: 0.000001, // about 1 g a dose-eq.
};

/**
 * Maintenance of electrical plant (power stations, post and telegraph): electrical
 * equipment, the rest as the default mix (provisional; D-146 A6, D-148).
 */
/** Output elasticity of a minor optional material (D-148, provisional). */
const MINOR_INPUT_ELASTICITY = 0.05;

const ELECTRICAL_MAINTENANCE = { "electrical-equipment": 0.5, machinery: 0.25, "construction-materials": 0.25 };

/**
 * New building definitions. Recipes are per unit of the first output (`perOutput`):
 * inputs, further joint outputs and optional inputs are physical units per unit of the
 * main output; the builder sizes the main output per throughput unit (1,000 jobs) so
 * that a level at US 1900 wages and reference prices earns its wage bill ÷ labour
 * share + upkeep (the P2b rule, D-135 A3), i.e. technique 1 in the United States.
 *
 * Fields: key, name, sector, main output, inputs {good: perOutput}, jobs {profession:
 * share}, gate (technology key or null), extracts, landUse, maxAbsLatitudeDeg,
 * jointOutputs {good: perOutput}, optionalInputs {good: [perOutput, elasticity]},
 * maintenanceMix {good: share of the maintenance value} where it differs from
 * MAINTENANCE_MIX.
 *
 * Minor materials are optional inputs (bought when the market has them; output falls by
 * MINOR_INPUT_ELASTICITY when it has none), so one missing import does not stop a works
 * (D-148). 1900 buyers (D-148, provisional quantities): rubber goes to belting, hose and tyres
 * (transport companies, 0.5 g per service unit, about 1.7 % of its value; world 1900 use was about 53 kt) and to cable insulation (electrical works,
 * 10 kg per t); aluminium to cooking utensils (housewares, 10 g per unit, about 1 % of
 * its value); tin to bearing metal and solder (machine and electrical works, 5 kg per t).
 */
export const BUILDINGS = [
  // Food and agriculture
  { key: "dairy-farm", name: "Dairy Farm", sector: "agriculture", output: "dairy", inputs: { grain: 0.3 }, jobs: { peasants: 1 }, landUse: "pasture" },
  { key: "market-garden", name: "Market Garden", sector: "agriculture", output: "produce", inputs: {}, jobs: { peasants: 1 }, landUse: "cropland" },
  { key: "sugar-estate", name: "Sugar Estate", sector: "agriculture", output: "sugar", inputs: {}, jobs: { peasants: 0.8, laborers: 0.2 }, landUse: "cropland", maxAbsLatitudeDeg: 32 },
  { key: "beet-sugar-works", name: "Beet Sugar Works", sector: "food-processing", output: "sugar", inputs: { coal: 0.0005 }, jobs: { peasants: 0.5, laborers: 0.5 }, landUse: "cropland" },
  { key: "plantation", name: "Plantation (coffee, tea, cocoa)", sector: "agriculture", output: "coffee-tea-cocoa", inputs: {}, jobs: { peasants: 1 }, landUse: "cropland", maxAbsLatitudeDeg: 36 },
  { key: "tobacco-farm", name: "Tobacco Farm", sector: "agriculture", output: "tobacco", inputs: {}, jobs: { peasants: 1 }, landUse: "cropland" },
  { key: "cotton-farm", name: "Cotton Farm", sector: "agriculture", output: "cotton", inputs: {}, jobs: { peasants: 1 }, landUse: "cropland", maxAbsLatitudeDeg: 42 },
  { key: "food-and-drink-works", name: "Food and Drink Works", sector: "food-processing", output: "food-products", inputs: { grain: 0.5, sugar: 0.05, produce: 0.2, coal: 0.0003 }, jobs: { laborers: 0.8, clerks: 0.2 } },
  // Fibres and forest
  { key: "rubber-estate", name: "Rubber Estate", sector: "agriculture", output: "rubber", inputs: {}, jobs: { peasants: 1 }, maxAbsLatitudeDeg: 15 },
  { key: "synthetic-rubber-plant", name: "Synthetic Rubber Plant", sector: "manufacturing", output: "rubber", inputs: { chemicals: 0.0008, "crude-oil": 0.0015 }, jobs: { laborers: 0.8, clerks: 0.2 }, gate: "petrochemicals" },
  { key: "logging-camp", name: "Logging Camp and Sawmill", sector: "mining", output: "timber", inputs: {}, jobs: { laborers: 1 }, extracts: "timber" },
  { key: "paper-mill", name: "Paper Mill", sector: "manufacturing", output: "paper", inputs: { timber: 3, chemicals: 0.15, coal: 1.5 }, jobs: { laborers: 0.9, clerks: 0.1 } },
  // Mining
  { key: "coal-mine", name: "Coal Mine", sector: "mining", output: "coal", inputs: {}, jobs: { laborers: 1 }, extracts: "coal" },
  { key: "oil-field", name: "Oil Field", sector: "mining", output: "crude-oil", inputs: {}, jobs: { laborers: 1 }, extracts: "oil" },
  { key: "gas-field", name: "Gas Field", sector: "mining", output: "natural-gas", inputs: {}, jobs: { laborers: 1 }, extracts: "gas" },
  { key: "iron-mine", name: "Iron Mine", sector: "mining", output: "iron-ore", inputs: {}, jobs: { laborers: 1 }, extracts: "iron" },
  { key: "copper-mine", name: "Copper Mine", sector: "mining", output: "copper-ore", inputs: { coal: 2 }, jobs: { laborers: 1 }, extracts: "copper" },
  { key: "bauxite-mine", name: "Bauxite Mine", sector: "mining", output: "bauxite", inputs: {}, jobs: { laborers: 1 }, extracts: "bauxite" },
  { key: "nitrate-works", name: "Nitrate Works (oficina)", sector: "mining", output: "nitrates", inputs: { coal: 3 }, jobs: { laborers: 1 }, extracts: "nitrate" },
  { key: "uranium-mine", name: "Uranium Mine", sector: "mining", output: "uranium", inputs: {}, jobs: { laborers: 1 }, extracts: "uranium", gate: "nuclear-power" },
  { key: "tin-mine", name: "Tin Mine and Smelter", sector: "mining", output: "tin", inputs: { coal: 2 }, jobs: { laborers: 1 }, extracts: "tin" },
  { key: "gold-mine", name: "Gold Mine", sector: "mining", output: "gold", inputs: { chemicals: 0.05 }, jobs: { laborers: 1 }, extracts: "gold" },
  { key: "silver-mine", name: "Silver Mine", sector: "mining", output: "silver", inputs: { chemicals: 0.005 }, jobs: { laborers: 1 }, extracts: "silver" },
  // Energy (refinery joint yields: Census 1900 refining is about 58 % illuminating oil,
  // 13 % naphtha and gasoline, the rest fuel oil, residuum and lubricants; provisional)
  { key: "oil-refinery", name: "Oil Refinery", sector: "energy", output: "kerosene", inputs: { "crude-oil": 1 / 0.58 }, jointOutputs: { petrol: 0.13 / 0.58, "fuel-oil": 0.25 / 0.58 }, jobs: { laborers: 0.9, clerks: 0.1 } },
  { key: "coal-power-station", name: "Coal Power Station", sector: "energy", output: "electricity", inputs: { coal: 3 }, jobs: { laborers: 0.8, clerks: 0.2 }, gate: "electrical-generation", maintenanceMix: ELECTRICAL_MAINTENANCE },
  { key: "oil-power-station", name: "Oil Power Station", sector: "energy", output: "electricity", inputs: { "fuel-oil": 0.6 }, jobs: { laborers: 0.8, clerks: 0.2 }, gate: "electrical-generation", maintenanceMix: ELECTRICAL_MAINTENANCE },
  { key: "gas-power-station", name: "Gas Power Station", sector: "energy", output: "electricity", inputs: { "natural-gas": 0.6 }, jobs: { laborers: 0.8, clerks: 0.2 }, gate: "electrical-generation", maintenanceMix: ELECTRICAL_MAINTENANCE },
  { key: "hydro-station", name: "Hydroelectric Station", sector: "energy", output: "electricity", inputs: {}, jobs: { laborers: 0.8, clerks: 0.2 }, gate: "electrical-generation", maintenanceMix: ELECTRICAL_MAINTENANCE, usesHydroPotential: true },
  { key: "nuclear-station", name: "Nuclear Power Station", sector: "energy", output: "electricity", inputs: { uranium: 0.00003 }, jobs: { laborers: 0.6, clerks: 0.2, academics: 0.2 }, gate: "nuclear-power", maintenanceMix: ELECTRICAL_MAINTENANCE },
  // Industrial materials
  { key: "steel-works", name: "Steel Works", sector: "manufacturing", output: "steel", inputs: { "iron-ore": 1.05, coal: 2 }, jobs: { laborers: 0.95, clerks: 0.05 }, gate: "steelmaking" },
  { key: "copper-smelter", name: "Copper Smelter and Refinery", sector: "manufacturing", output: "copper", inputs: { "copper-ore": 1.02, coal: 1.5 }, jobs: { laborers: 0.95, clerks: 0.05 } },
  { key: "aluminium-works", name: "Aluminium Works", sector: "manufacturing", output: "aluminium", inputs: { bauxite: 4, electricity: 22, coal: 0.6 }, jobs: { laborers: 0.9, clerks: 0.1 }, gate: "electrical-generation" },
  { key: "alkali-and-acid-works", name: "Alkali and Acid Works", sector: "manufacturing", output: "chemicals", inputs: { coal: 2 }, optionalInputs: { nitrates: [0.02, MINOR_INPUT_ELASTICITY] }, jobs: { laborers: 0.85, clerks: 0.1, academics: 0.05 } },
  { key: "petrochemical-plant", name: "Petrochemical Plant", sector: "manufacturing", output: "chemicals", inputs: { "crude-oil": 1.2 }, jobs: { laborers: 0.8, clerks: 0.1, academics: 0.1 }, gate: "petrochemicals" },
  { key: "fertiliser-works", name: "Fertiliser Works", sector: "manufacturing", output: "fertiliser", inputs: { nitrates: 0.8, chemicals: 0.5 }, jobs: { laborers: 0.9, clerks: 0.1 }, gate: "chemical-fertilizer" },
  { key: "nitrogen-fixation-plant", name: "Nitrogen Fixation Plant", sector: "manufacturing", output: "fertiliser", inputs: { "natural-gas": 1.5, electricity: 2 }, jobs: { laborers: 0.8, clerks: 0.1, academics: 0.1 }, gate: "nitrogen-fixation" },
  { key: "plastics-plant", name: "Plastics Plant", sector: "manufacturing", output: "plastics", inputs: { chemicals: 1.2, "crude-oil": 0.3 }, jobs: { laborers: 0.8, clerks: 0.1, academics: 0.1 }, gate: "plastics" },
  { key: "cement-and-brick-works", name: "Cement and Brick Works", sector: "manufacturing", output: "construction-materials", inputs: { coal: 0.25 }, jobs: { laborers: 1 } },
  { key: "synthetic-fibre-plant", name: "Synthetic Fibre Plant", sector: "textiles", output: "textiles", inputs: { chemicals: 0.0012 }, jobs: { laborers: 0.8, clerks: 0.1, academics: 0.1 }, gate: "synthetic-fibers" },
  // Capital and transport equipment
  { key: "machine-works", name: "Machine Works", sector: "manufacturing", output: "machinery", inputs: { steel: 1.1, coal: 1 }, optionalInputs: { copper: [0.03, MINOR_INPUT_ELASTICITY], tin: [0.005, MINOR_INPUT_ELASTICITY] }, jobs: { laborers: 0.85, clerks: 0.15 } },
  { key: "electrical-works", name: "Electrical Works", sector: "manufacturing", output: "electrical-equipment", inputs: { copper: 0.4, steel: 0.7 }, optionalInputs: { rubber: [10, MINOR_INPUT_ELASTICITY], tin: [0.005, MINOR_INPUT_ELASTICITY] }, jobs: { laborers: 0.8, clerks: 0.15, academics: 0.05 }, gate: "electrical-generation" },
  { key: "electronics-plant", name: "Electronics Plant", sector: "manufacturing", output: "electronic-components", inputs: { chemicals: 0.00002, plastics: 0.00002, copper: 0.00001 }, jobs: { laborers: 0.6, clerks: 0.2, academics: 0.2 }, gate: "transistors" },
  { key: "motor-works", name: "Motor Works", sector: "manufacturing", output: "motor-vehicles", inputs: { steel: 1.0, rubber: 50, machinery: 0.1, textiles: 10, "construction-materials": 0.03 }, jobs: { laborers: 0.85, clerks: 0.15 }, gate: "internal-combustion" },
  { key: "aircraft-works", name: "Aircraft Works", sector: "manufacturing", output: "aircraft", inputs: { aluminium: 0.7, machinery: 0.3, "electronic-components": 20000 }, jobs: { laborers: 0.7, clerks: 0.15, academics: 0.15 }, gate: "air-transport" },
  { key: "shipyard", name: "Shipyard", sector: "manufacturing", output: "ships", inputs: { steel: 0.45, machinery: 0.1, timber: 0.3 }, jobs: { laborers: 0.9, clerks: 0.1 } },
  { key: "arsenal", name: "Arsenal", sector: "manufacturing", output: "armaments", inputs: { steel: 0.5, chemicals: 0.05, machinery: 0.05 }, jobs: { laborers: 0.85, clerks: 0.15 } },
  // Consumer manufactures
  { key: "furniture-works", name: "Furniture and Housewares Works", sector: "manufacturing", output: "household-goods", inputs: { timber: 0.02, textiles: 0.3 }, optionalInputs: { steel: [0.0002, MINOR_INPUT_ELASTICITY], aluminium: [0.00001, MINOR_INPUT_ELASTICITY] }, jobs: { laborers: 0.9, clerks: 0.1 } },
  { key: "appliance-works", name: "Appliance Works", sector: "manufacturing", output: "appliances", inputs: { steel: 0.06, "electrical-equipment": 0.01, plastics: 0.01 }, jobs: { laborers: 0.85, clerks: 0.15 }, gate: "refrigeration" },
  { key: "radio-works", name: "Radio Works", sector: "manufacturing", output: "radios", inputs: { "electrical-equipment": 0.003, plastics: 0.001 }, jobs: { laborers: 0.8, clerks: 0.2 }, gate: "radio" },
  { key: "television-works", name: "Television Works", sector: "manufacturing", output: "televisions", inputs: { "electronic-components": 60, plastics: 0.005 }, jobs: { laborers: 0.8, clerks: 0.2 }, gate: "television" },
  { key: "computer-works", name: "Computer Works", sector: "manufacturing", output: "computers", inputs: { "electronic-components": 600, plastics: 0.005 }, jobs: { laborers: 0.6, clerks: 0.2, academics: 0.2 }, gate: "personal-computers" },
  { key: "phone-works", name: "Mobile Phone Works", sector: "manufacturing", output: "mobile-phones", inputs: { "electronic-components": 150, plastics: 0.0002 }, jobs: { laborers: 0.6, clerks: 0.2, academics: 0.2 }, gate: "mobile-telephony" },
  // D-152: the jewellers' work is the value added; the gold and silver per unit come from
  // the Director of the Mint's 1900 industrial consumption (new metal only) and the
  // provisional metal share of value (`metalRecipe`, filled by the builder). Jewellers
  // are labourers and clerks until P7 adds artisan professions (provisional).
  { key: "jewellery-workshop", name: "Jeweller and Silversmith", sector: "manufacturing", output: "jewellery", inputs: {}, metalRecipe: true, jobs: { laborers: 0.8, clerks: 0.2 } },
  { key: "pharmaceutical-works", name: "Pharmaceutical Works", sector: "manufacturing", output: "pharmaceuticals", inputs: { chemicals: 0.00001 }, jobs: { laborers: 0.6, clerks: 0.2, academics: 0.2 } },
  // Services (jobs from the five current professions; P7 adds the rest)
  { key: "trading-house", name: "Trading House", sector: "services", output: "commerce", inputs: { paper: 0.000002 }, jobs: { clerks: 0.6, laborers: 0.4 } },
  { key: "transport-company", name: "Railway and Shipping Company", sector: "services", output: "transport-services", inputs: { coal: 0.004 }, optionalInputs: { rubber: [0.0005, MINOR_INPUT_ELASTICITY] }, jobs: { laborers: 0.8, clerks: 0.2 }, maintenanceMix: { ships: 0.4, machinery: 0.4, "construction-materials": 0.2 } },
  { key: "post-and-telegraph", name: "Post and Telegraph Office", sector: "services", output: "communication", inputs: {}, jobs: { clerks: 0.7, laborers: 0.3 }, maintenanceMix: ELECTRICAL_MAINTENANCE },
  { key: "bank-and-office", name: "Bank and Office", sector: "services", output: "finance-services", inputs: { paper: 0.000003 }, jobs: { clerks: 0.7, capitalists: 0.15, academics: 0.15 } },
  { key: "personal-services", name: "Personal and Recreation Services", sector: "services", output: "personal-services", inputs: {}, jobs: { laborers: 0.7, clerks: 0.3 } },
  // D-148 additions, item 12 (appended so earlier definition ids stay): sericulture —
  // mulberry, silkworms and reeling, a peasant craft in 1900 (Lyons, Lombardy, the Levant,
  // China, Japan); crop band to 46° (Friuli and Tyrol), provisional.
  { key: "silk-farm", name: "Sericulture and Silk Reeling", sector: "agriculture", output: "silk", inputs: {}, jobs: { peasants: 1 }, landUse: "cropland", maxAbsLatitudeDeg: 46 },
  // P6 (D-153, plan §4.3; appended so earlier definition ids stay): residential building.
  // Materials per dwelling from the P6 source row dwellingRecipe (provisional): lumber,
  // brick, lime and cement, nails and hardware, paint and glass; the rest of the price is
  // building labour (D-135 A3 sizing).
  { key: "residential-builder", name: "Residential Builder", sector: "manufacturing", output: "dwelling", inputs: { timber: 40, "construction-materials": 25, steel: 0.4, chemicals: 0.1 }, jobs: { laborers: 0.9, clerks: 0.1 } },
  // P7 (D-154, docs/P7_EMPLOYERS_PROPOSAL.md §4.2-4.3; appended so earlier definition ids
  // stay): owner-run establishments. The shop sells the retail margin (commerce) with its
  // shopkeeper and shop assistants; the professional practice sells finance and professional
  // services with its professionals and clerks. Placement never chooses them (the trading
  // house and the bank come first in catalogue order); the P7 job remap converts a sourced
  // share of each territory's trading-house and bank levels into them (scripts/p7).
  { key: "shop", name: "Shop", sector: "services", output: "commerce", inputs: { paper: 0.000002 }, jobs: { clerks: 0.6, laborers: 0.4 } },
  { key: "professional-practice", name: "Professional Practice", sector: "services", output: "finance-services", inputs: { paper: 0.000003 }, jobs: { academics: 0.85, clerks: 0.15 } },
  // P7 (D-154): the medical practice — physicians, nurses and midwives working on their own
  // account, with their assistants; it sells personal services (medical care is a household
  // service here). The P7 job remap converts part of each territory's personal-services
  // levels into it, sized to the medics without a post (scripts/p7).
  { key: "medical-practice", name: "Medical Practice", sector: "services", output: "personal-services", inputs: {}, jobs: { academics: 0.8, laborers: 0.2 } },
  // P7 close (D-166; P7 plan §8.1, option Q16a; appended so earlier definition ids stay).
  // The fibre farm grows flax, hemp or jute and retts, scutches or bales the fibre: a peasant
  // and farm-labour crop in 1900 (Russia, Austria-Hungary, Italy, Bengal), with the cotton
  // farm's labour mix; no crop band (flax and hemp are temperate, jute tropical). Placed by
  // the bast mills' demand at the sourced 1900 output shares (BAST_FIBRE_1900 in the P5b
  // sources). The bast-fibre mill spins and weaves it into the textiles good with the
  // textile mill's mass balance (316.667 kg of fibre per 275.362 kg of cloth, 1.15 kg per kg)
  // and labour; placed at the sourced 1900 bast spinning by country, not by demand.
  { key: "fibre-farm", name: "Flax, Hemp and Jute Farm", sector: "agriculture", output: "bast-fibre", inputs: {}, jobs: { peasants: 1 }, landUse: "cropland" },
  { key: "bast-fibre-mill", name: "Linen, Hemp and Jute Mill", sector: "textiles", output: "textiles", inputs: { "bast-fibre": 316.666667 / 275.362319 }, jobs: { laborers: 1 } },
];

/**
 * Maintenance (D-146 A6): the share of a building's money upkeep that is bought as
 * goods, and how that value splits between goods (provisional). The rest stays money.
 */
export const MAINTENANCE_SHARE_OF_UPKEEP = 0.5;
export const MAINTENANCE_MIX = { machinery: 0.5, "construction-materials": 0.5 };
/** Construction materials of a new building, as a share of its construction cost at reference prices. */
export const CONSTRUCTION_MATERIAL_SHARE = 0.2;
export const CONSTRUCTION_MATERIAL_MIX = { "construction-materials": 0.6, machinery: 0.4 };

/**
 * S1 §41 (M1): physical maintenance. A building maintains the capital goods it is built of:
 * each year it replaces this share of each capital good among its construction materials
 * (structures, plant, vessels), bought as that good. PROVISIONAL, not sourced for 1900: the order
 * of the depreciation rates of national accounts (buildings and works 1 to 3 % a year, plant and
 * machinery 4 to 8 %, ships about 4 %). Replaces F1's 3 % of the labour cost at United States
 * wages in a mix of goods and services, which asked for 125 % of the world's machinery output on
 * day 0 (plan §41.2 finding 9).
 */
export const CAPITAL_DEPRECIATION_PER_YEAR = {
  "construction-materials": 0.02,
  steel: 0.02,
  timber: 0.03,
  machinery: 0.06,
  "electrical-equipment": 0.06,
  ships: 0.04,
};

/**
 * S1 §41 (M1): the family farms and workshops are kept up by their households' own labour and
 * local materials, not by goods bought at market; they owe no maintenance.
 */
export const SELF_MAINTAINED_DEFINITIONS = new Set(["subsistence-farm", "commercial-farm-peasant", "workshop-peasant"]);

/**
 * Raw silk as an optional input of the textile mill (D-148 additions, item 12): kg of silk
 * per kg of cotton the mill spins = the 1900 world ratio of raw silk (Lyons estimate,
 * 40,724,000 lb, USDA Yearbook 1905 pp. 731-732) to cotton lint (15,893,591 bales x 478 lb,
 * pp. 709-710), so modelled silk and cotton demand keep the 1900 proportion. Optional with
 * the minor-material elasticity (about its 5 % share of the cloth's value): a market
 * without silk still weaves (provisional).
 */
export const SILK_OPTIONAL = { buildings: ["textile-mill"], perKgCotton: 40724000 / (15893591 * 478), outputElasticity: MINOR_INPUT_ELASTICITY };
/**
 * Cotton and wool calibration (D-148 additions, item 13; designer, 2026-11-08), measured
 * against the 1900 world cotton lint (USDA Yearbook 1905, pp. 709-710: 15,893,591 bales x
 * 478 lb = 3,446 M kg) and the 1900 wool clip of the eight largest producers (Cherington
 * 1916, p. 33: 2,013 million lb = 913 M kg). Status: estimated (one calibration pass on the
 * generator run of 2026-11-08, not re-fitted on every build).
 *  - clothDemandFactor (dimensionless): multiplies the clothing and textile need quantities
 *    of every tier (P2b historical_1900_needs.json). 0.52 = world lint / modelled cotton
 *    before calibration (3,446 / 6,678 M kg a year), so households buy about 3.6 garments a
 *    year instead of 7; the tiers keep their 1901 budget proportions.
 *  - ranchWool: the ranch's joint wool output per throughput unit (533.333 kg in P2b) is
 *    solved by placement, not typed (S1 F7a, plan §15, Q64 a and Q72 a): after the
 *    placement iteration has settled the ranches' capacity (sized by livestock demand),
 *    wool per unit = the listed 1900 clip (`sources.woolWorld1900`, Cherington's eight
 *    producers, 2,013 M lb) ÷ 365 ÷ the world's ranch capacity x technology factor, fully
 *    staffed. D-148 item 12's rule (34.4 kg on the P5b ranch levels of 2026-11-08), applied
 *    to the ranches the world now has. The clip is a lower bound and mostly greasy wool
 *    while the good is priced as Boston wool (provisional).
 *  - millFibrePerTU (kg per throughput unit): the textile mill's fibre, 266.667 cotton +
 *    50 wool in P2b. The 316.667 kg of fibre per 275.362 kg of cloth are kept; wool rises to
 *    70 so that, after the cloth-demand factor, the mills take the 1900 clip.
 */
export const TEXTILE_CALIBRATION = { clothDemandFactor: 0.52, ranchWool: { solvedTo: "woolWorld1900" }, millFibrePerTU: { cotton: 246.666667, wool: 70 } };
/** Fertiliser as an optional input of the farms that can use it (C-9): kg N per kg grain, elasticity. */
export const FERTILISER_OPTIONAL = { buildings: ["commercial-farm", "commercial-farm-peasant", "mechanized-farm"], perOutput: 0.002, outputElasticity: 0.2 };

/** Technologies the catalogue adds (data version m3-economy-v13). */
export const NEW_TECHNOLOGIES = [
  { key: "pipelines", name: "Pipelines", era: 2, prerequisites: ["steelmaking"], description: "Long-distance pipelines: natural gas can be traded between markets (P5b, C-15)." },
  { key: "nuclear-power", name: "Nuclear power", era: 3, prerequisites: ["electrification", "industrial-laboratories"], description: "Nuclear fission power: uranium mines and nuclear power stations (P5b)." },
];
