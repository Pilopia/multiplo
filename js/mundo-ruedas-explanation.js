// Localized descriptions of the pieces visible, before the automatic count.
const scenes = [
 ['Hay dos monociclos con una rueda cada uno.|There are two unicycles with one wheel each.|Há dois monociclos com uma roda cada um.',
  'Hay una bicicleta con dos ruedas.|There is one bicycle with two wheels.|Há uma bicicleta com duas rodas.'],
 ['Hay dos bicicletas con dos ruedas cada una.|There are two bicycles with two wheels each.|Há duas bicicletas com duas rodas cada uma.'],
 ['Hay tres discos a cada lado de la barra.|There are three plates on each end of the bar.|Há três anilhas de cada lado da barra.',
  'Hay tres pares con dos discos del mismo color en cada uno.|There are three pairs with two matching plates in each pair.|Há três pares com duas anilhas da mesma cor em cada um.'],
 ['Hay dos bandejas con cuatro panes en cada una.|There are two trays with four rolls each.|Há duas bandejas com quatro pães em cada uma.',
  'Hay cuatro cajas con dos panes en cada una.|There are four boxes with two rolls each.|Há quatro caixas com dois pães em cada uma.'],
 ['Hay dos jardineras con cinco semillas cada una.|There are two planters with five seeds each.|Há duas jardineiras com cinco sementes em cada uma.',
  'Hay cinco macetas con dos semillas en cada una.|There are five pots with two seeds each.|Há cinco vasos com duas sementes em cada uma.'],
 ['Hay dos vagones con seis ruedas cada uno.|There are two train cars with six wheels each.|Há dois vagões com seis rodas cada um.',
  'Hay seis carritos con dos ruedas en cada uno.|There are six carts with two wheels each.|Há seis carrinhos com duas rodas em cada um.'],
 ['Hay dos estuches con siete lápices cada uno.|There are two pencil cases with seven pencils each.|Há dois estojos com sete lápis em cada um.',
  'Hay siete portalápices con dos lápices cada uno.|There are seven pencil cups with two pencils each.|Há sete porta-lápis com dois lápis em cada um.'],
 ['Hay dos paneles con ocho focos en cada uno.|There are two panels with eight lights each.|Há dois painéis com oito lâmpadas em cada um.',
  'Hay ocho espejos con dos luces junto a cada uno.|There are eight mirrors with two lights by each one.|Há oito espelhos com duas luzes ao lado de cada um.'],
 ['La tractomula tiene nueve ruedas a cada lado.|The big rig has nine wheels on each side.|A carreta tem nove rodas de cada lado.',
  'Hay nueve pares con dos ruedas en cada uno.|There are nine pairs with two wheels in each pair.|Há nove pares com duas rodas em cada um.'],
 ['Hay dos filas con diez huesos en cada una.|There are two rows with ten bones each.|Há duas fileiras com dez ossos em cada uma.',
  'Hay diez pares con dos huesos en cada uno.|There are ten pairs with two bones in each pair.|Há dez pares com dois ossos em cada um.'],
];
const language=locale=>({en:1,pt:2}[String(locale).toLowerCase().split('-')[0]]??0);
const numbers=[
 'uno dos tres cuatro cinco seis siete ocho nueve diez'.split(' '),
 'one two three four five six seven eight nine ten'.split(' '),
 'um dois três quatro cinco seis sete oito nove dez'.split(' '),
];
export function wheelsGroupingExplanation(factor,orientation,locale='es-419'){
 const i=language(locale),side=Number(orientation==='inverse');
 const sentence=scenes[factor-1]?.[side]?.split('|')[i];
 if(!sentence)return null;
 return {text:sentence+[' ¡Contemos!', " Let's count!", ' Vamos contar!'][i],audioId:'wr_explain_'+factor+'_'+side};
}
export function wheelsEquality(factor,locale='es-419'){
 const i=language(locale),n=numbers[i][factor-1];if(!n||factor===2)return null;
 return {text:['Dos por '+n+' es lo mismo que '+n+' por dos.','Two times '+n+' is the same as '+n+' times two.','Dois vezes '+n+' é o mesmo que '+n+' vezes dois.'][i],audioId:'wr_equal_'+factor};
}
