// Lunabloom plant catalogue: four glow species, their prices, growth
// schedules and sale values, plus the moonlight crossbreed rule.
// Lunabloom itself never comes from a seed packet: only moth
// pollination between two different mature blooms can wake one.

var Luna = window.Luna || {};
window.Luna = Luna;

Luna.PLANT_SPECIES = [
  {
    id: "moonpetal",
    name: "Moonpetal",
    seedCost: 5,
    growNights: 2,
    sellValue: 9,
    petal: "#b9a7ff",
    core: "#fff3b0",
    petals: 5,
    crossOnly: false
  },
  {
    id: "starbell",
    name: "Starbell",
    seedCost: 8,
    growNights: 3,
    sellValue: 16,
    petal: "#8fd8ff",
    core: "#eafcff",
    petals: 6,
    crossOnly: false
  },
  {
    id: "glowcap",
    name: "Glowcap",
    seedCost: 12,
    growNights: 4,
    sellValue: 26,
    petal: "#7dffb0",
    core: "#fff9c9",
    petals: 7,
    crossOnly: false
  },
  {
    id: "lunabloom",
    name: "Lunabloom",
    seedCost: 0,
    growNights: 3,
    sellValue: 45,
    petal: "#ffd166",
    core: "#ffffff",
    petals: 8,
    crossOnly: true
  }
];

Luna.STAGE_LABELS = ["Seed", "Sprout", "Leaves", "Bud", "Glow Bloom"];
Luna.MATURE_STAGE = 4;

function speciesRecordForId(speciesId) {
  const found = Luna.PLANT_SPECIES.filter(function (entry) { return entry.id === speciesId; });
  const fallback = Luna.PLANT_SPECIES[0];
  return found.length > 0 ? found[0] : fallback;
};
Luna.speciesRecordForId = speciesRecordForId;

function stageLabelForStage(stageNumber) {
  const clamped = Math.max(0, Math.min(Luna.MATURE_STAGE, stageNumber));
  return Luna.STAGE_LABELS[clamped];
};
Luna.stageLabelForStage = stageLabelForStage;

function seedPriceForSpecies(speciesId) {
  return Luna.speciesRecordForId(speciesId).seedCost;
};
Luna.seedPriceForSpecies = seedPriceForSpecies;

function sellValueForSpecies(speciesId) {
  return Luna.speciesRecordForId(speciesId).sellValue;
};
Luna.sellValueForSpecies = sellValueForSpecies;

function growNightsForSpecies(speciesId) {
  return Luna.speciesRecordForId(speciesId).growNights;
};
Luna.growNightsForSpecies = growNightsForSpecies;

function crossbreedResultForPair(firstSpeciesId, secondSpeciesId) {
  const distinctPair = firstSpeciesId !== "" && secondSpeciesId !== "" && firstSpeciesId !== secondSpeciesId;
  const lunabloomId = distinctPair ? "lunabloom" : "";
  return lunabloomId;
};
Luna.crossbreedResultForPair = crossbreedResultForPair;

function shopSpeciesList() {
  const buyable = Luna.PLANT_SPECIES.filter(function (entry) { return entry.crossOnly === false; });
  return buyable;
};
Luna.shopSpeciesList = shopSpeciesList;
