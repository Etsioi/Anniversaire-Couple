const creatorPage = document.getElementById("creatorPage");
const introPage = document.getElementById("introPage");
const surprisePage = document.getElementById("surprisePage");

const openSurpriseBtn = document.getElementById("openSurpriseBtn");

const messageForm = document.getElementById("messageForm");
const titleInput = document.getElementById("titleInput");
const textInput = document.getElementById("textInput");
const signatureInput = document.getElementById("signatureInput");

const linkBox = document.getElementById("linkBox");
const generatedLink = document.getElementById("generatedLink");
const copyBtn = document.getElementById("copyBtn");
const openLink = document.getElementById("openLink");

const candles = [...document.querySelectorAll(".candle")];
const hint = document.getElementById("hint");

const revealedMessage = document.getElementById("revealedMessage");
const revealedTitle = document.getElementById("revealedTitle");
const revealedText = document.getElementById("revealedText");
const revealedSignature = document.getElementById("revealedSignature");

let secretData = null;
let messageAlreadyRevealed = false;

function base64UrlEncode(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function base64UrlDecode(value) {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);

  const bytes = Uint8Array.from(binary, (character) =>
    character.charCodeAt(0)
  );

  return new TextDecoder().decode(bytes);
}

function createEncodedData(title, text, signature) {
  return base64UrlEncode(JSON.stringify({ title, text, signature }));
}

function readEncodedData() {
  const params = new URLSearchParams(window.location.search);
  const data = params.get("d");

  if (!data) return null;

  try {
    const decoded = JSON.parse(base64UrlDecode(data));

    if (!decoded.title || !decoded.text) {
      return null;
    }

    return decoded;
  } catch (error) {
    return null;
  }
}

function hideAllPages() {
  creatorPage.classList.add("hidden");
  introPage.classList.add("hidden");
  surprisePage.classList.add("hidden");
}

function showCreatorPage() {
  hideAllPages();
  creatorPage.classList.remove("hidden");
}

function showIntroPage(data) {
  secretData = data;
  hideAllPages();
  introPage.classList.remove("hidden");
}

function showSurprisePage() {
  hideAllPages();
  surprisePage.classList.remove("hidden");
  updateHint();
}

function updateHint() {
  const remaining = candles.filter(
    (candle) => !candle.classList.contains("out")
  ).length;

  if (remaining === 0) {
    revealMessage();
  } else if (remaining === 1) {
    hint.textContent = "Encore une bougie à éteindre ✨";
  } else {
    hint.textContent = `Encore ${remaining} bougies à éteindre ✨`;
  }
}

function revealMessage() {
  if (messageAlreadyRevealed) return;

  messageAlreadyRevealed = true;

  hint.textContent = "Toutes les bougies sont éteintes… le message arrive ❤️";

  revealedTitle.textContent = secretData.title;
  revealedText.textContent = secretData.text;

  if (secretData.signature) {
    revealedSignature.textContent = secretData.signature;
    revealedSignature.classList.remove("hidden");
  } else {
    revealedSignature.textContent = "";
    revealedSignature.classList.add("hidden");
  }

  // Le message est ajouté immédiatement dans la page, sous le gâteau.
  // Il n'est pas en overlay : la page défile directement vers lui.
  revealedMessage.classList.remove("hidden");

  // Effets festifs presque tout de suite après la dernière bougie.
  setTimeout(() => {
    launchHearts();
    launchConfetti();
  }, 80);

  // Défilement direct, mais doux : il démarre rapidement.
  setTimeout(() => {
    scrollToMessageNow();
  }, 180);

  // L'animation de la carte démarre pendant le défilement,
  // pour qu'on voie vraiment l'apparition du message.
  setTimeout(() => {
    revealedMessage.classList.add("is-visible");
  }, 260);
}

