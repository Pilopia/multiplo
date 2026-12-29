// Shared view: each world supplies the words and its own scene.
export function createAdventurePrompt(text,{celebrating=false,id,className=''}={}){
 const header=document.createElement('div');header.className='tabla1-practice-header';
 const star=document.createElement('img');star.src='assets/mascot/'+(celebrating?'celebrando':'normal')+'.svg';
 star.className='tabla1-practice-star';star.alt='';star.draggable=false;
 const prompt=document.createElement('p');prompt.className='adventure-prompt'+(className?' '+className:'');
 if(id)prompt.id=id;
 prompt.tabIndex=-1;prompt.textContent=text;header.append(star,prompt);return header;
}
