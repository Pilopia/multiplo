const labels = {
  es: {rewards:'Tablero de medallas', completed:'Completado'},
  en: {rewards:'Medal board', completed:'Completed'},
  pt: {rewards:'Quadro de medalhas', completed:'Concluído'},
};
export function createWorldMap({root, worlds, getLocale, reducedMotion = () =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false}) {
  const play = root.querySelector('[data-world-play]');
  const board = root.querySelector('[data-world-rewards]');
  const boardTitle = board.querySelector('h2');
  const shelf = board.querySelector('[data-world-shelf]');
  const celebrationTime = 850;
  let timer = null;
  let celebrated = null;
  function hide() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    celebrated = null;
  }
  function render({finished = null} = {}) {
    hide();
    const copy = labels[String(getLocale()).split('-')[0]] ?? labels.es;
    boardTitle.textContent = copy.rewards;
    const tiles = worlds.filter(world => world.available()).map(world => ({
      id:world.id, tile:root.querySelector(world.selector), complete:world.completed(),
    })).filter(world => world.tile);
    const rearrange = ({animate = false} = {}) => {
      const focused = root.ownerDocument.activeElement;
      const previous = animate ? celebrated?.getBoundingClientRect() : null;
      let rewards = 0;
      let active = 0;
      for (const {tile, complete} of tiles) {
        const medal = tile.querySelector('[data-world-medal]');
        medal.hidden = !complete;
        const medalLabel = medal.querySelector('[data-world-completed]');
        if (medalLabel) medalLabel.textContent = copy.completed;
        const featured = tile === celebrated && !animate;
        const archived = complete && !featured;
        const destination = archived ? shelf : play;
        tile.classList.toggle('world-tile-archived', archived);
        tile.classList.toggle('world-tile-featured', featured);
        tile.classList.toggle('world-tile-next', !complete && active === 0 && tiles.some(world => world.complete));
        if (archived) rewards++;
        else if (!complete) active++;
        if (tile.parentElement !== destination) destination.append(tile);
      }
      for (const {tile} of tiles) tile.hidden = false;
      board.hidden = rewards === 0;
      if (focused && root.contains(focused) && root.ownerDocument.activeElement !== focused) focused.focus({preventScroll:true});
      if (previous && celebrated?.animate) {
        const next = celebrated.getBoundingClientRect();
        if (next.width > 0 && next.height > 0) celebrated.animate([
          {transformOrigin:'top left',transform:'translate(' + (previous.left-next.left) + 'px,' + (previous.top-next.top) + 'px) scale(' + (previous.width/next.width) + ',' + (previous.height/next.height) + ')',filter:'saturate(1)'},
          {transformOrigin:'top left',transform:'none'},
        ], {duration:460,easing:'cubic-bezier(.2,.8,.2,1)'});
      }
    };
    const winner = tiles.find(world => world.id === finished && world.complete);
    if (winner && !reducedMotion()) {
      celebrated = winner.tile;
      rearrange();
      timer = setTimeout(() => { timer = null; rearrange({animate:true}); celebrated = null; }, celebrationTime);
    } else rearrange();
  }
  return {render,hide};
}
