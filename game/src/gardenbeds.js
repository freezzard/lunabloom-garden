// Lunabloom bed grid: twelve raised beds inside the night greenhouse.
// A plot holds one plant, its growth stage, its water and whether
// moonlight has crossbred it into a glowing variant worth more.

var Luna = window.Luna || {};
window.Luna = Luna;

Luna.BED_COLS = 4;
Luna.BED_ROWS = 3;
Luna.BED_PLOT_COUNT = 12;
Luna.BED_ORIGIN_X = 268;
Luna.BED_ORIGIN_Y = 128;
Luna.BED_CELL_W = 238;
Luna.BED_CELL_H = 148;
Luna.BED_GAP = 10;

function createEmptyBedGrid() {
  const beds = [];
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const blankPlot = {
      species: "",
      stage: 0,
      water: 0,
      growth: 0,
      glowCross: false,
      justPlanted: false
    };
    beds.push(blankPlot);
  }
  return beds;
};
Luna.createEmptyBedGrid = createEmptyBedGrid;

function bedRectForPlot(plotIndex) {
  const col = plotIndex % Luna.BED_COLS;
  const row = Math.floor(plotIndex / Luna.BED_COLS);
  const rect = {
    x: Luna.BED_ORIGIN_X + col * (Luna.BED_CELL_W + Luna.BED_GAP),
    y: Luna.BED_ORIGIN_Y + row * (Luna.BED_CELL_H + Luna.BED_GAP),
    w: Luna.BED_CELL_W,
    h: Luna.BED_CELL_H
  };
  return rect;
};
Luna.bedRectForPlot = bedRectForPlot;

function plotIndexAtPixel(pixelX, pixelY) {
  let foundIndex = -1;
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const rect = Luna.bedRectForPlot(plotIndex);
    const insideX = pixelX >= rect.x && pixelX < rect.x + rect.w;
    const insideY = pixelY >= rect.y && pixelY < rect.y + rect.h;
    const insidePlot = insideX && insideY;
    foundIndex = insidePlot ? plotIndex : foundIndex;
  }
  return foundIndex;
};
Luna.plotIndexAtPixel = plotIndexAtPixel;

function plantSeedAtPlot(beds, plotIndex, speciesId) {
  const plot = beds[plotIndex];
  const occupied = plot.species !== "";
  const message = occupied ? "That bed is already planted." : "Planted " + Luna.speciesRecordForId(speciesId).name + ".";
  const plantedPlot = occupied ? plot : {
    species: speciesId,
    stage: 0,
    water: 0,
    growth: 0,
    glowCross: false,
    justPlanted: true
  };
  beds[plotIndex] = plantedPlot;
  return message;
};
Luna.plantSeedAtPlot = plantSeedAtPlot;

function waterPlotAtIndex(beds, plotIndex) {
  const plot = beds[plotIndex];
  const emptyPlot = plot.species === "";
  const message = emptyPlot ? "Nothing to water in that bed." : "Watered the " + Luna.speciesRecordForId(plot.species).name + ".";
  const wateredPlot = emptyPlot ? plot : {
    species: plot.species,
    stage: plot.stage,
    water: 2,
    growth: plot.growth,
    glowCross: plot.glowCross,
    justPlanted: false
  };
  beds[plotIndex] = wateredPlot;
  return message;
};
Luna.waterPlotAtIndex = waterPlotAtIndex;

