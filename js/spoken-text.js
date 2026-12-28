const hints = { es:'Toca para escuchar de nuevo', en:'Tap to hear it again', pt:'Toque para ouvir de novo' };

/** The existing line is the control. No extra sound button is rendered. */
export function makeSpokenText(root, selector, locale, replay) {
  const hint=hints[locale.split('-')[0]]??hints.es;
  for(const node of root?.querySelectorAll(selector)??[]){
    if(node.dataset.spokenText)continue;
    node.dataset.spokenText='true';
    node.tabIndex=0;
    node.setAttribute('role','button');
    node.setAttribute('aria-description',hint);
    node.addEventListener('click',()=>{
      if(!node.isConnected || window.getSelection()?.toString())return;
      replay(node);
    });
    node.addEventListener('keydown',event=>{
      if(event.key!=='Enter'&&event.key!==' ')return;
      event.preventDefault();if(!event.repeat)replay(node);
    });
  }
}
