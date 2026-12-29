const NS='http://www.w3.org/2000/svg';
const palette=['#d76543','#2b86c1','#5873af'];
function svg(markup,viewBox='0 0 100 74'){
  const s=document.createElementNS(NS,'svg');
  s.setAttribute('viewBox',viewBox);
  s.setAttribute('aria-hidden','true');
  // All source markup is a local constant; the palette is selected by group index.
  s.innerHTML=markup;return s;
}
const vessels={
 tower:'<ellipse cx="50" cy="66" rx="46" ry="6" fill="#28a9c2"/><path d="M8 65Q51 39 92 65" fill="#6ca264"/><path d="M34 63V28h32v35z" fill="#f2d9a4" stroke="#614e74" stroke-width="2"/><path d="M30 31L50 7l20 24z" fill="#955891"/><rect x="43" y="39" width="14" height="18" rx="6" fill="#5a557c"/>',
 plate:'<rect x="9" y="51" width="82" height="13" rx="2" fill="#a36c57"/><ellipse cx="50" cy="41" rx="42" ry="18" fill="#eaf5ff" stroke="#5988b9" stroke-width="4"/><ellipse cx="50" cy="41" rx="29" ry="10" fill="none" stroke="#a9cde8" stroke-width="2"/>',
 nest:'<path d="M8 44Q49 21 92 44L76 61H24z" fill="#b47b51"/><path d="M11 44l47 12M21 53l53-16M38 61l53-17" fill="none" stroke="#754735" stroke-width="3"/><path d="M18 62h66" stroke="#4d824d" stroke-width="5"/>',
 canoe:'<path d="M2 64q14-5 27 0t24 0 24 0 22-1M4 71q16-5 30 0m16 0q17-5 31 0" fill="none" stroke="#52abc7" stroke-width="2"/><path d="M8 44Q48 58 93 43L76 61H27z" fill="#a7533e"/><path d="M16 45q33 14 69 0" fill="none" stroke="#f7bc69" stroke-width="3"/>',
 rack:'<path d="M10 56h80v8H10zM19 33h5v35h-5zm56 0h5v35h-5z" fill="#8f664c"/>',
 ship:'<path d="M14 56h72l-14 8H28z" fill="#495991"/><path d="M29 57V39h41v18z" fill="#d8e2f4" stroke="#525981" stroke-width="3"/><path d="M38 38l12-15 12 15" fill="#ef8373"/><path d="M7 68q13-4 24 0t24 0 24 0 14-1" fill="none" stroke="#65aef0" stroke-width="2"/>',
 'light-group':'<rect x="9" y="28" width="82" height="35" rx="9" fill="#444e7d" stroke="#b2c5e8" stroke-width="3"/>',
 hive:'<path d="M22 62l-6-19 13-21h42l13 21-6 19z" fill="#e9ad46" stroke="#80613e" stroke-width="2"/><path d="M20 49h60m-55-11h50m-44-10h39" stroke="#b67c40" stroke-width="2"/><path d="M46 61V49h8v12" fill="#7b502d"/>',
 'cell-group':'<path d="M13 45l12-15h50l12 15-12 15H25z" fill="#f1c76d" stroke="#a77733" stroke-width="2"/>',
 shelf:'<path d="M13 22h7v41h-7zm68 0h7v41h-7zM12 54h77v7H12z" fill="#92684d"/><path d="M20 25h61" stroke="#ba9072" stroke-width="3"/>',
 'book-cart':'<path d="M18 43h70l-7 15H24z" fill="#6c94b2"/><circle cx="30" cy="64" r="5" fill="#475470"/><circle cx="75" cy="64" r="5" fill="#475470"/>',
 octopus:'<path d="M8 67 q12-6 27 0t29 0 27 0" fill="none" stroke="#54bdd5" stroke-width="2"/><ellipse cx="50" cy="44" rx="27" ry="21" fill="#9c7bd4"/><circle cx="44" cy="43" r="3" fill="#332b56"/><circle cx="56" cy="43" r="3" fill="#332b56"/><path d="M45 49q5 5 10 0" fill="none" stroke="#332b56" stroke-width="2"/>',
 'arm-group':'<path d="M13 51q36 22 74 0" fill="none" stroke="#58b6c7" stroke-width="3"/>',
 'percussion-panel':'<path d="M25 58l9-24h32l9 24z" fill="#343a71"/><ellipse cx="50" cy="36" rx="24" ry="8" fill="#8e78c2" stroke="#36345e" stroke-width="2"/><path d="M31 59h38" stroke="#4c357b" stroke-width="3"/>',
 'light-row':'<path d="M5 48h90v8H5z" fill="#514988"/>',
 herd:'<path d="M2 63q47-30 96 0v10H2z" fill="#a2c27c"/><path d="M13 60h75m-75 6h75m-74-15v19m33-18v18m39-19v19" stroke="#9a653f" stroke-width="3"/>',
 'horse-group':'<path d="M4 62h92m-87-12v18m80-18v18" stroke="#9c6948" stroke-width="4"/>',
};
const pieces={
 light:'<path d="M20 4a12 12 0 0 0-7 21l2 4h10l2-4A12 12 0 0 0 20 4z" fill="#ffd860"/><path d="M16 33h8" stroke="#6f5577" stroke-width="4" stroke-linecap="round"/>',
 bread:'<path d="M4 23c2-9 12-14 21-13 7 1 13 5 11 12-2 8-19 12-28 8-3-1-5-4-4-7z" fill="#eaae59" stroke="#8b5238" stroke-width="2"/><path d="M12 15l6 7m4-10 6 7" stroke="#ffe5a3" stroke-width="3"/>',
 egg:'<path d="M20 5C12 5 8 17 8 24a12 12 0 0 0 24 0c0-7-4-19-12-19z" fill="#fff2cf" stroke="#b48363" stroke-width="2"/>',
 paddle:'<path d="M11 31l15-18" stroke="#8a553c" stroke-width="4" stroke-linecap="round"/><path d="M25 16q-5-4 6-13 7 0 5 7-6 11-11 6z" fill="#cf8059" stroke="#8a553c" stroke-width="2"/>',
 'window-light':'<rect x="7" y="9" width="26" height="22" rx="7" fill="#ffe085" stroke="#6367a1" stroke-width="4"/><path d="M20 11v17" stroke="#a47c54" stroke-width="2"/>',
 'honey-cell':'<path d="M20 4l13 8v16l-13 8-13-8V12z" fill="#fbb742" stroke="#a56b36" stroke-width="2"/>',
 book:'<path d="M6 9q7-3 14 1 7-4 14-1v21q-7-4-14 0-7-4-14 0z" fill="var(--piece-color)" stroke="#294c71" stroke-width="2"/><path d="M20 10v20" stroke="#fff3dc" stroke-width="2"/>',
 arm:'<path d="M8 30q13 3 11-10-1-10 8-13 9-3 9 7" fill="none" stroke="#9c65bc" stroke-width="8" stroke-linecap="round"/><path d="M12 29l2-1m7-8v-2m3-7 2-1" stroke="#f4bce4" stroke-width="2" stroke-linecap="round"/>',
 'stage-light':'<path d="M20 3l16 17-16 17L4 20z" fill="#ffd15f" stroke="#ae63a5" stroke-width="3"/><circle cx="20" cy="20" r="7" fill="#fff0a2"/>',
 horse:'<path d="M9 32v-6l5-7 3 1v-9l9-6 3 4 4 1 2 9-4 4-5-2v13h-6v-8l-4 7z" fill="var(--piece-color)" stroke="#513e43" stroke-width="2" stroke-linejoin="round"/><circle cx="28" cy="13" r="1.4" fill="#26243b"/>',
 chick:'<circle cx="20" cy="24" r="11" fill="#ffc647"/><circle cx="22" cy="13" r="8" fill="#ffd65a"/><path d="M29 13l8 4-8 3" fill="#ec7850"/><circle cx="24" cy="12" r="1.5" fill="#352947"/>',
};
export function drawTrioVessel(id){
  const node=svg(vessels[id]??'');node.classList.add('trio-vessel');return node;
}
export function drawTrioPiece(id,group=0){
  const node=svg(pieces[id]??'','0 0 40 40');node.classList.add('trio-piece');
  node.style.setProperty('--piece-color',palette[group%palette.length]);return node;
}
