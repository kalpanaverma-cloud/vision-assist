const video=document.getElementById("camera");
const canvas=document.getElementById("canvas");
const output=document.getElementById("output");
let model,stream,running=false,isSpeaking=false,language="en";

// Camera
async function startCamera(){
  try{stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});video.srcObject=stream;output.textContent="Camera started";} 
  catch(err){output.textContent="Camera error: "+err.message;}
}

// Object detection
async function loadModel(){output.textContent="Loading model...";model=await cocoSsd.load();output.textContent="Model loaded!";}
loadModel();

async function detectObject(){
  if(!model){output.textContent="Model not loaded";return;}
  canvas.width=video.videoWidth;canvas.height=video.videoHeight;
  canvas.getContext("2d").drawImage(video,0,0);
  const predictions=await model.detect(canvas);
  output.textContent=predictions.length>0?"Detected: "+predictions.map(p=>p.class).join(", "):"No objects detected";
}

// Text reading
async function readText(){
  canvas.width=video.videoWidth;canvas.height=video.videoHeight;
  canvas.getContext("2d").drawImage(video,0,0);
  output.textContent="Reading text...";
  const { data:{ text } } = await Tesseract.recognize(canvas,'eng');
  output.textContent="Detected text: "+text;
}

// Voice
function startListening(){
  if(!('SpeechRecognition' in window||'webkitSpeechRecognition' in window)){output.textContent="Voice not supported";return;}
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const recognition=new Recognition(); recognition.lang='en-US'; recognition.interimResults=false; recognition.start();
  output.textContent="Listening...";
  recognition.onresult=e=>{ const cmd=e.results[0][0].transcript.toLowerCase(); output.textContent="You said: "+cmd;
    if(cmd.includes("camera")) startCamera(); if(cmd.includes("object")) detectObject(); if(cmd.includes("text")) readText();}
}

// Speak
function speak(text){if(isSpeaking)return;isSpeaking=true;let utter=new SpeechSynthesisUtterance(text);utter.lang=language==="hi"?"hi-IN":"en-US";utter.onend=()=>isSpeaking=false;window.speechSynthesis.speak(utter);}
function speakOutput(){speak(output.textContent);}

// Emergency
function emergencyHelp(){alert("Emergency activated!");}

// Buttons
document.getElementById("start-system").onclick=async()=>{if(!stream) await startCamera(); if(!model) await loadModel(); running=true; speak("System started");};
document.getElementById("stop-system").onclick=()=>{running=false; if(stream) stream.getTracks().forEach(t=>t.stop()); video.srcObject=null; speechSynthesis.cancel(); output.textContent="Stopped";};
document.getElementById("lang-en").onclick=()=>{language="en"; speak("Language changed");};
document.getElementById("lang-hi").onclick=()=>{language="hi"; speak("भाषा बदल गई");};
document.getElementById("start-camera").onclick=startCamera;
document.getElementById("detect-object").onclick=detectObject;
document.getElementById("read-text").onclick=readText;
document.getElementById("start-listening").onclick=startListening;
document.getElementById("speak-output").onclick=speakOutput;
document.getElementById("emergency-help").onclick=emergencyHelp;

// Payment demo
document.getElementById("start-payment").onclick=()=>{alert("Payment demo: $1 via Stripe (demo)"); output.textContent="Payment simulated. Thank you!";}
