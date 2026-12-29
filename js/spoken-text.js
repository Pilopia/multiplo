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
    let contact=null, handledTouchAt=-Infinity;
    node.style.touchAction='manipulation';
    node.style.userSelect='none';
    node.addEventListener('pointerdown',event=>{
      if(event.pointerType==='touch'&&event.isPrimary)
        contact={id:event.pointerId,x:event.clientX,y:event.clientY};
    });
    node.addEventListener('pointercancel',()=>{contact=null;});
    node.addEventListener('pointerup',event=>{
      if(!contact||contact.id!==event.pointerId)return;
      const start=contact;contact=null;
      if(!node.isConnected||Math.hypot(event.clientX-start.x,event.clientY-start.y)>12
        ||!node.contains(document.elementFromPoint(event.clientX,event.clientY)))return;
      handledTouchAt=performance.now();
      replay(node);
    });
    node.addEventListener('click',event=>{
      if(!node.isConnected||(event.detail>0&&performance.now()-handledTouchAt<650))return;
      replay(node);
    });
    node.addEventListener('keydown',event=>{
      if(event.key!=='Enter'&&event.key!==' ')return;
      event.preventDefault();if(!event.repeat)replay(node);
    });
  }
}
