// Jeder Kontinent ist ein eigener Farbsatz. Neue Themen bekommen einfach einen weiteren Eintrag.
// grund: Fläche  meer: Kugel  rest: andere Länder  aktiv: Länder im Spiel  gut: gewusst  tinte: Schrift auf grund
// tafel/schrift: das Bedienfeld unten
const FARBEN = {
  welt:        {grund:'#C9B8F7', meer:'#4A36A8', rest:'#7C69D3', aktiv:'#F4EEFF', gut:'#FF6A3D', tinte:'#21134F', tafel:'#21134F', schrift:'#EDE6FF'},
  europa:      {grund:'#2F50E6', meer:'#1B2F9C', rest:'#5570EE', aktiv:'#EEF2FF', gut:'#FFC928', tinte:'#FFFFFF', tafel:'#0C1656', schrift:'#E6EBFF'},
  afrika:      {grund:'#FFB000', meer:'#E57A00', rest:'#F7A234', aktiv:'#FFF0CC', gut:'#C2184B', tinte:'#3B0F2E', tafel:'#3B0F2E', schrift:'#FFE9BD'},
  asien:       {grund:'#DB3A26', meer:'#A3231A', rest:'#D9604D', aktiv:'#FFE8DE', gut:'#FFBE2E', tinte:'#FFFFFF', tafel:'#3D0810', schrift:'#FFE3DA'},
  nordamerika: {grund:'#0C6B54', meer:'#074637', rest:'#35836E', aktiv:'#EDF8DC', gut:'#FF8DB2', tinte:'#F4FCE9', tafel:'#04271F', schrift:'#E2F5DC'},
  suedamerika: {grund:'#FF8FB6', meer:'#DE4C86', rest:'#F07FAA', aktiv:'#FFF0F4', gut:'#0F6A50', tinte:'#430A2E', tafel:'#430A2E', schrift:'#FFDDE8'},
  ozeanien:    {grund:'#1DB8B0', meer:'#087F86', rest:'#4DB5B1', aktiv:'#F0FFF9', gut:'#FF5A3C', tinte:'#05303A', tafel:'#05303A', schrift:'#D9FBF4'},
  deutschland: {grund:'#A6DDB9', meer:'#5FAE8C', rest:'#86C7A2', aktiv:'#F6FFF3', gut:'#D8291F', tinte:'#0D3328', tafel:'#0D3328', schrift:'#DDF6E1'},
  usa:         {grund:'#8CCBF5', meer:'#4C97CF', rest:'#74B4E2', aktiv:'#F5FBFF', gut:'#D9342C', tinte:'#0E2450', tafel:'#0E2450', schrift:'#DCEEFF'},
  china:       {grund:'#8A1538', meer:'#5B0A22', rest:'#8E3550', aktiv:'#FFEBD6', gut:'#FFB82E', tinte:'#FFE9D2', tafel:'#33040F', schrift:'#FFE3CC'},
  oesterreich: {grund:'#F8DC6B', meer:'#C9A535', rest:'#E2C152', aktiv:'#FFFCEE', gut:'#C8152D', tinte:'#3A2705', tafel:'#3A2705', schrift:'#FFF3C4'},
  schweiz:     {grund:'#6A3B28', meer:'#432215', rest:'#805240', aktiv:'#FFF2E4', gut:'#FF4A3D', tinte:'#FFEBD6', tafel:'#2B130A', schrift:'#FFE6D0'},
  mexiko:      {grund:'#D0006C', meer:'#93004B', rest:'#BC2B77', aktiv:'#FFF0F6', gut:'#FFC629', tinte:'#FFFFFF', tafel:'#3D0022', schrift:'#FFDDEC'},
  kanada:      {grund:'#176380', meer:'#0D4256', rest:'#3C7D95', aktiv:'#F0FAFC', gut:'#FF5C46', tinte:'#F0FAFC', tafel:'#06242F', schrift:'#D9F1F7'},
  australien:  {grund:'#BCCB98', meer:'#819963', rest:'#A2B47F', aktiv:'#FCFEF2', gut:'#C2481B', tinte:'#27310F', tafel:'#27310F', schrift:'#EDF5D6'},
  indien:      {grund:'#FF8A1F', meer:'#CC5A08', rest:'#E9771A', aktiv:'#FFF4E2', gut:'#0B6E52', tinte:'#3A1405', tafel:'#3A1405', schrift:'#FFE9D2'},
  suedkorea:   {grund:'#FFC7B3', meer:'#D77A66', rest:'#EBA18D', aktiv:'#FFF7F2', gut:'#1C49B5', tinte:'#3E1020', tafel:'#3E1020', schrift:'#FFE3D8'},
  japan:       {grund:'#FFFFFF', meer:'#2C3C97', rest:'#5C69B8', aktiv:'#F3F2FF', gut:'#E5213C', tinte:'#17205E', tafel:'#17205E', schrift:'#E9EBFF'},
};
const KONTINENTE = {
  welt:        {name:'Welt', ganz:'Die ganze Welt', im:'der Welt', sicht:[15,18], zeilen:['Welt']},
  europa:      {name:'Europa', ganz:'Ganz Europa', im:'Europas', sicht:[15,50], anker:[[15,50],[38,57],[-5,52]]},
  afrika:      {name:'Afrika', ganz:'Ganz Afrika', im:'Afrikas', sicht:[18,3], anker:[[20,5],[0,18],[25,-20],[38,5],[-12,20],[20,25]]},
  asien:       {name:'Asien', ganz:'Ganz Asien', im:'Asiens', sicht:[92,32], anker:[[90,45],[105,18],[100,65],[140,50],[50,28],[78,20],[115,0],[65,60]]},
  nordamerika: {name:'Nordamerika', ganz:'Ganz Nordamerika', im:'Nordamerikas', sicht:[-96,42], anker:[[-100,45],[-90,15],[-105,65],[-70,20],[-150,62],[-60,60],[-42,70]]},
  suedamerika: {name:'Südamerika', ganz:'Ganz Südamerika', im:'Südamerikas', sicht:[-60,-20], anker:[[-60,-10],[-65,-40],[-72,3]]},
  ozeanien:    {name:'Ozeanien', ganz:'Ganz Ozeanien', im:'Ozeaniens', sicht:[150,-20], anker:[[135,-26],[170,-15],[174,-41],[-172,-12],[155,0],[-140,-15]]},
  // Länder zum Hineinzoomen. schrift: Schrift für die Originalzeichen, weg: beim Start nicht im Bild
  deutschland: {name:'Deutschland', ganz:'Ganz Deutschland', im:'Deutschlands', sicht:[10.4,51.1], eltern:'europa', land:'DEU', nadel:[10.5,54], zahl:'16 Bundesländer', themen:['deutschland-laender','deutschland-staedte']},
  oesterreich: {name:'Österreich', ganz:'Ganz Österreich', im:'Österreichs', sicht:[13.5,47.6], eltern:'europa', land:'AUT', nadel:[17.5,47], zahl:'9 Bundesländer', themen:['oesterreich-laender','oesterreich-staedte']},
  schweiz:     {name:'Schweiz', ganz:'Ganze Schweiz', im:'der Schweiz', sicht:[8.2,46.8], eltern:'europa', land:'CHE', nadel:[4.5,45.5], zahl:'26 Kantone', themen:['schweiz-kantone','schweiz-staedte']},
  mexiko:      {name:'Mexiko', ganz:'Ganz Mexiko', im:'Mexikos', sicht:[-102,24], eltern:'nordamerika', land:'MEX', zahl:'32 Staaten', themen:['mexiko-staaten','mexiko-staedte']},
  kanada:      {name:'Kanada', ganz:'Ganz Kanada', im:'Kanadas', sicht:[-96,60], eltern:'nordamerika', land:'CAN', zahl:'13 Provinzen', themen:['kanada-provinzen','kanada-staedte']},
  australien:  {name:'Australien', ganz:'Ganz Australien', im:'Australiens', sicht:[134,-26], eltern:'ozeanien', land:'AUS', zahl:'8 Staaten', themen:['australien-staaten','australien-staedte']},
  usa:         {name:'USA', ganz:'Alle Staaten', im:'der USA', sicht:[-97,39], eltern:'nordamerika', land:'USA', zahl:'50 Staaten', weg:['USA-US-AK','USA-US-HI'], themen:['usa-staaten','usa-staedte']},
  china:       {name:'China', ganz:'Ganz China', im:'Chinas', sicht:[104,36], eltern:'asien', land:'CHN', verdeckt:['HKG','MAC'], zahl:'33 Provinzen und Gebiete', schrift:'Rundum CN', themen:['china-provinzen','china-zeichen','china-staedte']},
  japan:       {name:'Japan', ganz:'Ganz Japan', im:'Japans', sicht:[138,37], eltern:'asien', land:'JPN', nadel:[142,40], zahl:'47 Präfekturen', schrift:'Rundum JP', weg:['JPN-JP-47'], themen:['japan-regionen','japan-praefekturen','japan-zeichen','japan-staedte']},
  indien:      {name:'Indien', ganz:'Ganz Indien', im:'Indiens', sicht:[80,22], eltern:'asien', land:'IND', zahl:'36 Staaten und Gebiete', themen:['indien-staaten','indien-staedte']},
  suedkorea:   {name:'Südkorea', ganz:'Ganz Südkorea', im:'Südkoreas', sicht:[128,36], eltern:'asien', land:'KOR', nadel:[126,35.5], zahl:'16 Provinzen und Städte', schrift:'Rundum KR', themen:['suedkorea-provinzen','suedkorea-zeichen','suedkorea-staedte']},
};
