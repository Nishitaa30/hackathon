// browser voice (speak + listen)
import { useEffect, useRef, useState } from "react";

function pickBestVoice() {
  const voices = window.speechSynthesis?.getVoices?.() || [];
  if (voices.length === 0) return null;

  
  const preferredNames = [
    "Google UK English Female",
    "Google US English",
    "Microsoft Aria", 
    "Microsoft Jenny",
    "Samantha", 
    "Microsoft Heera", 
    "Google हिन्दी",
    "Rishi", 
  ];

  
  for (const name of preferredNames) {
    const match = voices.find((v) => v.name.includes(name));
    if (match) return match;
  }
  
  const indian = voices.find((v) => v.lang === "en-IN");
  if (indian) return indian;
  
  const nice = voices.find(
    (v) => v.lang.startsWith("en") && /google|microsoft|natural/i.test(v.name)
  );
  if (nice) return nice;
  
  return voices.find((v) => v.lang.startsWith("en")) || voices[0];
}

function cleanForSpeech(text) {
  return text
    .replace(/https?:\/\/\S+/g, "") 
    .replace(/[*_#`>→✦✓•]/g, " ") // remove markdown/symbols
    .replace(/\s+/g, " ")
    .trim();
}

export function useVoice() {
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true); // bot speaks by default
  const recognitionRef = useRef(null);
  const voiceRef = useRef(null);

  // Set up speech recognition once.
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return; // Browser does not support it — mic button hidden.

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN"; // Indian English
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;
  }, []);

  // Load the best voice. Voices load async, so listen for the event too.
  useEffect(() => {
    if (!window.speechSynthesis) return;
    const load = () => {
      voiceRef.current = pickBestVoice();
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speechSupported =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  // Speak a piece of text out loud, using the best voice and natural settings.
  function speak(text) {
    if (!voiceOn || !window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel(); // stop anything already speaking

    const utterance = new SpeechSynthesisUtterance(cleanForSpeech(text));
    const voice = voiceRef.current || pickBestVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = "en-IN";
    }
    // Slightly slower and a touch higher = warmer, less robotic.
    utterance.rate = 0.95;
    utterance.pitch = 1.05;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    window.speechSynthesis?.cancel();
  }

  // Listen for one spoken question. Resolves with the transcript.
  function listen() {
    return new Promise((resolve) => {
      const recognition = recognitionRef.current;
      if (!recognition) return resolve("");

      setListening(true);
      recognition.start();

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setListening(false);
        resolve(transcript);
      };
      recognition.onerror = () => {
        setListening(false);
        resolve("");
      };
      recognition.onend = () => setListening(false);
    });
  }

  return {
    listening,
    voiceOn,
    setVoiceOn,
    speak,
    stopSpeaking,
    listen,
    speechSupported,
  };
}
