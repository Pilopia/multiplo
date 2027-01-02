// Shared view: each world supplies the words and its own scene.
export function createAdventurePrompt(text,{celebrating=false,thinking=false,id,className='',promptElement}={}){
 const header=document.createElement('div');header.className='tabla1-practice-header';
 const star=document.createElement('img');star.src='assets/mascot/'+(celebrating?'celebrando':thinking?'pensando':'normal')+'.svg';
 star.className='tabla1-practice-star';star.alt='';star.draggable=false;
 const prompt=promptElement??sharedInstruction(text,{className:'adventure-prompt'+(className?' '+className:''),elementId:id});
 if(!promptElement)prompt.className='adventure-prompt'+(className?' '+className:'');
 if(id && promptElement)prompt.id=id;
 if(!promptElement){prompt.tabIndex=-1;if(!prompt.textContent)prompt.textContent=text;}header.append(star,prompt);return header;
}
import { sharedInstruction } from './angular-shared-controls.js';

