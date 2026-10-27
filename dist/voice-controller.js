import {setLayoutValues} from './runtime-layout.js?v=prototype-member-message252';
import { escapeHtml } from './ui-utils.js?v=prototype-member-message252';

export function createVoiceController({state,icon,composerSurface,exampleFieldUpdate,exampleReportRequest,environment=window}) {
const window=environment,document=environment.document,navigator=environment.navigator;
const requestAnimationFrame=environment.requestAnimationFrame.bind(environment),cancelAnimationFrame=environment.cancelAnimationFrame.bind(environment),clearInterval=environment.clearInterval.bind(environment);
let voiceSession=null;
function stopVoiceCapture() {
  if (!voiceSession) return;
  const session = voiceSession;
  voiceSession = null;
  if (session.animation) cancelAnimationFrame(session.animation);
  if (session.demoTimer) clearInterval(session.demoTimer);
  if (session.recognition) { session.recognition.onend = null; session.recognition.onresult = null; session.recognition.onerror = null; try { session.recognition.stop(); } catch { /* Already stopped. */ } }
  session.stream?.getTracks().forEach((track) => track.stop());
  session.audioContext?.close().catch(() => {});
}
function voiceStatus(message, mode) {
  const status = document.querySelector('#voice-status');
  if (status) status.textContent = message;
  if (mode) voiceSession?.form.classList.toggle('is-listening', mode === 'listening');
  const stop = document.querySelector('.voice-stop');
  if (stop && mode) {
    const listening = mode === 'listening';
    stop.dataset.action = listening ? 'voice-stop' : 'voice-live';
    stop.setAttribute('aria-label', listening ? 'Stop listening' : 'Use live microphone');
    stop.title = listening ? 'Stop listening' : 'Use live microphone';
    stop.innerHTML = listening ? '<span aria-hidden="true">■</span>' : icon('mic');
  }
}
function updateVoiceSend() {
  const send = document.querySelector('.voice-send');
  const transcript = document.querySelector('#voice-transcript');
  if (send) send.disabled = !transcript?.value.trim();
}
function startVoiceComposer() {
  const form = document.querySelector('#composer');
  if (!form || voiceSession) return;
  const typed = form.elements.message.value;
  const memberVoice = form.classList.contains('member-update-composer');
  voiceSession = { form, original: form.innerHTML, initialText: typed, stream: null, audioContext: null, animation: null, recognition: null, finalText: typed };
  form.classList.add('voice-composer');
  form.innerHTML = composerSurface(`<div class="voice-transcript-row"><textarea id="voice-transcript" name="message" rows="1" wrap="soft" aria-label="Voice message transcript" placeholder="Edit your update…">${escapeHtml(typed)}</textarea><span id="voice-status" class="voice-status sr-only" role="status"></span></div><div class="voice-controls"><button type="button" class="voice-round voice-cancel" data-action="voice-cancel" aria-label="Cancel voice input" title="Cancel"><span aria-hidden="true">×</span></button><div class="voice-waveform" role="img" aria-label="${memberVoice ? 'Voice input waveform' : 'Example playback waveform'}">${Array.from({ length: 25 }, () => '<i></i>').join('')}</div><button type="button" class="voice-round voice-stop" data-action="voice-stop" aria-label="${memberVoice ? 'Stop listening' : 'Stop playback'}" title="${memberVoice ? 'Stop listening' : 'Stop playback'}"><span aria-hidden="true">■</span></button><button type="submit" class="voice-round voice-send" aria-label="${memberVoice ? 'Copy message' : 'Send voice message'}" title="${memberVoice ? 'Copy message' : 'Submit transcript'}" disabled><span aria-hidden="true">↑</span></button></div>`,'voice-composer-panel');
  if (memberVoice) { updateVoiceSend(); startLiveVoiceCapture(); }
  else playExampleUpdate();
}
function startLiveVoiceCapture() {
  const session = voiceSession;
  if (!session) return;
  const form = session.form;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition || !navigator.mediaDevices?.getUserMedia) { voiceStatus('Speech recognition is unavailable. You can edit and send the transcript.', 'ready'); return; }
  session.example = false;
  session.stopped = false;
  session.finalText = form.querySelector('#voice-transcript')?.value || '';
  voiceStatus('Requesting microphone access', 'ready');
  navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
    if (voiceSession !== session || session.example || session.stopped) { stream.getTracks().forEach((track) => track.stop()); return; }
    session.stream = stream;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      session.audioContext = new AudioContext();
      const source = session.audioContext.createMediaStreamSource(stream);
      const analyser = session.audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const samples = new Uint8Array(analyser.frequencyBinCount);
      const bars = [...form.querySelectorAll('.voice-waveform i')];
      const draw = () => {
        if (voiceSession !== session) return;
        analyser.getByteTimeDomainData(samples);
        const activity = samples.reduce((sum, value) => sum + Math.abs(value - 128), 0) / samples.length;
        bars.forEach((bar, index) => { setLayoutValues(bar,{height:`${Math.min(22,5+activity*(1.2+(index%7)*.22))}px`}); });
        session.animation = requestAnimationFrame(draw);
      };
      draw();
    }
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = navigator.language || 'en-US';
    session.recognition = recognition;
    recognition.onresult = (event) => {
      let finalText = session.finalText;
      let interim = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const words = event.results[index][0].transcript.trim();
        if (event.results[index].isFinal) finalText = `${finalText} ${words}`.trim();
        else interim = `${interim} ${words}`.trim();
      }
      session.finalText = finalText;
      const transcript = form.querySelector('#voice-transcript');
      if (transcript) transcript.value = `${finalText} ${interim}`.trim();
      updateVoiceSend();
    };
    recognition.onerror = () => voiceStatus('Listening stopped. Edit or try the example.', 'ready');
    recognition.onend = () => { if (voiceSession === session) { if (!session.example) voiceStatus('Ready to send or edit.', 'ready'); session.stream?.getTracks().forEach((track) => track.stop()); if (session.animation) cancelAnimationFrame(session.animation); } };
    try { recognition.start(); voiceStatus('Listening · words appear as you speak', 'listening'); }
    catch { voiceStatus('Microphone could not start. Type or try the example.', 'ready'); session.stream.getTracks().forEach((track) => track.stop()); }
  }).catch(() => voiceStatus('Microphone unavailable. Type or try the example.', 'ready'));
}
function playExampleUpdate() {
  const session = voiceSession;
  if (!session) return;
  const transcript = session.form.querySelector('#voice-transcript');
  session.example = true;
  session.recognition?.stop();
  session.stream?.getTracks().forEach((track) => track.stop());
  if (session.animation) cancelAnimationFrame(session.animation);
  if (session.demoTimer) clearInterval(session.demoTimer);
  session.form.classList.add('is-demo');
  const words = (['home', 'new-chat', 'workspace-chat'].includes(state.page) ? exampleReportRequest : exampleFieldUpdate).split(' ');
  let count = 0;
  if (transcript) transcript.value = '';
  session.finalText = '';
  updateVoiceSend();
  voiceStatus('Example playback', 'listening');
  session.demoTimer = window.setInterval(() => {
    if (voiceSession !== session || !transcript) { clearInterval(session.demoTimer); return; }
    count = Math.min(words.length, count + 1);
    transcript.value = words.slice(0, count).join(' ');
    session.finalText = transcript.value;
    updateVoiceSend();
    if (count === words.length) {
      clearInterval(session.demoTimer);
      session.demoTimer = null;
      session.form.classList.remove('is-demo');
      voiceStatus('Ready to send or edit', 'ready');
      transcript.focus();
    }
  }, 150);
}

return {stopVoiceCapture,voiceStatus,updateVoiceSend,startVoiceComposer,startLiveVoiceCapture,playExampleUpdate,get session(){return voiceSession;}};
}
