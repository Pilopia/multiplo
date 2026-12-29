// Shared view: each world supplies the words and its own scene.
export function createAdventurePrompt(text,{celebrating=false,thinking=false,id,className='',promptElement}={}){
 const header=document.createElement('div');header.className='tabla1-practice-header';
 const star=document.createElement('img');star.src='assets/mascot/'+(celebrating?'celebrando':thinking?'pensando':'normal')+'.svg';
 star.className='tabla1-practice-star';star.alt='';star.draggable=false;
 const prompt=promptElement??document.createElement('p');
 if(!promptElement)prompt.className='adventure-prompt'+(className?' '+className:'');
 if(id)prompt.id=id;
 if(!promptElement){prompt.tabIndex=-1;prompt.textContent=text;}header.append(star,prompt);return header;
}
