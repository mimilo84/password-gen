const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?/~",
};

// Rejection sampling avoids modulo bias: a plain `% max` makes low values more likely.
function randomInt(max) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
}

function pick(chars) {
  return chars[randomInt(chars.length)];
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generatePassword(length, sets) {
  const all = sets.join("");
  // One character from each chosen set first, so every set is present.
  const chars = sets.map(pick);
  while (chars.length < length) {
    chars.push(pick(all));
  }
  return shuffle(chars).join("");
}

const passwordEl = document.getElementById("password");
const lengthEl = document.getElementById("length");
const lengthNumberEl = document.getElementById("length-number");
const messageEl = document.getElementById("message");

const MIN_LENGTH = Number(lengthNumberEl.min);
const MAX_LENGTH = Number(lengthNumberEl.max);

// Returns null for empty, fractional or out-of-range input.
function readLength() {
  const n = Number(lengthNumberEl.value);
  if (lengthNumberEl.value === "" || !Number.isInteger(n)) return null;
  if (n < MIN_LENGTH || n > MAX_LENGTH) return null;
  return n;
}

function update() {
  const sets = Object.keys(SETS)
    .filter((id) => document.getElementById(id).checked)
    .map((id) => SETS[id]);

  if (sets.length === 0) {
    passwordEl.value = "";
    messageEl.textContent = "Select at least one character type.";
    return;
  }

  const length = readLength();
  if (length === null) {
    passwordEl.value = "";
    messageEl.textContent = `Length must be a whole number from ${MIN_LENGTH} to ${MAX_LENGTH}.`;
    return;
  }

  messageEl.textContent = "";
  passwordEl.value = generatePassword(length, sets);
}

lengthEl.addEventListener("input", () => {
  lengthNumberEl.value = lengthEl.value;
  update();
});

// The range input clamps values above its max, so the slider sits at the end for long lengths.
lengthNumberEl.addEventListener("input", () => {
  const length = readLength();
  if (length !== null) lengthEl.value = length;
  update();
});

// On blur or Enter, replace bad input with the nearest valid length.
lengthNumberEl.addEventListener("change", () => {
  if (readLength() !== null) return;
  const n = Math.round(Number(lengthNumberEl.value));
  const fixed = Number.isNaN(n) || lengthNumberEl.value === ""
    ? Number(lengthEl.value)
    : Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, n));
  lengthNumberEl.value = fixed;
  lengthEl.value = fixed;
  update();
});

for (const id of Object.keys(SETS)) {
  document.getElementById(id).addEventListener("change", update);
}

document.getElementById("generate").addEventListener("click", update);

document.getElementById("copy").addEventListener("click", async () => {
  if (!passwordEl.value) return;
  try {
    await navigator.clipboard.writeText(passwordEl.value);
    messageEl.textContent = "Copied.";
  } catch {
    passwordEl.select();
    messageEl.textContent = "Copy failed. Press Ctrl+C.";
  }
});

update();

// Browsers ignore resizeTo in normal tabs. It only works in an installed app window.
function fitWindow() {
  if (!matchMedia("(display-mode: standalone)").matches) return;
  const body = getComputedStyle(document.body);
  const padX = parseFloat(body.paddingLeft) + parseFloat(body.paddingRight);
  const padY = parseFloat(body.paddingTop) + parseFloat(body.paddingBottom);
  const main = document.querySelector("main").getBoundingClientRect();
  const frameX = window.outerWidth - window.innerWidth;
  const frameY = window.outerHeight - window.innerHeight;
  window.resizeTo(
    Math.ceil(main.width + padX + frameX),
    Math.ceil(main.height + padY + frameY)
  );
}

window.addEventListener("load", fitWindow);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}
