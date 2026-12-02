// Lunabloom boot: build the state, stage a screenshot when asked,
// wire the input, and run the night loop. In screenshot mode one
// frozen frame is drawn, so captures are byte-stable renders.

var Luna = window.Luna || {};
window.Luna = Luna;

function bootLunabloomGame() {
  const canvas = document.getElementById("lunacanvas");
  const ctx = canvas.getContext("2d");
  const state = Luna.createGardenState();
  const chimeBox = Luna.makeChimeBox();
  const shotName = Luna.shotNameFromQuery();
  const stagedShot = shotName !== "" ? Luna.applyShotState(state, shotName) : 0;
  Luna.attachGardenInput(canvas, state, chimeBox);
  const frozenFrame = shotName !== "";
  const drawnFrame = frozenFrame ? Luna.renderFrame(ctx, state, 42) : 0;
  const readyFlag = frozenFrame ? Luna.markShotReady() : 0;
  const loopStarted = frozenFrame ? 0 : Luna.startNightLoop(ctx, state);
  return state;
};
Luna.bootLunabloomGame = bootLunabloomGame;

function markShotReady() {
  window.__lunaReady = true;
  document.title = "Lunabloom — ready";
  return 1;
};
Luna.markShotReady = markShotReady;

function startNightLoop(ctx, state) {
  let tickCount = 0;
  const frameStep = function () {
    tickCount += 1;
    const events = Luna.updateCritters(state.fireflies, state.moths, state.beds, tickCount);
    const eventPresent = events.length > 0;
    const appended = eventPresent ? state.messages.concat(events) : state.messages;
    const trimmed = appended.length > 3 ? appended.slice(appended.length - 3) : appended;
    state.messages.length = 0;
    for (let messageIndex = 0; messageIndex < trimmed.length; messageIndex++) { state.messages.push(trimmed[messageIndex]); }
    Luna.renderFrame(ctx, state, tickCount);
    window.requestAnimationFrame(frameStep);
  };
  window.requestAnimationFrame(frameStep);
  return 1;
};
Luna.startNightLoop = startNightLoop;

Luna.bootLunabloomGame();
