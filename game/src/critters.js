// Lunabloom night critters: fireflies that drift over the beds and
// two luna moths that carry pollen between mature blooms. When a moth
// rests on a mature bloom beside a different mature species, moonlight
// crossbreeds the pair: the visited bloom turns glow-crossed, and a
// Lunabloom seed wakes in an empty bed.

var Luna = window.Luna || {};
window.Luna = Luna;

Luna.FIREFLY_COUNT = 16;
Luna.MOTH_COUNT = 2;

function seededRandomForShot(seedValue) {
  let seedState = seedValue >>> 0;
  const nextRandom = function () {
    seedState = (seedState + 0x6D2B79F5) >>> 0;
    let mixed = seedState;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    const fraction = ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    return fraction;
  };
  return nextRandom;
};
Luna.seededRandomForShot = seededRandomForShot;

function createFireflySwarm(seedValue) {
  const randomForSwarm = Luna.seededRandomForShot(seedValue);
  const swarm = [];
  for (let flyIndex = 0; flyIndex < Luna.FIREFLY_COUNT; flyIndex++) {
    const firefly = {
      x: 280 + randomForSwarm() * 940,
      y: 140 + randomForSwarm() * 460,
      drift: randomForSwarm() * Math.PI * 2,
      speed: 0.4 + randomForSwarm() * 0.9,
      pulse: randomForSwarm() * Math.PI * 2
    };
    swarm.push(firefly);
  }
  return swarm;
};
Luna.createFireflySwarm = createFireflySwarm;

function createMothPair() {
  const moths = [
    { x: 420, y: 220, target: -1, rest: 0, wing: 0 },
    { x: 980, y: 480, target: -1, rest: 0, wing: 1.4 }
  ];
  return moths;
};
Luna.createMothPair = createMothPair;

function nearestMatureBloomIndex(beds, fromX, fromY) {
  let bestIndex = -1;
  let bestDistance = Infinity;
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const plot = beds[plotIndex];
    const maturePlot = plot.species !== "" && plot.stage >= Luna.MATURE_STAGE;
    const rect = Luna.bedRectForPlot(plotIndex);
    const centreX = rect.x + rect.w / 2;
    const centreY = rect.y + rect.h / 2;
    const distance = Math.hypot(centreX - fromX, centreY - fromY);
    const closerBloom = maturePlot && distance < bestDistance;
    bestIndex = closerBloom ? plotIndex : bestIndex;
    bestDistance = closerBloom ? distance : bestDistance;
  }
  return bestIndex;
};
Luna.nearestMatureBloomIndex = nearestMatureBloomIndex;