function scrollToMessageNow() {
  const rect = revealedMessage.getBoundingClientRect();
  const viewportHeight = window.innerHeight;

  // On vise une position confortable : ni collée en haut, ni trop basse.
  const topOffset = Math.max(22, viewportHeight * 0.13);
  const targetY = window.scrollY + rect.top - topOffset;

  animateScrollTo(targetY, 820);
}

function animateScrollTo(targetY, duration = 820) {
  const startY = window.scrollY;
  const maxY = document.documentElement.scrollHeight - window.innerHeight;
  const finalY = Math.max(0, Math.min(targetY, maxY));
  const distance = finalY - startY;

  if (Math.abs(distance) < 8) return;

  const startTime = performance.now();

  function easeInOutCubic(t) {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function step(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeInOutCubic(progress);

    window.scrollTo(0, startY + distance * eased);

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

function launchHearts() {
  const colors = ["#ff4d8d", "#ff6f9e", "#d6336c", "#f06595", "#c9184a"];
  const heartCount = 42;

  for (let i = 0; i < heartCount; i++) {
    const heart = document.createElement("span");

    heart.className = "floating-heart";
    heart.textContent = "❤";

    heart.style.setProperty("--x", `${Math.random() * 100}vw`);
    heart.style.setProperty("--size", `${18 + Math.random() * 30}px`);
    heart.style.setProperty("--duration", `${2.7 + Math.random() * 2.4}s`);
    heart.style.setProperty(
      "--rotation",
      `${Math.random() * 100 - 50}deg`
    );
    heart.style.setProperty(
      "--heart-color",
      colors[Math.floor(Math.random() * colors.length)]
    );

    document.body.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 5600);
  }
}

function launchConfetti() {
  const colors = [
    "#ff6f9e",
    "#ffd166",
    "#9b5de5",
    "#06d6a0",
    "#ffffff",
    "#f06595",
    "#ff922b",
    "#74c0fc",
  ];

  createConfettiWave(135, 0);
  createConfettiWave(105, 320);
  createConfettiWave(65, 680);

  function createConfettiWave(confettiCount, delay) {
    setTimeout(() => {
      for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement("span");

        confetti.className = "confetti-piece";

        confetti.style.setProperty("--x", `${Math.random() * 100}vw`);
        confetti.style.setProperty("--w", `${5 + Math.random() * 8}px`);
        confetti.style.setProperty("--h", `${9 + Math.random() * 16}px`);
        confetti.style.setProperty(
          "--duration",
          `${2.6 + Math.random() * 2.8}s`
        );
        confetti.style.setProperty(
          "--rotation",
          `${Math.random() * 360}deg`
        );
        confetti.style.setProperty(
          "--end-rotation",
          `${420 + Math.random() * 900}deg`
        );
        confetti.style.setProperty(
          "--color",
          colors[Math.floor(Math.random() * colors.length)]
        );

        document.body.appendChild(confetti);

        setTimeout(() => {
          confetti.remove();
        }, 6500);
      }
    }, delay);
  }
}

messageForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const text = textInput.value.trim();
  const signature = signatureInput ? signatureInput.value.trim() : "";


  if (!title || !text) return;

  const encoded = createEncodedData(title, text, signature);
  const url = `${window.location.origin}${window.location.pathname}?d=${encoded}`;

  generatedLink.value = url;
  openLink.href = url;
  linkBox.classList.remove("hidden");
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(generatedLink.value);

    copyBtn.textContent = "Copié ❤️";

    setTimeout(() => {
      copyBtn.textContent = "Copier";
    }, 1600);
  } catch (error) {
    generatedLink.select();
    document.execCommand("copy");
  }
});

openSurpriseBtn.addEventListener("click", () => {
  showSurprisePage();
});

candles.forEach((candle) => {
  candle.addEventListener("click", () => {
    if (candle.classList.contains("out")) return;

    candle.classList.add("out");
    candle.setAttribute("aria-label", "Bougie éteinte");

    updateHint();
  });
});

const dataFromUrl = readEncodedData();

if (dataFromUrl) {
  showIntroPage(dataFromUrl);
} else {
  showCreatorPage();
}