function harvestPlotAtIndex(beds, plotIndex) {
  const plot = beds[plotIndex];
  const emptyPlot = plot.species === "";
  const unripePlot = plot.stage < Luna.MATURE_STAGE;
  const harvestRecord = { species: "", value: 0, message: "" };
  const emptyMessage = "Nothing to harvest in that bed.";
  const unripeMessage = "Not ripe yet: " + Luna.stageLabelForStage(plot.stage) + ".";
  const ripeValue = Luna.sellValueForSpecies(plot.species) + (plot.glowCross ? 15 : 0);
  const ripeMessage = "Harvested a glowing " + Luna.speciesRecordForId(plot.species).name + " (+" + ripeValue + " coins at market).";
  const resolved = emptyPlot ? { species: "", value: 0, message: emptyMessage } : unripePlot ? { species: "", value: 0, message: unripeMessage } : { species: plot.species, value: ripeValue, message: ripeMessage };
  const clearedPlot = resolved.species === "" ? plot : {
    species: "",
    stage: 0,
    water: 0,
    growth: 0,
    glowCross: false,
    justPlanted: false
  };
  beds[plotIndex] = clearedPlot;
  return resolved;
};
Luna.harvestPlotAtIndex = harvestPlotAtIndex;

function advanceNightForBeds(beds, nightCount) {
  const moonBoost = Luna.moonGlowMultiplierForNight(nightCount);
  const nightlyNotes = [];
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const plot = beds[plotIndex];
    const plantedPlot = plot.species !== "";
    const wateredGrowth = plot.water > 0 ? 1 : 0.4;
    const gainedGrowth = plantedPlot ? wateredGrowth * moonBoost : 0;
    const nextGrowth = plot.growth + gainedGrowth;
    const neededGrowth = Luna.growNightsForSpecies(plot.species);
    const nextStage = plantedPlot ? Math.min(Luna.MATURE_STAGE, Math.floor(nextGrowth / Math.max(1, neededGrowth) * (Luna.MATURE_STAGE + 1))) : 0;
    const ripenedNote = plantedPlot && nextStage === Luna.MATURE_STAGE && plot.stage < Luna.MATURE_STAGE ? "A " + Luna.speciesRecordForId(plot.species).name + " opened into full glow." : "";
    const updatedPlot = plantedPlot ? {
      species: plot.species,
      stage: nextStage,
      water: Math.max(0, plot.water - 1),
      growth: nextGrowth,
      glowCross: plot.glowCross,
      justPlanted: false
    } : plot;
    beds[plotIndex] = updatedPlot;
    const notePresent = ripenedNote !== "";
    const appendedNotes = notePresent ? nightlyNotes.concat([ripenedNote]) : nightlyNotes;
    nightlyNotes.length = 0;
    for (let noteIndex = 0; noteIndex < appendedNotes.length; noteIndex++) { nightlyNotes.push(appendedNotes[noteIndex]); }
  }
  return nightlyNotes;
};
Luna.advanceNightForBeds = advanceNightForBeds;

function countMatureBlooms(beds) {
  const mature = beds.filter(function (plot) { return plot.species !== "" && plot.stage >= Luna.MATURE_STAGE; });
  return mature.length;
};
Luna.countMatureBlooms = countMatureBlooms;

function countPlantedBeds(beds) {
  const planted = beds.filter(function (plot) { return plot.species !== ""; });
  return planted.length;
};
Luna.countPlantedBeds = countPlantedBeds;

function neighbourPlotIndices(plotIndex) {
  const col = plotIndex % Luna.BED_COLS;
  const row = Math.floor(plotIndex / Luna.BED_COLS);
  const neighbours = [];
  const deltas = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (let deltaIndex = 0; deltaIndex < deltas.length; deltaIndex++) {
    const nextCol = col + deltas[deltaIndex][0];
    const nextRow = row + deltas[deltaIndex][1];
    const insideGrid = nextCol >= 0 && nextCol < Luna.BED_COLS && nextRow >= 0 && nextRow < Luna.BED_ROWS;
    const neighbourIndex = insideGrid ? nextRow * Luna.BED_COLS + nextCol : -1;
    const validNeighbour = neighbourIndex >= 0;
    const appended = validNeighbour ? neighbours.concat([neighbourIndex]) : neighbours;
    neighbours.length = 0;
    for (let copyIndex = 0; copyIndex < appended.length; copyIndex++) { neighbours.push(appended[copyIndex]); }
  }
  return neighbours;
};
Luna.neighbourPlotIndices = neighbourPlotIndices;
