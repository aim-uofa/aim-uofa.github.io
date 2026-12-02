(() => {
  'use strict';
  const player = document.querySelector('#scene-player');
  const choices = [...document.querySelectorAll('.scene-choice')];
  const title = document.querySelector('#scene-title');
  const counter = document.querySelector('#scene-count');
  const error = document.querySelector('.scene-error');
  const buffering = document.querySelector('#scene-buffering');
  const download = document.querySelector('#scene-download');
  let selected = 0;

  // Videos are muted so autoplay can start in browsers that allow it.
  const play = () => { player.play().catch(() => {}); };
  function selectScene(index) {
    selected = (index + choices.length) % choices.length;
    const choice = choices[selected];
    const number = String(selected + 1).padStart(2, '0');
    player.pause();
    error.hidden = true;
    buffering.hidden = false;
    player.poster = choice.dataset.poster;
    player.src = choice.getAttribute('href');
    player.setAttribute('aria-label', `Scene ${number}: 4D reconstruction video`);
    player.querySelector('source').src = choice.href;
    const fallback = player.querySelector('a');
    fallback.href = choice.href;
    fallback.textContent = `Open Scene ${number} video`;
    download.href = choice.href;
    title.textContent = `Scene ${number}`;
    counter.textContent = `${number} / 03`;
    choices.forEach((item, i) => {
      const active = i === selected;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
      item.querySelector('.scene-choice-state').textContent = active ? 'Selected' : 'View scene';
    });
    player.load();
    play();
  }

  choices.forEach((choice, index) => {
    // Real video links remain usable when JavaScript is unavailable.
    choice.setAttribute('role', 'button');
    choice.setAttribute('aria-controls', 'scene-panel');
    choice.setAttribute('aria-pressed', String(index === selected));
    choice.removeAttribute('aria-current');
    choice.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectScene(index);
    });
    choice.addEventListener('keydown', event => {
      if (event.key === ' ') {
        event.preventDefault();
        selectScene(index);
        return;
      }
      const targets = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: choices.length - 1 };
      if (!(event.key in targets)) return;
      event.preventDefault();
      const next = (targets[event.key] + choices.length) % choices.length;
      choices[next].focus();
      selectScene(next);
    });
  });
  document.querySelector('.scene-navigation').hidden = false;
  document.querySelector('#scene-prev').addEventListener('click', () => selectScene(selected - 1));
  document.querySelector('#scene-next').addEventListener('click', () => selectScene(selected + 1));
  player.addEventListener('waiting', () => { buffering.hidden = false; });
  player.addEventListener('stalled', () => { buffering.hidden = false; });
  player.addEventListener('playing', () => { buffering.hidden = true; });
  player.addEventListener('canplay', () => { buffering.hidden = true; });
  player.addEventListener('error', () => {
    buffering.hidden = true;
    error.hidden = false;
  });
  player.querySelector('source').addEventListener('error', () => {
    buffering.hidden = true;
    error.hidden = false;
  });
  play();
})();
