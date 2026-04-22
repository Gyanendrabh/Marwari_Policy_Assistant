let dict = {};
let schemes = {};

async function init() {
  speechSynthesis.cancel();
  document.getElementById("schemeLink").innerHTML = "";

  dict = await fetch('phrases.json').then(res => res.json());

  schemes = await fetch('schemes.json').then(res => res.json());

  startListening();
}

function startListening() {
  const recognition = new webkitSpeechRecognition();
  recognition.lang = "hi-IN";
  document.getElementById("output").innerText = "🎧 सुन रहे हैं...";
  recognition.start();

 recognition.onresult = function(event) {
  let speech = event.results[0][0].transcript.toLowerCase();

  let scheme = detectScheme(speech);

  if (scheme) {
    speakOutput(scheme.response);

    // 🔥 Show link
    document.getElementById("schemeLink").innerHTML =
      `<a href="${scheme.link}" target="_blank">🔗 पूरी जानकारी यहाँ देखें</a>`;
  } else {
    let marwari = convertToMarwari(speech);
    speakOutput(marwari);

    // ❌ Remove link if no scheme
    document.getElementById("schemeLink").innerHTML = "";
  }
};
}

function convertToMarwari(text) {
  let words = text.split(" ");

  let converted = words.map(word => {
    return dict[word] || word;
  });

  return converted.join(" ");
}

function speakOutput(text) {
  let utterance = new SpeechSynthesisUtterance(text);

  let voices = speechSynthesis.getVoices();

  // Find Hindi voice
  let hindiVoice = voices.find(voice => voice.lang === "hi-IN");

  if (hindiVoice) {
    utterance.voice = hindiVoice;
  }

  utterance.lang = "hi-IN";

  // ✅ SHOW STATUS BEFORE SPEAKING
  document.getElementById("output").innerText = "🗣️ जवाब दे रहे हैं...";

  speechSynthesis.speak(utterance);

  // ✅ AFTER SPEAKING ENDS
  utterance.onend = () => {
    document.getElementById("output").innerText = "फिर से बोल सकते हैं";
  };
}

function detectScheme(speech) {
  for (let key in schemes) {
    let scheme = schemes[key];

    for (let word of scheme.keywords) {
      if (speech.includes(word)) {
        return scheme; // return full object
      }
    }
  }
  return null;
}