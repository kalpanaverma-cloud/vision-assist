// ======== CAMERA ========
const video = document.getElementById("camera");
const canvas = document.getElementById("canvas");
const output = document.getElementById("output");

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    video.srcObject = stream;
    output.textContent = "Camera started...";
  } catch (err) {
    output.textContent = "Error accessing camera: " + err.message;
  }
}

// ======== VOICE COMMANDS ========
let recognition;

function startListening() {
  if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
    output.textContent = "Speech Recognition not supported in your browser.";
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.start();
  output.textContent = "Listening...";

  recognition.onresult = (event) => {
    const command = event.results[0][0].transcript.toLowerCase();
    output.textContent = `You said: "${command}"`;

    // Example commands
    if (command.includes("camera")) startCamera();
    if (command.includes("object")) detectObject();
    if (command.includes("text")) readText();
    if (command.includes("speak")) speakOutput();
  };

  recognition.onerror = (event) => {
    output.textContent = "Voice error: " + event.error;
  };

  recognition.onend = () => {
    output.textContent += " (Stopped listening)";
  };
}

// ======== SPEAK OUTPUT ========
function speakOutput() {
  const text = output.textContent;
  if (!text) return;

  const synth = window.speechSynthesis;
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1;
  synth.speak(utter);
}

// ======== OBJECT DETECTION (TensorFlow.js + Coco-SSD) ========
let model;
async function loadModel() {
  output.textContent = "Loading object detection model...";
  model = await cocoSsd.load();
  output.textContent = "Object detection model loaded!";
}
loadModel();

async function detectObject() {
  if (!model) {
    output.textContent = "Model not loaded yet.";
    return;
  }

  // Draw current frame to canvas
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);

  const predictions = await model.detect(canvas);

  if (predictions.length === 0) {
    output.textContent = "No objects detected.";
  } else {
    output.textContent = "Detected objects: " + predictions.map(p => p.class).join(", ");
  }
}

// ======== TEXT READING ========
async function readText() {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);

  output.textContent = "Reading text from camera...";

  const { data: { text } } = await Tesseract.recognize(canvas, 'eng', {
    logger: m => console.log(m)
  });

  output.textContent = "Detected text: " + text;
}

// ======== EMERGENCY HELP (Simple example) ========
function emergencyHelp() {
  alert("Emergency help activated! Sending alert...");
  // In a real app, you can send a request to a server or SMS API
}