// Lunabloom input: mouse over the beds, click to plant / water /
// harvest, keys for seeds, tools, ending the night and selling.

var Luna = window.Luna || {};
window.Luna = Luna;

function attachGardenInput(canvas, state, chimeBox) {
  const pointerSpot = state.pointer;
  const canvasRectFor = function () { return canvas.getBoundingClientRect(); };
  const updatePointerFromEvent = function (event) {
    const rect = canvasRectFor();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    pointerSpot.x = (event.clientX - rect.left) * scaleX;
    pointerSpot.y = (event.clientY - rect.top) * scaleY;
    pointerSpot.inside = true;
    state.hoverPlot = Luna.plotIndexAtPixel(pointerSpot.x, pointerSpot.y);
  };
  canvas.addEventListener("mousemove", updatePointerFromEvent);
  canvas.addEventListener("mouseleave", function () {
    pointerSpot.inside = false;
    state.hoverPlot = -1;
  });
  canvas.addEventListener("click", function (event) {
    updatePointerFromEvent(event);
    const plotIndex = Luna.plotIndexAtPixel(pointerSpot.x, pointerSpot.y);
    const clickedBed = plotIndex >= 0;
    const clickedMessage = clickedBed ? Luna.applyToolAtPlot(state, plotIndex, chimeBox) : "";
    const messagePresent = clickedMessage !== "";
    const appended = messagePresent ? state.messages.concat([clickedMessage]) : state.messages;
    state.messages.length = 0;
    for (let messageIndex = 0; messageIndex < appended.length; messageIndex++) { state.messages.push(appended[messageIndex]); }
    const trimmed = state.messages.length > 3 ? state.messages.slice(state.messages.length - 3) : state.messages;
    state.messages.length = 0;
    for (let trimIndex = 0; trimIndex < trimmed.length; trimIndex++) { state.messages.push(trimmed[trimIndex]); }
  });
  document.addEventListener("keydown", function (event) {
    Luna.applyKeyCommand(state, event.key.toLowerCase(), chimeBox);
  });
};
Luna.attachGardenInput = attachGardenInput;

function applyToolAtPlot(state, plotIndex, chimeBox) {
  const seedTool = state.tool === "seed";
  const waterTool = state.tool === "water";
  const harvestTool = state.tool === "harvest";
  const seedMessage = seedTool ? Luna.plantSelectedSeed(state, plotIndex) : "";
  const waterMessage = waterTool ? Luna.waterPlotAtIndex(state.beds, plotIndex) : "";
  const harvestMessage = harvestTool ? Luna.harvestSelectedPlot(state, plotIndex) : "";
  const combined = seedMessage !== "" ? seedMessage : waterMessage !== "" ? waterMessage : harvestMessage;
  const chimeKind = seedTool ? "plant" : waterTool ? "water" : harvestTool ? "harvest" : "tap";
  const chimed = combined !== "" ? chimeBox.play(chimeKind) : 0;
  return combined;
};
Luna.applyToolAtPlot = applyToolAtPlot;

function plantSelectedSeed(state, plotIndex) {
  const speciesId = state.selectedSeed;
  const ownedSeeds = state.seeds[speciesId] || 0;
  const noSeedsLeft = ownedSeeds <= 0;
  const emptyMessage = "No " + Luna.speciesRecordForId(speciesId).name + " seeds left. Buy more with coins.";
  const plantedMessage = Luna.plantSeedAtPlot(state.beds, plotIndex, speciesId);
  const plantedNow = plantedMessage.indexOf("Planted") === 0;
  const deductedSeeds = plantedNow ? state.seeds : state.seeds;
  const nextCount = plantedNow ? ownedSeeds - 1 : ownedSeeds;
  state.seeds[speciesId] = nextCount;
  const resolved = noSeedsLeft ? emptyMessage : plantedMessage;
  return resolved;
};
Luna.plantSelectedSeed = plantSelectedSeed;

function harvestSelectedPlot(state, plotIndex) {
  const harvestRecord = Luna.harvestPlotAtIndex(state.beds, plotIndex);
  const harvestedNow = harvestRecord.species !== "";
  const previousCount = harvestedNow ? (state.harvest[harvestRecord.species] || 0) : 0;
  const nextHarvest = harvestedNow ? state.harvest : state.harvest;
  const updatedCount = harvestedNow ? previousCount + 1 : previousCount;
  const assignedHarvest = harvestedNow ? (state.harvest[harvestRecord.species] = updatedCount) : 0;
  return harvestRecord.message;
};
Luna.harvestSelectedPlot = harvestSelectedPlot;

function applyKeyCommand(state, keyName, chimeBox) {
  const seedKeys = ["1", "2", "3"];
  const seedIndex = seedKeys.indexOf(keyName);
  const pickedSeed = seedIndex >= 0 ? Luna.shopSpeciesList()[seedIndex].id : "";
  const seedPicked = pickedSeed !== "";
  const seedState = seedPicked ? (state.selectedSeed = pickedSeed, state.tool = "seed", chimeBox.play("tap")) : 0;
  const waterKey = keyName === "w";
  const waterState = waterKey ? (state.tool = "water", chimeBox.play("tap")) : 0;
  const harvestKey = keyName === "h";
  const harvestState = harvestKey ? (state.tool = "harvest", chimeBox.play("tap")) : 0;
  const nightKey = keyName === "n";
  const nightState = nightKey ? Luna.endNightForState(state, chimeBox) : 0;
  const sellKey = keyName === "s";
  const sellState = sellKey ? Luna.sellHarvestForState(state, chimeBox) : 0;
  const muteKey = keyName === "m";
  const muteState = muteKey ? chimeBox.toggle() : 0;
  return keyName;
};
Luna.applyKeyCommand = applyKeyCommand;
