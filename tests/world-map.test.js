import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldMap} from '../js/world-map.js';

function fixture(reducedMotion = false) {
  const selectors = {};
  function node(name) {
    const entries = new Set();
    return {name, classList:{toggle(type, value) { if (value) entries.add(type); else entries.delete(type); }, has:type=>entries.has(type)},
      querySelector:selector=>selectors[selector],
      ownerDocument:{}, contains:()=>true,
      append(child){child.parentElement=this;},
      getBoundingClientRect:()=>({left:0,top:0,width:10,height:10}),
      animate(){this.transitions=(this.transitions??0)+1;}};
  }
  const root=node('root'), play=node('play'), board=node('board'), shelf=node('shelf'), title=node('title');
  Object.assign(selectors,{'[data-world-play]':play,'[data-world-rewards]':board,'[data-world-shelf]':shelf,h2:title});
  const state = {apple:false,wheels:false};
  const tiles = {};
  const worlds = Object.keys(state).map(id=>{
    const tile=node(id), medal=node('medal'), label=node('label');
    tile.querySelector=()=>medal;medal.querySelector=()=>label;
    play.append(tile);
    tiles[id]=tile;selectors['#'+id]=tile;
    return {id, selector:'#'+id, available:()=>true, completed:()=>state[id]};
  });
  return {state,tiles,title,play,board,shelf,map:createWorldMap({root,worlds,getLocale:()=> 'pt-BR',reducedMotion:()=>reducedMotion})};
}
test('both playable tiles start open; a completed tile keeps identity and medal while moved', async () => {
  const {map,state,tiles,play,shelf,board,title} = fixture();
  map.render();
  assert.equal(tiles.apple.parentElement,play);
  assert.equal(tiles.wheels.parentElement,play);
  assert.equal(board.hidden,true);
  state.apple=true;
  map.render({finished:'apple'});
  assert.ok(tiles.apple.classList.has('world-tile-featured'));
  assert.equal(tiles.apple.parentElement,play);
  assert.ok(tiles.wheels.classList.has('world-tile-next'));
  await new Promise(resolve=>setTimeout(resolve,900));
  assert.equal(tiles.apple.parentElement,shelf);
  assert.equal(tiles.apple.querySelector().hidden,false);
  assert.equal(tiles.apple.transitions,1);
  assert.equal(tiles.wheels.parentElement,play);
  assert.equal(title.textContent,'Quadro de medalhas');
});
test('reduced motion files both completed worlds directly, without hiding their medals', () => {
  const {map,state,tiles,shelf} = fixture(true);
  state.apple=true;state.wheels=true;
  map.render({finished:'wheels'});
  for(const tile of Object.values(tiles)){
    assert.equal(tile.parentElement,shelf);
    assert.equal(tile.querySelector().hidden,false);
    assert.equal(tile.transitions,undefined);
  }
});