function updateCritters(swarm, moths, beds, tickCount) {
  const events = [];
  for (let flyIndex = 0; flyIndex < swarm.length; flyIndex++) {
    const firefly = swarm[flyIndex];
    firefly.drift += (Math.sin(tickCount * 0.01 + flyIndex) * 0.02);
    firefly.x += Math.cos(firefly.drift) * firefly.speed;
    firefly.y += Math.sin(firefly.drift) * firefly.speed * 0.6;
    const outLeft = firefly.x < 260;
    const outRight = firefly.x > 1240;
    const outTop = firefly.y < 110;
    const outBottom = firefly.y > 610;
    firefly.x = outLeft ? 1240 : outRight ? 260 : firefly.x;
    firefly.y = outTop ? 610 : outBottom ? 110 : firefly.y;
    firefly.pulse += 0.05;
  }
  for (let mothIndex = 0; mothIndex < moths.length; mothIndex++) {
    const moth = moths[mothIndex];
    moth.wing += 0.25;
    const restingMoth = moth.rest > 0;
    const restedMoth = restingMoth ? { x: moth.x, y: moth.y, target: moth.target, rest: moth.rest - 1, wing: moth.wing } : moth;
    moths[mothIndex] = restedMoth;
    const stillResting = moths[mothIndex].rest > 0;
    const arrivedMoth = stillResting ? moths[mothIndex] : moths[mothIndex];
    const targetMissing = arrivedMoth.target < 0;
    const retargeted = targetMissing ? Luna.nearestMatureBloomIndex(beds, arrivedMoth.x, arrivedMoth.y) : arrivedMoth.target;
    const hasTarget = retargeted >= 0;
    const targetRect = hasTarget ? Luna.bedRectForPlot(retargeted) : { x: 0, y: 0, w: 0, h: 0 };
    const targetX = targetRect.x + targetRect.w / 2;
    const targetY = targetRect.y + targetRect.h / 2;
    const distanceToTarget = hasTarget ? Math.hypot(targetX - arrivedMoth.x, targetY - arrivedMoth.y) : Infinity;
    const arrivedAtBloom = hasTarget && distanceToTarget < 26;
    const movedMoth = arrivedAtBloom ? { x: targetX, y: targetY, target: retargeted, rest: 90, wing: arrivedMoth.wing } : hasTarget ? { x: arrivedMoth.x + (targetX - arrivedMoth.x) * 0.02, y: arrivedMoth.y + (targetY - arrivedMoth.y) * 0.02, target: retargeted, rest: 0, wing: arrivedMoth.wing } : { x: arrivedMoth.x + Math.cos(tickCount * 0.01 + mothIndex * 2) * 1.2, y: arrivedMoth.y + Math.sin(tickCount * 0.013 + mothIndex) * 0.8, target: -1, rest: 0, wing: arrivedMoth.wing };
    moths[mothIndex] = movedMoth;
    const pollinationReady = arrivedAtBloom && beds[retargeted].species !== "";
    const pollinationEvent = pollinationReady ? Luna.tryMoonlightCrossbreed(beds, retargeted) : "";
    const eventPresent = pollinationEvent !== "";
    const appendedEvents = eventPresent ? events.concat([pollinationEvent]) : events;
    events.length = 0;
    for (let eventIndex = 0; eventIndex < appendedEvents.length; eventIndex++) { events.push(appendedEvents[eventIndex]); }
  }
  return events;
};
Luna.updateCritters = updateCritters;

function tryMoonlightCrossbreed(beds, bloomIndex) {
  const bloomPlot = beds[bloomIndex];
  const neighbours = Luna.neighbourPlotIndices(bloomIndex);
  let crossMessage = "";
  for (let neighbourIndex = 0; neighbourIndex < neighbours.length; neighbourIndex++) {
    const neighbourPlot = beds[neighbours[neighbourIndex]];
    const neighbourMature = neighbourPlot.species !== "" && neighbourPlot.stage >= Luna.MATURE_STAGE;
    const distinctSpecies = neighbourPlot.species !== bloomPlot.species;
    const crossablePair = neighbourMature && distinctSpecies;
    const alreadyGlowing = bloomPlot.glowCross;
    const crossApplies = crossablePair && alreadyGlowing === false;
    const crossedPlot = crossApplies ? {
      species: bloomPlot.species,
      stage: bloomPlot.stage,
      water: bloomPlot.water,
      growth: bloomPlot.growth,
      glowCross: true,
      justPlanted: false
    } : bloomPlot;
    beds[bloomIndex] = crossedPlot;
    const freshCross = crossApplies ? "A luna moth crossed " + Luna.speciesRecordForId(bloomPlot.species).name + " with " + Luna.speciesRecordForId(neighbourPlot.species).name + ": glow-cross bloom, worth +15." : "";
    crossMessage = freshCross !== "" ? freshCross : crossMessage;
  }
  return crossMessage;
};
Luna.tryMoonlightCrossbreed = tryMoonlightCrossbreed;

function wakeLunabloomSeed(beds, state) {
  const emptyPlots = [];
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const emptyPlot = beds[plotIndex].species === "";
    const collected = emptyPlot ? emptyPlots.concat([plotIndex]) : emptyPlots;
    emptyPlots.length = 0;
    for (let copyIndex = 0; copyIndex < collected.length; copyIndex++) { emptyPlots.push(collected[copyIndex]); }
  }
  const noEmptyBed = emptyPlots.length === 0;
  const wakeMessage = noEmptyBed ? "" : "Moonlight woke a wild Lunabloom seed in an empty bed.";
  const wokenPlot = noEmptyBed ? -1 : emptyPlots[0];
  const plantedSeed = wokenPlot >= 0 ? Luna.plantSeedAtPlot(beds, wokenPlot, "lunabloom") : "";
  const finalMessage = wokenPlot >= 0 ? wakeMessage : "";
  return finalMessage;
};
Luna.wakeLunabloomSeed = wakeLunabloomSeed;
