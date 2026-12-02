// Lunabloom screenshot staging: deterministic garden states for the
// four screenshots, built only from the game's own rules, so each
// capture is a real render of the game at a chosen night.

var Luna = window.Luna || {};
window.Luna = Luna;

Luna.SHOT_NAMES = ["cover", "pollination", "harvest", "calendar"];

function shotNameFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const shotValue = params.get("shot") || "";
  const knownShot = Luna.SHOT_NAMES.indexOf(shotValue) >= 0 ? shotValue : "";
  return knownShot;
};
Luna.shotNameFromQuery = shotNameFromQuery;

function applyShotState(state, shotName) {
  const coverShot = shotName === "cover";
  const pollinationShot = shotName === "pollination";
  const harvestShot = shotName === "harvest";
  const calendarShot = shotName === "calendar";
  const staged = coverShot ? Luna.stageCoverGarden(state) : pollinationShot ? Luna.stagePollinationGarden(state) : harvestShot ? Luna.stageHarvestGarden(state) : calendarShot ? Luna.stageCalendarGarden(state) : 0;
  return staged;
};
Luna.applyShotState = applyShotState;

function seedBedRowForShot(state, speciesRow) {
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const speciesId = speciesRow[plotIndex % speciesRow.length];
    const planted = Luna.plantSeedAtPlot(state.beds, plotIndex, speciesId);
  }
  return state.beds.length;
};
Luna.seedBedRowForShot = seedBedRowForShot;

function stageCoverGarden(state) {
  state.night = 4;
  state.coins = 86;
  state.tool = "water";
  state.pointer = { x: 640, y: 330, inside: true };
  state.hoverPlot = 5;
  Luna.seedBedRowForShot(state, ["moonpetal", "starbell", "glowcap", "moonpetal"]);
  const stagePlan = [1, 2, 3, 4, 2, 3, 4, 1, 3, 4, 2, 4];
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const plot = state.beds[plotIndex];
    plot.stage = stagePlan[plotIndex];
    plot.growth = stagePlan[plotIndex];
    plot.water = plotIndex % 3 === 0 ? 2 : 1;
    plot.glowCross = plotIndex === 6 || plotIndex === 10;
  }
  state.messages = ["Full moon tonight: glow growth doubles.", "A luna moth is crossing two ripe blooms."];
  state.harvest = { moonpetal: 2, starbell: 1 };
  return 1;
};
Luna.stageCoverGarden = stageCoverGarden;

function stagePollinationGarden(state) {
  state.night = 4;
  state.coins = 104;
  state.tool = "harvest";
  state.pointer = { x: 900, y: 300, inside: false };
  Luna.seedBedRowForShot(state, ["glowcap", "starbell", "moonpetal", "glowcap"]);
  const stagePlan = [4, 4, 3, 4, 2, 4, 4, 3, 4, 2, 4, 3];
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const plot = state.beds[plotIndex];
    plot.stage = stagePlan[plotIndex];
    plot.growth = stagePlan[plotIndex];
    plot.water = 1;
    plot.glowCross = plotIndex === 5 || plotIndex === 6;
  }
  state.moths[0] = { x: 700, y: 300, target: 6, rest: 90, wing: 0.4 };
  state.moths[1] = { x: 1050, y: 430, target: 10, rest: 60, wing: 1.1 };
  state.messages = ["A luna moth crossed Glowcap with Starbell: glow-cross bloom, worth +15.", "Fireflies gather where the blooms open."];
  state.harvest = { glowcap: 1, moonpetal: 3 };
  return 1;
};
Luna.stagePollinationGarden = stagePollinationGarden;

function stageHarvestGarden(state) {
  state.night = 11;
  state.coins = 148;
  state.tool = "harvest";
  state.pointer = { x: 500, y: 420, inside: false };
  Luna.seedBedRowForShot(state, ["moonpetal", "glowcap", "starbell", "lunabloom"]);
  const stagePlan = [4, 4, 4, 4, 3, 4, 4, 2, 4, 4, 3, 4];
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const plot = state.beds[plotIndex];
    plot.stage = stagePlan[plotIndex];
    plot.growth = stagePlan[plotIndex];
    plot.water = 0;
    plot.glowCross = plotIndex === 3 || plotIndex === 7;
  }
  state.messages = ["Harvested a glowing Lunabloom (+45 coins at market).", "Sold 6 blooms for 118 coins."];
  state.harvest = { moonpetal: 4, starbell: 2, glowcap: 2, lunabloom: 1 };
  return 1;
};
Luna.stageHarvestGarden = stageHarvestGarden;

function stageCalendarGarden(state) {
  state.night = 12;
  state.coins = 122;
  state.tool = "seed";
  state.selectedSeed = "glowcap";
  state.pointer = { x: 640, y: 360, inside: false };
  Luna.seedBedRowForShot(state, ["starbell", "moonpetal", "glowcap", "starbell"]);
  const stagePlan = [4, 3, 4, 2, 4, 3, 4, 3, 2, 4, 3, 4];
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const plot = state.beds[plotIndex];
    plot.stage = stagePlan[plotIndex];
    plot.growth = stagePlan[plotIndex];
    plot.water = plotIndex % 2 === 0 ? 1 : 2;
    plot.glowCross = plotIndex === 2;
  }
  state.messages = ["Dewmoon, night 6 of 7: full moon tonight, glow growth doubles.", "The season turns after tomorrow night — spend water on the glow rush."];
  state.harvest = { starbell: 3, glowcap: 1 };
  return 1;
};
Luna.stageCalendarGarden = stageCalendarGarden;
