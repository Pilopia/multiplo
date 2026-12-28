// Count cues belong to the exact editorial audio file, not to scene timers.
export function spokenCountIndex(cues, seconds, count) {
  if (!Array.isArray(cues) || cues.length !== count || !Number.isFinite(seconds)
      || !cues.every((v,i) => Number.isFinite(v) && v >= 0 && (i === 0 || v > cues[i - 1]))) return -1;
  for (let i=cues.length-1;i>=0;i--) if (seconds*1000 >= cues[i]) return i;
  return -1;
}

export function bindSpokenCount(scene, media, cues) {
  if (!scene || !media?.addEventListener || !Array.isArray(cues)) return;
  const targets = [...scene.querySelectorAll('[data-mm-count-target]')];
  if (!targets.length || targets.length !== cues.length) return;
  let frame = null, active = -2;
  const paint = (index) => {
    if (active === index) return;
    targets.forEach((target, i) => target.classList.toggle('mm-count-active', i === index));
    active = index;
  };
  const stop = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    paint(-1);
  };
  const tick = () => {
    frame = null;
    if (!scene.isConnected) { close(); return; }
    if (media.paused || media.ended) { stop(); return; }
    paint(spokenCountIndex(cues, media.currentTime, targets.length));
    frame = requestAnimationFrame(tick);
  };
  const play = () => { if (frame === null) frame = requestAnimationFrame(tick); };
  function close() {
    stop();
    media.removeEventListener('playing', play);
    media.removeEventListener('pause', stop);
    media.removeEventListener('ended', close);
    media.removeEventListener('error', close);
  }
  media.addEventListener('playing', play);
  media.addEventListener('pause', stop);
  media.addEventListener('ended', close);
  media.addEventListener('error', close);
  if (!media.paused) play();
}
