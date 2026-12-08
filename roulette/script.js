(() => {
  "use strict";

  const STORAGE_KEY = "mono-roulette-v1";
  const SAVES_KEY = "mono-roulette-saves-v1";
  const MAX_SAVES = 20;
  const MAX_OPTIONS = 300;
  const MAX_OPTION_LENGTH = 2000;
  const MAX_WEIGHT = 100;
  const MIN_OPTIONS_TO_SPIN = 1;
  const MIN_OPTIONS_FOR_TOOLS = 2;
  const SPIN_DURATIONS = { slow: 8000, normal: 5200, fast: 2600 };
  const EXPORT_WIDTH = 1200;
  const EXPORT_HEIGHT = 1320;
  const EXPORT_WHEEL_SIZE = 1000;
  const EXPORT_WHEEL_CENTER_X = EXPORT_WIDTH / 2;
  const EXPORT_WHEEL_CENTER_Y = 650;
  const EXPORT_WHEEL_TOP = 150;
  const VIDEO_FORMATS = [
    { mimeType: "video/mp4;codecs=avc1.42E01E", extension: "mp4", label: "MP4" },
    { mimeType: "video/mp4", extension: "mp4", label: "MP4" },
    { mimeType: "video/webm;codecs=vp9", extension: "webm", label: "WebM" },
    { mimeType: "video/webm;codecs=vp8", extension: "webm", label: "WebM" },
    { mimeType: "video/webm", extension: "webm", label: "WebM" }
  ];
  const DEFAULT_OPTIONS = ["ランチ", "カフェ", "おうち", "おでかけ", "散歩", "休憩"];
  const COLORS = ["#ff6578", "#f7a900", "#ffdc4d", "#7fe5ae", "#72d6ec", "#6e91e5", "#a77be6", "#ee79b0", "#ff9d4d", "#78c7a6", "#78a3e8", "#e99b9b"];
  const RANDOM_POOL_SIZE = 1024;
  const randomPool = new Uint32Array(RANDOM_POOL_SIZE);
  let randomPoolIndex = RANDOM_POOL_SIZE;

  function random() {
    if (randomPoolIndex >= RANDOM_POOL_SIZE) {
      if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
        crypto.getRandomValues(randomPool);
      } else {
        for (let index = 0; index < RANDOM_POOL_SIZE; index += 1) {
          randomPool[index] = Math.floor(Math.random() * 4294967296);
        }
      }
      randomPoolIndex = 0;
    }
    return randomPool[randomPoolIndex++] / 4294967296;
  }

  const svgNS = "http://www.w3.org/2000/svg";
  const wheel = document.getElementById("wheel");
  const rotor = document.getElementById("wheel-rotor");
  const list = document.getElementById("option-list");
  const spinButton = document.getElementById("spin-button");
  const addButton = document.getElementById("add-button");
  const resultValue = document.getElementById("result-value");
  const historyList = document.getElementById("history-list");
  const emptyHistory = document.getElementById("empty-history");
  const historyCard = document.getElementById("history-card");
  const historyEnabled = document.getElementById("history-enabled");
  const clearHistoryOnReset = document.getElementById("clear-history-on-reset");
  const removeWinner = document.getElementById("remove-winner");
  const needleWobble = document.getElementById("needle-wobble");
  const savesEnabled = document.getElementById("saves-enabled");
  const soundEnabled = document.getElementById("sound-enabled");
  const soundVolume = document.getElementById("sound-volume");
  const soundVolumeValue = document.getElementById("sound-volume-value");
  const soundVolumeIcon = document.querySelector("#sound-volume-icon .material-symbols-rounded");
  const savedData = document.querySelector(".saved-data");
  const wheelCard = document.querySelector(".wheel-card");
  const speedButtons = document.querySelectorAll(".speed-button");
  const spinHint = document.getElementById("spin-hint");
  const optionCount = document.getElementById("option-count");
  const bulkOptions = document.getElementById("bulk-options");
  const bulkAddButton = document.getElementById("bulk-add");
  const optionsMessage = document.getElementById("options-message");
  const shuffleButton = document.getElementById("shuffle-options");
  const removeDuplicatesButton = document.getElementById("remove-duplicates");
  const sortButton = document.getElementById("sort-options");
  const clearOptionsButton = document.getElementById("clear-options");
  const resetOptionsButton = document.getElementById("reset-options");
  const resetSettingsButton = document.getElementById("reset-settings");
  const imageButton = document.getElementById("save-image");
  const videoButton = document.getElementById("save-video");
  const exportProgress = document.getElementById("export-progress");
  const exportMessage = document.getElementById("export-message");
  const saveList = document.getElementById("save-list");
  const manualSaveButton = document.getElementById("manual-save");
  const saveMessage = document.getElementById("save-message");
  const emptySaves = document.getElementById("empty-saves");
  const optionsCard = document.getElementById("options-card");
  const editToggle = document.getElementById("edit-toggle");
  const workspace = document.querySelector(".workspace");

  let state = loadState();
  let saves = loadSaves();
  const openSaveIds = new Set();
  let rotation = 0;
  let spinning = false;
  let exporting = "";
  let lastSpin = null;

  function defaultColors(count) {
    return Array.from({ length: count }, (_, index) => COLORS[index % COLORS.length]);
  }

  function normalizeColor(value, index) {
    return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value) ? value.toLowerCase() : COLORS[index % COLORS.length];
  }

  function colorFor(index) {
    return state.colors[index] || COLORS[index % COLORS.length];
  }

  function readableTextColor(color) {
    const hex = normalizeColor(color, 0).slice(1);
    const channels = [0, 2, 4].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255);
    const min = Math.min(...channels);
    const max = Math.max(...channels);
    return min >= 0.8 && max - min <= 0.18 ? "#2b2933" : "#fff";
  }

  function normalizeWeight(value) {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? Math.max(1, Math.min(MAX_WEIGHT, Math.round(numeric))) : 1;
  }

  function normalizeVolume(value) {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? Math.max(0, Math.min(100, Math.round(numeric))) : 50;
  }

  function volumeScale() {
    const volume = normalizeVolume(state.volume) / 100;
    if (volume >= 0.5) return 0.955 + ((volume - 0.5) / 0.5) * (1.35 - 0.955);
    return 0.955 * Math.pow(volume / 0.5, 1.5);
  }

  function updateSoundVolumeUI() {
    state.volume = normalizeVolume(state.volume);
    soundVolume.value = String(state.volume);
    soundVolumeValue.textContent = `${state.volume}%`;
    const muted = !state.soundEnabled || state.volume === 0;
    soundVolumeIcon.textContent = muted ? "volume_off" : state.volume >= 50 ? "volume_up" : "volume_down";
    soundVolume.disabled = !state.soundEnabled;
    const row = soundVolume.closest(".range-row");
    if (row) {
      row.classList.toggle("is-disabled", !state.soundEnabled);
      row.classList.toggle("is-muted", muted);
    }
  }

  function weightAt(index) {
    return state.weights[index] || 1;
  }

  function totalWeight() {
    return state.options.reduce((sum, _, index) => sum + weightAt(index), 0);
  }

  let audioContext = null;
  let clickBuffer = null;
  let spinSoundFrame = 0;

  function getAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioContext) audioContext = new AudioContextClass();
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }

  function getClickBuffer(context) {
    if (clickBuffer) return clickBuffer;
    const length = Math.max(1, Math.floor(context.sampleRate * 0.03));
    clickBuffer = context.createBuffer(1, length, context.sampleRate);
    const data = clickBuffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) {
      data[index] = (random() * 2 - 1) * Math.pow(1 - index / length, 3);
    }
    return clickBuffer;
  }

  function playClick() {
    if (!state.soundEnabled) return;
    const context = getAudioContext();
    if (!context) return;
    const scale = volumeScale();
    if (scale <= 0) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(640, now);
    oscillator.frequency.exponentialRampToValueAtTime(920, now + 0.03);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.022 * scale, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.06);
  }

  function playTick(progress) {
    if (!state.soundEnabled) return;
    const context = getAudioContext();
    if (!context) return;
    const scale = volumeScale();
    if (scale <= 0) return;
    const now = context.currentTime;
    const source = context.createBufferSource();
    source.buffer = getClickBuffer(context);
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1700 + random() * 700;
    filter.Q.value = 1.1;
    const gain = context.createGain();
    gain.gain.setValueAtTime(1 * scale * (1 - progress * 0.55), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(now);
    source.stop(now + 0.035);
  }

  function playResult() {
    if (!state.soundEnabled) return;
    const context = getAudioContext();
    if (!context) return;
    const scale = volumeScale();
    if (scale <= 0) return;
    const now = context.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
      const start = now + index * 0.085;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.5 * scale, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.42);
    });
  }

  function startSpinSound(duration) {
    if (!state.soundEnabled || duration <= 0) return;
    const startedAt = performance.now();
    let nextTick = 0;
    cancelAnimationFrame(spinSoundFrame);
    function pulse(now) {
      const progress = Math.min((now - startedAt) / duration, 1);
      if (now >= nextTick) {
        playTick(progress);
        nextTick = now + 42 + 190 * progress * progress;
      }
      if (progress < 1) spinSoundFrame = requestAnimationFrame(pulse);
    }
    spinSoundFrame = requestAnimationFrame(pulse);
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.options)) {
        const options = saved.options.filter(value => typeof value === "string").slice(0, MAX_OPTIONS).map(value => value.slice(0, MAX_OPTION_LENGTH));
        return {
          options,
          colors: options.map((_, index) => normalizeColor(Array.isArray(saved.colors) ? saved.colors[index] : "", index)),
          weights: options.map((_, index) => normalizeWeight(Array.isArray(saved.weights) ? saved.weights[index] : 1)),
          history: Array.isArray(saved.history)
            ? saved.history.filter(item => item && typeof item.value === "string").slice(0, 8)
            : [],
          historyEnabled: saved.historyEnabled === true,
          clearHistoryOnReset: saved.clearHistoryOnReset !== false,
          spinSpeed: ["slow", "normal", "fast", "instant"].includes(saved.spinSpeed) ? saved.spinSpeed : "normal",
          needleWobble: saved.needleWobble === true,
          removeWinner: saved.removeWinner === true,
          saveEnabled: saved.saveEnabled === true,
          soundEnabled: saved.soundEnabled !== false,
          volume: normalizeVolume(saved.volume)
        };
      }
    } catch (error) {
      console.warn("ルーレットの保存データを読み込めませんでした。", error);
    }
    return { options: [...DEFAULT_OPTIONS], colors: defaultColors(DEFAULT_OPTIONS.length), weights: DEFAULT_OPTIONS.map(() => 1), history: [], historyEnabled: false, clearHistoryOnReset: true, spinSpeed: "normal", needleWobble: true, removeWinner: false, saveEnabled: false, soundEnabled: true, volume: 50 };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("ルーレットの内容を保存できませんでした。", error);
      spinHint.textContent = "保存できませんでした。ブラウザーの空き容量をご確認ください。";
    }
  }

  function loadSaves() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVES_KEY));
      if (Array.isArray(saved)) {
        return saved
          .filter(item => item && Array.isArray(item.options))
          .slice(0, MAX_SAVES)
          .map(item => {
            const options = item.options.filter(value => typeof value === "string").slice(0, MAX_OPTIONS).map(value => value.slice(0, MAX_OPTION_LENGTH));
            return {
              id: typeof item.id === "string" ? item.id : `${Date.now()}-${random()}`,
              type: item.type === "auto" ? "auto" : "manual",
              time: Number(item.time) || Date.now(),
              result: typeof item.result === "string" ? item.result : "",
              options,
              colors: options.map((_, index) => normalizeColor(Array.isArray(item.colors) ? item.colors[index] : "", index)),
              weights: options.map((_, index) => normalizeWeight(Array.isArray(item.weights) ? item.weights[index] : 1)),
              history: Array.isArray(item.history)
                ? item.history.filter(entry => entry && typeof entry.value === "string").slice(0, 8)
                : [],
              settings: {
                historyEnabled: Boolean(item.settings && item.settings.historyEnabled === true),
                clearHistoryOnReset: !(item.settings && item.settings.clearHistoryOnReset === false),
                spinSpeed: item.settings && ["slow", "normal", "fast", "instant"].includes(item.settings.spinSpeed) ? item.settings.spinSpeed : "normal",
                needleWobble: Boolean(item.settings && item.settings.needleWobble === true),
                removeWinner: Boolean(item.settings && item.settings.removeWinner === true),
                saveEnabled: Boolean(item.settings && item.settings.saveEnabled === true),
                soundEnabled: !(item.settings && item.settings.soundEnabled === false),
                volume: normalizeVolume(item.settings && item.settings.volume)
              }
            };
          });
      }
    } catch (error) {
      console.warn("保存データを読み込めませんでした。", error);
    }
    return [];
  }

  function saveSaves() {
    try {
      localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
    } catch (error) {
      console.warn("保存データを保存できませんでした。", error);
      saveMessage.textContent = "保存できませんでした。ブラウザーの空き容量をご確認ください。";
    }
  }

  function createSnapshot(type) {
    return {
      id: `${type}-${Date.now()}-${random().toString(36).slice(2, 7)}`,
      type,
      time: Date.now(),
      result: resultValue.textContent === "まだ決まっていません" ? "" : resultValue.textContent,
      options: [...state.options],
      colors: [...state.colors],
      weights: [...state.weights],
      history: state.history.map(entry => ({ value: entry.value, time: entry.time })),
      settings: {
        historyEnabled: state.historyEnabled,
        clearHistoryOnReset: state.clearHistoryOnReset,
        spinSpeed: state.spinSpeed,
        needleWobble: state.needleWobble,
        removeWinner: state.removeWinner,
        saveEnabled: state.saveEnabled,
        soundEnabled: state.soundEnabled,
        volume: state.volume
      }
    };
  }

  function sameOptions(left, right) {
    return left.length === right.length && left.every((value, index) => value === right[index]);
  }

  function recordAutoSave() {
    const snapshot = createSnapshot("auto");
    const existing = saves.find(item => item.type === "auto" && sameOptions(item.options, snapshot.options));
    if (existing) {
      saves = [{ ...snapshot, id: existing.id }, ...saves.filter(item => item !== existing)];
    } else {
      saves = [snapshot, ...saves].slice(0, MAX_SAVES);
    }
    saveSaves();
    renderSaves();
  }

  function restoreSave(saveId) {
    const snapshot = saves.find(item => item.id === saveId);
    if (!snapshot) return;
    state.options = [...snapshot.options];
    state.colors = snapshot.options.map((_, index) => normalizeColor(Array.isArray(snapshot.colors) ? snapshot.colors[index] : "", index));
    state.weights = snapshot.options.map((_, index) => normalizeWeight(Array.isArray(snapshot.weights) ? snapshot.weights[index] : 1));
    state.history = snapshot.history.map(entry => ({ value: entry.value, time: entry.time }));
    state.historyEnabled = snapshot.settings.historyEnabled;
    state.clearHistoryOnReset = snapshot.settings.clearHistoryOnReset;
    state.spinSpeed = snapshot.settings.spinSpeed;
    state.needleWobble = snapshot.settings.needleWobble;
    state.removeWinner = snapshot.settings.removeWinner;
    state.saveEnabled = snapshot.settings.saveEnabled;
    state.soundEnabled = snapshot.settings.soundEnabled !== false;
    state.volume = normalizeVolume(snapshot.settings.volume);
    resultValue.textContent = snapshot.result || "まだ決まっていません";
    lastSpin = null;
    bulkOptions.value = "";
    render();
    saveMessage.textContent = `${snapshot.type === "auto" ? "自動保存" : "手動保存"}のデータを復活しました。`;
  }

  function formatSaveTime(time) {
    const date = new Date(time);
    const pad = value => String(value).padStart(2, "0");
    return `${date.getMonth() + 1}/${date.getDate()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function buildSavePreview(snapshot) {
    const fragment = document.createDocumentFragment();
    const result = document.createElement("p");
    result.className = "save-preview-line";
    result.textContent = `結果：${snapshot.result || "なし"}`;
    fragment.append(result);

    const options = document.createElement("div");
    options.className = "save-preview-options";
    if (snapshot.options.length) {
      snapshot.options.forEach((value, index) => {
        const chip = document.createElement("span");
        chip.className = "save-preview-chip";
        chip.title = value;
        const dot = document.createElement("span");
        dot.className = "save-preview-dot";
        dot.style.backgroundColor = normalizeColor(Array.isArray(snapshot.colors) ? snapshot.colors[index] : "", index);
        const text = document.createElement("span");
        text.textContent = value || "（空欄）";
        chip.append(dot, text);
        const weight = normalizeWeight(Array.isArray(snapshot.weights) ? snapshot.weights[index] : 1);
        if (weight !== 1) {
          const weightText = document.createElement("span");
          weightText.className = "save-preview-weight";
          weightText.textContent = `×${weight}`;
          chip.append(weightText);
        }
        options.append(chip);
      });
    } else {
      const empty = document.createElement("span");
      empty.className = "save-preview-line";
      empty.textContent = "候補なし";
      options.append(empty);
    }
    fragment.append(options);

    const speedLabels = { slow: "低速", normal: "通常", fast: "高速", instant: "即結果" };
    const detail = document.createElement("p");
    detail.className = "save-preview-line";
    detail.textContent = `履歴 ${snapshot.history.length}件・回転スピード ${speedLabels[snapshot.settings.spinSpeed] || "通常"}・当選除外 ${snapshot.settings.removeWinner ? "オン" : "オフ"}`;
    fragment.append(detail);

    return fragment;
  }

  function renderSaves() {
    saveList.replaceChildren();
    saves.forEach(snapshot => {
      const isOpen = openSaveIds.has(snapshot.id);
      const item = document.createElement("li");
      item.className = "save-item";

      const row = document.createElement("div");
      row.className = "save-row";

      const badge = document.createElement("span");
      badge.className = `save-badge ${snapshot.type}`;
      badge.textContent = snapshot.type === "auto" ? "自動保存" : "手動保存";

      const meta = document.createElement("span");
      meta.className = "save-meta";
      meta.textContent = `${formatSaveTime(snapshot.time)}・${snapshot.options.length}件`;

      const toggle = document.createElement("button");
      toggle.className = "utility-button save-toggle";
      toggle.type = "button";
      toggle.textContent = isOpen ? "閉じる" : "開く";
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", `${formatSaveTime(snapshot.time)}の保存ルーレットデータを${isOpen ? "閉じる" : "開く"}`);
      toggle.addEventListener("click", () => {
        if (openSaveIds.has(snapshot.id)) openSaveIds.delete(snapshot.id);
        else openSaveIds.add(snapshot.id);
        renderSaves();
      });

      const restore = document.createElement("button");
      restore.className = "utility-button save-restore";
      restore.type = "button";
      restore.textContent = "復活";
      restore.addEventListener("click", () => restoreSave(snapshot.id));

      const remove = document.createElement("button");
      remove.className = "save-delete";
      remove.type = "button";
      remove.setAttribute("aria-label", "この保存ルーレットデータを削除");
      remove.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">close</span>';
      remove.addEventListener("click", () => {
        saves = saves.filter(entry => entry.id !== snapshot.id);
        openSaveIds.delete(snapshot.id);
        saveSaves();
        renderSaves();
        saveMessage.textContent = "保存ルーレットデータを削除しました。";
      });

      row.append(badge, meta, toggle, restore, remove);

      const preview = document.createElement("div");
      preview.className = "save-preview";
      preview.hidden = !isOpen;
      if (isOpen) preview.append(buildSavePreview(snapshot));

      item.append(row, preview);
      saveList.append(item);
    });
    emptySaves.hidden = saves.length > 0;
    manualSaveButton.disabled = spinning || exporting !== "";
  }

  function currentResult() {
    return resultValue.textContent === "まだ決まっていません" ? "" : resultValue.textContent;
  }

  function createFilenameBase() {
    const now = new Date();
    const pad = value => String(value).padStart(2, "0");
    return `Roulette-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
  }

  function createWheelImageSource() {
    const imageSvg = wheel.cloneNode(true);
    const imageRotor = imageSvg.querySelector("#wheel-rotor");
    imageSvg.setAttribute("xmlns", svgNS);
    imageSvg.setAttribute("width", String(EXPORT_WHEEL_SIZE));
    imageSvg.setAttribute("height", String(EXPORT_WHEEL_SIZE));
    imageRotor.removeAttribute("style");
    imageRotor.removeAttribute("transform");
    return new Blob([new XMLSerializer().serializeToString(imageSvg)], { type: "image/svg+xml;charset=utf-8" });
  }

  async function loadWheelImage(source = createWheelImageSource()) {
    const sourceUrl = URL.createObjectURL(source);
    const image = new Image();
    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error("ルーレット画像を読み込めませんでした。"));
        image.src = sourceUrl;
      });
      return image;
    } finally {
      URL.revokeObjectURL(sourceUrl);
    }
  }

  function createExportCanvas() {
    const canvas = document.createElement("canvas");
    canvas.width = EXPORT_WIDTH;
    canvas.height = EXPORT_HEIGHT;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("画像を書き出すためのCanvasを利用できません。");
    return { canvas, context };
  }

  function drawExportFrame(context, image, angle, result = "") {
    context.fillStyle = "#fff";
    context.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
    context.fillStyle = "#45464a";
    context.font = '700 44px "Noto Sans JP", sans-serif';
    context.textAlign = "center";
    context.fillText("ルーレット", EXPORT_WHEEL_CENTER_X, 70);

    context.save();
    context.translate(EXPORT_WHEEL_CENTER_X, EXPORT_WHEEL_CENTER_Y);
    context.rotate(angle * Math.PI / 180);
    context.drawImage(image, -EXPORT_WHEEL_SIZE / 2, -EXPORT_WHEEL_SIZE / 2, EXPORT_WHEEL_SIZE, EXPORT_WHEEL_SIZE);
    context.restore();

    context.save();
    context.beginPath();
    context.arc(EXPORT_WHEEL_CENTER_X, EXPORT_WHEEL_CENTER_Y, EXPORT_WHEEL_SIZE * 238 / 500, 0, Math.PI * 2);
    context.strokeStyle = "#d9e0e8";
    context.lineWidth = 8;
    context.stroke();
    context.restore();

    context.save();
    context.shadowColor = "rgba(0, 0, 0, .28)";
    context.shadowBlur = 10;
    context.fillStyle = "#168fe2";
    context.beginPath();
    context.moveTo(EXPORT_WHEEL_CENTER_X, EXPORT_WHEEL_TOP + 76);
    context.lineTo(EXPORT_WHEEL_CENTER_X - 32, EXPORT_WHEEL_TOP - 30);
    context.lineTo(EXPORT_WHEEL_CENTER_X + 32, EXPORT_WHEEL_TOP - 30);
    context.closePath();
    context.fill();
    context.lineWidth = 4;
    context.strokeStyle = "#fff";
    context.stroke();
    context.restore();

    if (result) {
      context.fillStyle = "#45464a";
      context.font = '600 36px "Noto Sans JP", sans-serif';
      context.fillText(`結果：${result}`, EXPORT_WHEEL_CENTER_X, 1240, EXPORT_WIDTH - 40);
    }
  }

  function createCanvasBlob(canvas, type) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error("ファイルを作成できませんでした。"));
      }, type);
    });
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getSupportedVideoFormats() {
    if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") return [];
    return VIDEO_FORMATS.filter(format => MediaRecorder.isTypeSupported(format.mimeType));
  }

  function supportsVideoExport() {
    return typeof HTMLCanvasElement !== "undefined"
      && typeof HTMLCanvasElement.prototype.captureStream === "function"
      && getSupportedVideoFormats().length > 0;
  }

  async function createWheelVideo(onProgress) {
    if (!supportsVideoExport()) throw new Error("このブラウザーは動画保存に対応していません。");
    if (state.options.length < MIN_OPTIONS_TO_SPIN) throw new Error(`動画を作るには候補を${MIN_OPTIONS_TO_SPIN}つ以上追加してください。`);

    const replay = lastSpin;
    const image = await loadWheelImage(replay?.wheelBlob);
    const { canvas, context } = createExportCanvas();
    const stream = canvas.captureStream(30);
    let recorder;
    let videoFormat;
    for (const format of getSupportedVideoFormats()) {
      try {
        recorder = new MediaRecorder(stream, { mimeType: format.mimeType, videoBitsPerSecond: 12_000_000 });
        videoFormat = format;
        break;
      } catch (error) {
        console.warn(`${format.label}形式で録画を開始できませんでした。`, error);
      }
    }
    if (!recorder || !videoFormat) {
      stream.getTracks().forEach(track => track.stop());
      throw new Error("このブラウザーで動画を作成できませんでした。");
    }
    const chunks = [];
    let recordingError = null;
    let animationFrame = 0;
    const recording = new Promise(resolve => {
      recorder.ondataavailable = event => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onerror = event => {
        recordingError = event.error || new Error("動画を録画できませんでした。");
        resolve(null);
      };
      recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType || videoFormat.mimeType }));
    });

    const result = currentResult();
    let winnerIndex;
    let winner;
    let targetAngle;
    const startAngle = replay ? replay.startAngle : ((rotation % 360) + 360) % 360;
    if (replay) {
      winnerIndex = replay.winnerIndex;
      winner = replay.winner;
      targetAngle = replay.targetAngle;
    } else {
      const matchedIndex = result ? state.options.indexOf(result) : -1;
      winnerIndex = matchedIndex >= 0 ? matchedIndex : pickWinnerIndex();
      winner = result || state.options[winnerIndex];
      targetAngle = getTargetAngle(winnerIndex);
    }
    const adjustment = (targetAngle - startAngle + 360) % 360;
    const endAngle = startAngle + 360 * 6 + adjustment;
    const duration = state.spinSpeed === "instant" ? 1400 : SPIN_DURATIONS[state.spinSpeed];

    try {
      drawExportFrame(context, image, startAngle);
      recorder.start();
      await new Promise(resolve => {
        const startedAt = performance.now();
        function renderFrame(now) {
          const progress = Math.min((now - startedAt) / duration, 1);
          const easedProgress = 1 - Math.pow(1 - progress, 3);
          onProgress(Math.round(progress * 100));
          drawExportFrame(context, image, startAngle + (endAngle - startAngle) * easedProgress, progress === 1 ? winner : "");
          if (progress < 1) animationFrame = requestAnimationFrame(renderFrame);
          else resolve();
        }
        animationFrame = requestAnimationFrame(renderFrame);
      });
      await new Promise(resolve => window.setTimeout(resolve, 700));
      if (recorder.state !== "inactive") recorder.stop();
      const blob = await recording;
      if (!blob) throw recordingError || new Error("動画を録画できませんでした。");
      return { blob, format: videoFormat };
    } finally {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      if (recorder.state !== "inactive") recorder.stop();
      stream.getTracks().forEach(track => track.stop());
    }
  }

  function createSvgElement(tag, attributes = {}) {
    const element = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  }

  function renderWheel() {
    rotor.replaceChildren();
    const count = state.options.length;
    if (!count) {
      const circle = createSvgElement("circle", { cx: 250, cy: 250, r: 238, fill: "#efedf5" });
      rotor.append(circle);
      return;
    }

    if (count === 1) {
      const [label] = state.options;
      const loneColor = colorFor(0);
      const loneTextColor = readableTextColor(loneColor);
      rotor.append(createSvgElement("circle", { cx: 250, cy: 250, r: 238, fill: loneColor, stroke: "#fff", "stroke-width": 3 }));
      const loneLabel = createSvgElement("text", {
        x: 250,
        y: 250 - 154,
        fill: loneTextColor,
        "font-family": "'DM Sans', 'Noto Sans JP', sans-serif",
        "font-size": 22,
        "font-weight": 700,
        "text-anchor": "middle",
        "dominant-baseline": "middle",
        "paint-order": "stroke",
        stroke: loneTextColor === "#fff" ? "rgba(38, 29, 68, .14)" : "rgba(255, 255, 255, .45)",
        "stroke-width": 2,
        "stroke-linejoin": "round"
      });
      loneLabel.textContent = label.length > 12 ? `${label.slice(0, 11)}…` : label;
      rotor.append(loneLabel);
      rotor.append(createSvgElement("line", {
        x1: 250,
        y1: 250,
        x2: 250,
        y2: 250 + 238,
        stroke: "#fff",
        "stroke-width": 3
      }));
      return;
    }

    const total = totalWeight();
    let angleCursor = -90;
    state.options.forEach((label, index) => {
      const angle = 360 * weightAt(index) / total;
      const start = angleCursor;
      const end = start + angle;
      angleCursor = end;
      const startRadians = start * Math.PI / 180;
      const endRadians = end * Math.PI / 180;
      const x1 = 250 + 238 * Math.cos(startRadians);
      const y1 = 250 + 238 * Math.sin(startRadians);
      const x2 = 250 + 238 * Math.cos(endRadians);
      const y2 = 250 + 238 * Math.sin(endRadians);
      const sliceColor = colorFor(index);
      const textColor = readableTextColor(sliceColor);
      const path = createSvgElement("path", {
        d: `M 250 250 L ${x1} ${y1} A 238 238 0 ${angle > 180 ? 1 : 0} 1 ${x2} ${y2} Z`,
        fill: sliceColor,
        stroke: "#fff",
        "stroke-width": 3
      });
      rotor.append(path);

      const middle = start + angle / 2;
      const radians = middle * Math.PI / 180;
      const labelText = createSvgElement("text", {
        x: 250 + 154 * Math.cos(radians),
        y: 250 + 154 * Math.sin(radians),
        fill: textColor,
        "font-family": "'DM Sans', 'Noto Sans JP', sans-serif",
        "font-size": count > 12 ? 13 : count > 8 ? 15 : 17,
        "font-weight": 700,
        "text-anchor": "middle",
        "dominant-baseline": "middle",
        transform: `rotate(${middle + 90} ${250 + 154 * Math.cos(radians)} ${250 + 154 * Math.sin(radians)})`,
        "paint-order": "stroke",
        stroke: textColor === "#fff" ? "rgba(38, 29, 68, .14)" : "rgba(255, 255, 255, .45)",
        "stroke-width": 2,
        "stroke-linejoin": "round"
      });
      labelText.textContent = label.length > 12 ? `${label.slice(0, 11)}…` : label;
      rotor.append(labelText);
    });
  }

  let colorPicker = null;

  function closeColorPicker() {
    if (!colorPicker) return;
    colorPicker.remove();
    colorPicker = null;
    document.removeEventListener("pointerdown", handleColorPickerOutside, true);
    document.removeEventListener("keydown", handleColorPickerKeydown, true);
    window.removeEventListener("resize", closeColorPicker);
  }

  function handleColorPickerOutside(event) {
    if (colorPicker && !colorPicker.contains(event.target)) closeColorPicker();
  }

  function handleColorPickerKeydown(event) {
    if (event.key === "Escape") closeColorPicker();
  }

  function applyOptionColor(index, value, anchor) {
    const next = normalizeColor(value, index);
    state.colors[index] = next;
    if (anchor) anchor.style.backgroundColor = next;
    renderWheel();
    saveState();
  }

  function positionColorPicker(popover, anchor) {
    const rect = anchor.getBoundingClientRect();
    const margin = 10;
    const width = popover.offsetWidth;
    const height = popover.offsetHeight;
    let left = rect.right + 8;
    if (left + width > window.innerWidth - margin) left = rect.left - width - 8;
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
    let top = rect.top + rect.height / 2 - height / 2;
    top = Math.max(margin, Math.min(top, window.innerHeight - height - margin));
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  }

  function openColorPicker(index, anchor) {
    closeColorPicker();
    const current = colorFor(index);
    const popover = document.createElement("div");
    popover.className = "color-popover";
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-label", "色を選択");

    const head = document.createElement("div");
    head.className = "color-popover-head";
    const title = document.createElement("p");
    title.className = "color-popover-title";
    title.textContent = "色を選択";
    const close = document.createElement("button");
    close.className = "color-popover-close";
    close.type = "button";
    close.setAttribute("aria-label", "閉じる");
    close.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">close</span>';
    close.addEventListener("click", closeColorPicker);
    head.append(title, close);

    const swatches = document.createElement("div");
    swatches.className = "color-swatches";
    swatches.setAttribute("role", "group");
    swatches.setAttribute("aria-label", "おすすめの色");
    COLORS.forEach(color => {
      const swatch = document.createElement("button");
      swatch.className = "color-swatch";
      if (color === current) swatch.classList.add("is-selected");
      swatch.type = "button";
      swatch.style.backgroundColor = color;
      swatch.setAttribute("aria-label", `色 ${color}`);
      swatch.setAttribute("aria-pressed", String(color === current));
      swatch.addEventListener("click", () => {
        applyOptionColor(index, color, anchor);
        closeColorPicker();
      });
      swatches.append(swatch);
    });

    const custom = document.createElement("label");
    custom.className = "color-custom";
    const customLabel = document.createElement("span");
    customLabel.textContent = "自由な色";
    const input = document.createElement("input");
    input.type = "color";
    input.value = current;
    input.setAttribute("aria-label", "自由な色を選ぶ");
    input.addEventListener("input", () => applyOptionColor(index, input.value, anchor));
    input.addEventListener("change", closeColorPicker);
    custom.append(customLabel, input);

    popover.append(head, swatches, custom);
    document.body.append(popover);
    colorPicker = popover;
    positionColorPicker(popover, anchor);

    document.addEventListener("pointerdown", handleColorPickerOutside, true);
    document.addEventListener("keydown", handleColorPickerKeydown, true);
    window.addEventListener("resize", closeColorPicker);
    swatches.querySelector("button")?.focus({ preventScroll: true });
  }

  function renderOptions() {
    const controlsDisabled = spinning || exporting !== "";
    if (state.colors.length !== state.options.length) {
      state.colors = state.options.map((_, index) => colorFor(index));
    }
    if (!Array.isArray(state.weights) || state.weights.length !== state.options.length) {
      state.weights = state.options.map((_, index) => normalizeWeight(state.weights?.[index]));
    }
    list.replaceChildren();
    state.options.forEach((value, index) => {
      const item = document.createElement("li");
      item.className = "option-row";
      const dot = document.createElement("button");
      dot.className = "option-color";
      dot.type = "button";
      dot.style.backgroundColor = colorFor(index);
      dot.disabled = controlsDisabled;
      dot.title = "色を変更";
      dot.setAttribute("aria-label", `${value || `選択肢 ${index + 1}`}の色を変更`);
      dot.addEventListener("click", () => openColorPicker(index, dot));

      const input = document.createElement("input");
      input.className = "option-input";
      input.type = "text";
      input.maxLength = MAX_OPTION_LENGTH;
      input.value = value;
      input.disabled = controlsDisabled;
      input.setAttribute("aria-label", `選択肢 ${index + 1}`);
      input.addEventListener("input", () => {
        state.options[index] = input.value;
        renderWheel();
        saveState();
      });
      input.addEventListener("blur", () => {
        if (!input.value.trim()) {
          state.options[index] = "選択肢";
          input.value = "選択肢";
          renderWheel();
          saveState();
        }
      });

      const ratio = document.createElement("label");
      ratio.className = "option-ratio";
      const ratioLabel = document.createElement("span");
      ratioLabel.className = "option-ratio-label";
      ratioLabel.textContent = "比率";

      const weightInput = document.createElement("input");
      weightInput.className = "option-weight";
      weightInput.type = "number";
      weightInput.min = "1";
      weightInput.max = String(MAX_WEIGHT);
      weightInput.step = "1";
      weightInput.value = String(weightAt(index));
      weightInput.disabled = controlsDisabled;
      weightInput.title = "比率（大きいほど当たりやすい）";
      weightInput.setAttribute("aria-label", `${value || `選択肢 ${index + 1}`}の比率`);
      weightInput.addEventListener("input", () => {
        const next = Number(weightInput.value);
        if (Number.isFinite(next) && next >= 1) {
          state.weights[index] = normalizeWeight(next);
          renderWheel();
          saveState();
        }
      });
      weightInput.addEventListener("blur", () => {
        state.weights[index] = normalizeWeight(weightInput.value);
        weightInput.value = String(state.weights[index]);
        renderWheel();
        saveState();
      });
      ratio.append(ratioLabel, weightInput);

      const remove = document.createElement("button");
      remove.className = "remove-option";
      remove.type = "button";
      remove.setAttribute("aria-label", `${value || `選択肢 ${index + 1}`}を削除`);
      remove.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">close</span>';
      remove.disabled = controlsDisabled;
      remove.addEventListener("click", () => {
        state.options.splice(index, 1);
        state.colors.splice(index, 1);
        state.weights.splice(index, 1);
        render();
      });
      item.append(dot, input, ratio, remove);
      list.append(item);
    });

    optionCount.textContent = `${state.options.length} 個`;
    addButton.disabled = controlsDisabled || state.options.length >= MAX_OPTIONS;
    bulkOptions.disabled = controlsDisabled;
    bulkAddButton.disabled = controlsDisabled || state.options.length >= MAX_OPTIONS;
    shuffleButton.disabled = controlsDisabled || state.options.length < MIN_OPTIONS_FOR_TOOLS;
    removeDuplicatesButton.disabled = controlsDisabled || state.options.length < MIN_OPTIONS_FOR_TOOLS;
    sortButton.disabled = controlsDisabled || state.options.length < MIN_OPTIONS_FOR_TOOLS;
    clearOptionsButton.disabled = controlsDisabled || state.options.length === 0;
    resetOptionsButton.disabled = controlsDisabled;
    resetSettingsButton.disabled = controlsDisabled;
    manualSaveButton.disabled = controlsDisabled;
    const hasResult = resultValue.textContent !== "まだ決まっていません";
    imageButton.disabled = controlsDisabled || !hasResult;
    videoButton.disabled = controlsDisabled || !hasResult || state.options.length < MIN_OPTIONS_TO_SPIN || !supportsVideoExport();
    imageButton.textContent = spinning ? "回転中…" : exporting === "image" ? "作成中…" : "画像にする";
    videoButton.textContent = spinning ? "回転中…" : exporting === "video" ? "作成中…" : "動画にする";
  }

  function render() {
    renderOptions();
    renderWheel();
    removeWinner.checked = state.removeWinner;
    needleWobble.checked = state.needleWobble;
    savesEnabled.checked = state.saveEnabled;
    soundEnabled.checked = state.soundEnabled;
    updateSoundVolumeUI();
    savedData.hidden = !state.saveEnabled;
    wheelCard.classList.toggle("wobble-enabled", state.needleWobble);
    speedButtons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.speed === state.spinSpeed));
    });
    historyEnabled.checked = state.historyEnabled;
    clearHistoryOnReset.checked = state.clearHistoryOnReset;
    historyCard.hidden = !state.historyEnabled;
    renderHistory();
    renderSaves();
    spinButton.disabled = spinning || exporting !== "" || state.options.length < MIN_OPTIONS_TO_SPIN;
    const spinLabel = spinButton.querySelector("span:last-child");
    spinLabel.textContent = spinning ? "回転中" : state.options.length < MIN_OPTIONS_TO_SPIN ? "不足" : resultValue.textContent === "まだ決まっていません" ? "回す" : "もう一度";
    spinButton.setAttribute("aria-label", spinning ? "ルーレットが回転中です" : state.options.length < MIN_OPTIONS_TO_SPIN ? `選択肢が不足しています。${MIN_OPTIONS_TO_SPIN}つ以上追加してください` : resultValue.textContent === "まだ決まっていません" ? "ルーレットを回す" : "もう一度ルーレットを回す");
    if (!spinning && state.options.length < MIN_OPTIONS_TO_SPIN) spinHint.textContent = `選択肢が不足しています（${MIN_OPTIONS_TO_SPIN}つ以上必要です）`;
    else if (!spinning) spinHint.textContent = "ボタンを押してスタート";
    saveState();
  }

  function renderHistory() {
    historyList.replaceChildren();
    state.history.forEach((entry, index) => {
      const item = document.createElement("li");
      item.className = "history-item";
      const number = document.createElement("span");
      number.className = "history-number";
      number.textContent = `${state.history.length - index}回目`;
      const value = document.createElement("span");
      value.className = "history-value";
      value.textContent = entry.value;
      item.append(number, value);
      historyList.append(item);
    });
    emptyHistory.hidden = state.history.length > 0;
    document.getElementById("clear-history").disabled = state.history.length === 0;
  }

  function pickWinnerIndex() {
    const total = totalWeight();
    let ticket = random() * total;
    for (let index = 0; index < state.options.length; index += 1) {
      ticket -= weightAt(index);
      if (ticket < 0) return index;
    }
    return state.options.length - 1;
  }

  function getTargetAngle(winnerIndex) {
    if (state.options.length <= 1) return random() * 360;
    const total = totalWeight();
    let before = 0;
    for (let index = 0; index < winnerIndex; index += 1) before += weightAt(index);
    const slice = weightAt(winnerIndex) / total * 360;
    const offset = slice * (0.02 + random() * 0.96);
    const center = before / total * 360 + offset;
    return (360 - (center % 360)) % 360;
  }

  function spin() {
    if (spinning || state.options.length < MIN_OPTIONS_TO_SPIN) return;
    spinning = true;
    spinButton.disabled = true;
    spinButton.querySelector("span:last-child").textContent = "回転中";
    spinButton.setAttribute("aria-label", "ルーレットが回転中です");
    spinHint.textContent = "";
    renderOptions();

    const winnerIndex = pickWinnerIndex();
    const currentAngle = ((rotation % 360) + 360) % 360;
    const targetAngle = getTargetAngle(winnerIndex);
    const adjustment = (targetAngle - currentAngle + 360) % 360;
    lastSpin = {
      winnerIndex,
      winner: state.options[winnerIndex],
      startAngle: currentAngle,
      targetAngle,
      wheelBlob: createWheelImageSource()
    };

    if (state.spinSpeed === "instant") {
      rotation += adjustment;
      rotor.style.transition = "none";
      rotor.style.transform = `rotate(${rotation}deg)`;
      finishSpin(winnerIndex);
      return;
    }

    wheelCard.classList.add("is-spinning");
    rotation += 360 * 6 + adjustment;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reducedMotion ? 300 : SPIN_DURATIONS[state.spinSpeed];
    if (!reducedMotion) startSpinSound(duration);
    rotor.style.transition = `transform ${duration}ms cubic-bezier(.12,.72,.08,1)`;
    rotor.style.transform = `rotate(${rotation}deg)`;
    window.setTimeout(() => finishSpin(winnerIndex), duration + 100);
  }

  function finishSpin(winnerIndex) {
    const winner = state.options[winnerIndex];
    resultValue.textContent = winner;
    if (state.historyEnabled) {
      state.history.unshift({ value: winner, time: Date.now() });
      state.history = state.history.slice(0, 8);
    }
    if (state.removeWinner) {
      state.options.splice(winnerIndex, 1);
      state.colors.splice(winnerIndex, 1);
      state.weights.splice(winnerIndex, 1);
    }
    playResult();
    wheelCard.classList.remove("is-spinning");
    spinning = false;
    render();
    if (state.saveEnabled) recordAutoSave();
  }

  addButton.addEventListener("click", () => {
    if (state.options.length >= MAX_OPTIONS) return;
    state.options.push(`選択肢 ${state.options.length + 1}`);
    state.colors.push(COLORS[state.colors.length % COLORS.length]);
    state.weights.push(1);
    render();
    const inputs = list.querySelectorAll(".option-input");
    inputs[inputs.length - 1]?.focus();
    inputs[inputs.length - 1]?.select();
  });

  bulkAddButton.addEventListener("click", () => {
    const entries = bulkOptions.value.split(/\r?\n/).map(value => value.trim()).filter(Boolean);
    if (!entries.length) {
      optionsMessage.textContent = "候補を1行に1つずつ入力してください。";
      return;
    }
    const availableSlots = MAX_OPTIONS - state.options.length;
    const additions = entries.slice(0, availableSlots).map(value => value.slice(0, MAX_OPTION_LENGTH));
    state.options.push(...additions);
    additions.forEach(() => {
      state.colors.push(COLORS[state.colors.length % COLORS.length]);
      state.weights.push(1);
    });
    bulkOptions.value = "";
    render();
    const skipped = entries.length - additions.length;
    const shortened = entries.slice(0, additions.length).filter(value => value.length > MAX_OPTION_LENGTH).length;
    const notes = [];
    if (skipped) notes.push(`${skipped}件は上限のため追加されませんでした`);
    if (shortened) notes.push(`${shortened}件は${MAX_OPTION_LENGTH}文字までに短縮しました`);
    optionsMessage.textContent = `${additions.length}件追加しました${notes.length ? `（${notes.join("、")}）` : ""}。`;
  });

  shuffleButton.addEventListener("click", () => {
    for (let index = state.options.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [state.options[index], state.options[swapIndex]] = [state.options[swapIndex], state.options[index]];
      [state.colors[index], state.colors[swapIndex]] = [state.colors[swapIndex], state.colors[index]];
      [state.weights[index], state.weights[swapIndex]] = [state.weights[swapIndex], state.weights[index]];
    }
    optionsMessage.textContent = "候補をシャッフルしました。";
    render();
  });

  removeDuplicatesButton.addEventListener("click", () => {
    const originalCount = state.options.length;
    const uniqueOptions = [];
    const uniqueColors = [];
    const uniqueWeights = [];
    const seen = new Set();
    state.options.forEach((value, index) => {
      const normalized = value.trim();
      if (normalized && !seen.has(normalized)) {
        seen.add(normalized);
        uniqueOptions.push(normalized);
        uniqueColors.push(colorFor(index));
        uniqueWeights.push(weightAt(index));
      }
    });
    state.options = uniqueOptions;
    state.colors = uniqueColors;
    state.weights = uniqueWeights;
    optionsMessage.textContent = `${originalCount - uniqueOptions.length}件の重複・空欄を削除しました。`;
    render();
  });

  sortButton.addEventListener("click", () => {
    const japaneseOrder = new Intl.Collator("ja", { numeric: true, sensitivity: "base" });
    const pairs = state.options.map((value, index) => ({ value, color: colorFor(index), weight: weightAt(index) }));
    pairs.sort((left, right) => japaneseOrder.compare(left.value, right.value));
    state.options = pairs.map(pair => pair.value);
    state.colors = pairs.map(pair => pair.color);
    state.weights = pairs.map(pair => pair.weight);
    optionsMessage.textContent = "候補を並び替えました。";
    render();
  });

  clearOptionsButton.addEventListener("click", () => {
    state.options = [];
    state.colors = [];
    state.weights = [];
    resultValue.textContent = "まだ決まっていません";
    lastSpin = null;
    optionsMessage.textContent = "候補をすべて削除しました。";
    render();
  });

  resetOptionsButton.addEventListener("click", () => {
    state.options = [...DEFAULT_OPTIONS];
    state.colors = defaultColors(DEFAULT_OPTIONS.length);
    state.weights = DEFAULT_OPTIONS.map(() => 1);
    if (state.clearHistoryOnReset) state.history = [];
    resultValue.textContent = "まだ決まっていません";
    lastSpin = null;
    bulkOptions.value = "";
    optionsMessage.textContent = state.clearHistoryOnReset
      ? "候補と履歴を初期値に戻しました（設定は保持）。"
      : "候補を初期値に戻しました（設定は保持）。";
    render();
  });

  resetSettingsButton.addEventListener("click", () => {
    state.historyEnabled = false;
    state.clearHistoryOnReset = true;
    state.spinSpeed = "normal";
    state.needleWobble = true;
    state.removeWinner = false;
    state.saveEnabled = false;
    state.soundEnabled = true;
    state.volume = 50;
    bulkOptions.value = "";
    optionsMessage.textContent = "設定を初期値に戻しました。";
    render();
  });

  spinButton.addEventListener("click", spin);
  document.addEventListener("click", event => {
    const control = event.target.closest("button, .toggle-row");
    if (!control || control.disabled || control.id === "spin-button") return;
    playClick();
  }, true);
  editToggle.addEventListener("click", () => {
    const isOpen = optionsCard.classList.toggle("is-open");
    workspace.classList.toggle("is-edit-open", isOpen);
    editToggle.setAttribute("aria-expanded", String(isOpen));
    editToggle.setAttribute("aria-label", isOpen ? "編集を閉じる" : "選択肢を編集");
    editToggle.querySelector(".material-symbols-rounded").textContent = isOpen ? "close" : "edit";
    if (isOpen) optionsCard.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  removeWinner.addEventListener("change", () => {
    state.removeWinner = removeWinner.checked;
    saveState();
  });

  needleWobble.addEventListener("change", () => {
    state.needleWobble = needleWobble.checked;
    wheelCard.classList.toggle("wobble-enabled", state.needleWobble);
    saveState();
  });

  savesEnabled.addEventListener("change", () => {
    state.saveEnabled = savesEnabled.checked;
    savedData.hidden = !state.saveEnabled;
    if (state.saveEnabled && !saves.length) saveMessage.textContent = "回すと自動で保存されます。";
    saveState();
  });

  soundEnabled.addEventListener("change", () => {
    state.soundEnabled = soundEnabled.checked;
    updateSoundVolumeUI();
    saveState();
    if (state.soundEnabled) playClick();
  });

  soundVolume.addEventListener("input", () => {
    state.volume = normalizeVolume(soundVolume.value);
    updateSoundVolumeUI();
    saveState();
  });

  soundVolume.addEventListener("change", () => {
    if (state.soundEnabled) playClick();
  });

  speedButtons.forEach(button => {
    button.addEventListener("click", () => {
      state.spinSpeed = button.dataset.speed;
      speedButtons.forEach(speedButton => {
        speedButton.setAttribute("aria-pressed", String(speedButton === button));
      });
      saveState();
    });
  });

  historyEnabled.addEventListener("change", () => {
    state.historyEnabled = historyEnabled.checked;
    historyCard.hidden = !state.historyEnabled;
    renderHistory();
    saveState();
  });

  clearHistoryOnReset.addEventListener("change", () => {
    state.clearHistoryOnReset = clearHistoryOnReset.checked;
    saveState();
  });

  document.getElementById("clear-history").addEventListener("click", () => {
    state.history = [];
    renderHistory();
    saveState();
  });

  manualSaveButton.addEventListener("click", () => {
    if (spinning || exporting) return;
    saves = [createSnapshot("manual"), ...saves].slice(0, MAX_SAVES);
    saveSaves();
    renderSaves();
    saveMessage.textContent = "手動保存しました。";
  });

  imageButton.addEventListener("click", async () => {
    if (spinning || exporting) return;
    exporting = "image";
    exportProgress.hidden = false;
    exportProgress.value = 5;
    renderOptions();
    exportMessage.textContent = "画像を作成しています…";
    try {
      const image = await loadWheelImage();
      exportProgress.value = 40;
      const { canvas, context } = createExportCanvas();
      const result = resultValue.textContent === "まだ決まっていません" ? "" : resultValue.textContent;
      drawExportFrame(context, image, rotation, result);
      exportProgress.value = 70;
      const blob = await createCanvasBlob(canvas, "image/png");
      exportProgress.value = 95;
      const filename = `${createFilenameBase()}.png`;
      downloadBlob(blob, filename);
      exportProgress.value = 100;
      exportMessage.textContent = `画像を保存しました（${filename}）。`;
    } catch (error) {
      console.error("ルーレット画像を保存できませんでした。", error);
      exportMessage.textContent = "画像を作成できませんでした。";
    } finally {
      exporting = "";
      renderOptions();
    }
  });

  videoButton.addEventListener("click", async () => {
    if (spinning || exporting) return;
    exporting = "video";
    exportProgress.hidden = false;
    exportProgress.value = 0;
    renderOptions();
    exportMessage.textContent = "動画を作成しています…";
    try {
      const { blob, format } = await createWheelVideo(progress => {
        exportProgress.value = progress;
      });
      const filename = `${createFilenameBase()}.${format.extension}`;
      downloadBlob(blob, filename);
      exportMessage.textContent = format.extension === "mp4"
        ? `MP4動画を保存しました（${filename}）。`
        : `MP4非対応のためWebM形式で保存しました（${filename}）。`;
    } catch (error) {
      console.error("ルーレット動画を保存できませんでした。", error);
      exportMessage.textContent = error instanceof Error ? error.message : "動画を作成できませんでした。";
    } finally {
      exporting = "";
      renderOptions();
    }
  });

  if (!supportsVideoExport()) {
    exportMessage.textContent = "このブラウザーでは動画保存に対応していません。";
  }

  const baseYear = 2026;
  const currentYear = new Date().getFullYear();
  const hostname = window.location.hostname;
  const footerElement = document.getElementById("footer-copy");
  const yearDisplay = currentYear > baseYear ? `${baseYear} ~ ${currentYear}` : baseYear;
  if (
    hostname === "hamuzon.github.io" ||
    hostname.endsWith(".hamuzon.github.io") ||
    hostname === "hamuzon-jp.f5.si"
  ) {
    document.title = "ルーレット / Roulette @hamuzon";
  } else if (hostname === "hamusata.f5.si" || hostname.endsWith(".hamusata.f5.si")) {
    document.title = "ルーレット / Roulette @hamusata";
  }

  let copyrightContent = `&copy; ${yearDisplay} Roulette`;

  if (hostname === "hamuzon.github.io") {
    copyrightContent = `&copy; ${yearDisplay} <a href="https://hamuzon.github.io" target="_blank" rel="noopener noreferrer">@hamuzon</a> Roulette`;
  } else if (hostname === "hamusata.f5.si" || hostname.endsWith(".hamusata.f5.si")) {
    copyrightContent = `&copy; ${yearDisplay} <a href="https://hamusata.f5.si" target="_blank" rel="noopener noreferrer">@hamusata</a> Roulette`;
  } else if (hostname === "hamuzon-jp.f5.si") {
    copyrightContent = `&copy; ${yearDisplay} <a href="https://hamuzon-jp.f5.si" target="_blank" rel="noopener noreferrer">@hamuzon</a> Roulette`;
  }

  if (footerElement) footerElement.innerHTML = copyrightContent;
  rotor.style.transform = "rotate(0deg)";
  render();
})();
