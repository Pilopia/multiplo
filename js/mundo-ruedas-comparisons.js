// Una sola fuente para subtítulo y selección editorial por escena.
const COPY = {
  "es-419": {
    "1": "Dos monociclos con una rueda cada uno y una bicicleta con dos ruedas tienen el mismo total: dos ruedas.",
    "3": "Tres discos a cada lado de la barra y tres pares de discos tienen el mismo total: seis discos.",
    "4": "Dos bandejas con cuatro panes cada una y cuatro cajas con dos panes cada una tienen el mismo total: ocho panes.",
    "5": "Dos jardineras con cinco semillas cada una y cinco macetas con dos semillas cada una tienen el mismo total: diez semillas.",
    "6": "Dos vagones con seis ruedas cada uno y seis carritos con dos ruedas cada uno tienen el mismo total: doce ruedas.",
    "7": "Dos estuches con siete lápices cada uno y siete portalápices con dos lápices cada uno tienen el mismo total: catorce lápices.",
    "8": "Dos paneles con ocho focos cada uno y ocho espejos con dos luces junto a cada uno tienen el mismo total: dieciséis luces.",
    "9": "Nueve ruedas a cada lado de la tractomula y nueve pares de ruedas tienen el mismo total: dieciocho ruedas.",
    "10": "Dos filas con diez huesos cada una y diez pares de huesos tienen el mismo total: veinte huesos."
  },
  "en-US": {
    "1": "One wheel on each of two unicycles, or two wheels on one bicycle. Two times one and one times two both make two wheels.",
    "3": "Three plates on each end of the bar, or three matching pairs. Two times three and three times two both make six plates.",
    "4": "Two trays with four rolls each, or four boxes with two rolls each. Two times four and four times two both make eight rolls.",
    "5": "Two planters with five seeds each, or five pots with two seeds each. Two times five and five times two both make ten seeds.",
    "6": "Two train cars with six wheels each, or six carts with two wheels each. Two times six and six times two both make twelve wheels.",
    "7": "Two cases with seven pencils each, or seven cups with two pencils each. Two times seven and seven times two both make fourteen pencils.",
    "8": "Two panels with eight lights each, or eight mirrors with two lights each. Two times eight and eight times two both make sixteen lights.",
    "9": "Nine wheels on each side of the big rig, or nine pairs of wheels. Two times nine and nine times two both make eighteen wheels.",
    "10": "Two rows of ten bones, or ten pairs of bones. Two times ten and ten times two both make twenty bones."
  },
  "pt-BR": {
    "1": "Dois monociclos com uma roda cada um ou uma bicicleta com duas rodas. São duas rodas dos dois jeitos!",
    "3": "Três anilhas de cada lado da barra ou três pares de anilhas. São seis anilhas dos dois jeitos!",
    "4": "Duas bandejas com quatro pães cada uma ou quatro caixas com dois pães cada uma. São oito pães dos dois jeitos!",
    "5": "Duas jardineiras com cinco sementes cada uma ou cinco vasos com duas sementes cada um. São dez sementes dos dois jeitos!",
    "6": "Dois vagões com seis rodas cada um ou seis carrinhos com duas rodas cada um. São doze rodas dos dois jeitos!",
    "7": "Dois estojos com sete lápis cada um ou sete porta-lápis com dois lápis cada um. São quatorze lápis dos dois jeitos!",
    "8": "Dois painéis com oito lâmpadas cada um ou oito espelhos com duas luzes ao lado de cada um. São dezesseis luzes dos dois jeitos!",
    "9": "Nove rodas de cada lado da carreta ou nove pares de rodas. São dezoito rodas dos dois jeitos!",
    "10": "Duas fileiras com dez ossos cada uma ou dez pares de ossos. São vinte ossos dos dois jeitos!"
  }
};
export function wheelsComparisonText(factor, locale = 'es-419') {
  return (COPY[locale] ?? COPY['es-419'])[factor] ?? '';
}
