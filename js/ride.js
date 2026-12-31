/* canada-quiz.com: the quiz as a train ride.

   The questions are stops on a line from Vancouver to Halifax. After each answer
   the train rolls on through a landscape drawn below in code, and a right answer
   loads a gold maple leaf. Any number on the line can be pressed. After an
   answer, the right side of the screen goes on and the left goes back.

   Used in two ways:
     coast-to-coast.html   <div id="coast"> plays its own ten questions
     every other quiz      CQRide.open({...}) covers the page while the quiz runs;
                           the adapter at the bottom does that for the topic
                           quizzes, and the grade lessons call it themselves

   It lives in a shadow root, so the page's styles and the dark theme do not
   reach it and its own do not leak out.

   Read aloud starts inside the tap itself: iPads refuse a voice that starts by
   itself later, and stay silent when asked for a voice they do not have. */
(function(){
"use strict";
if(!Element.prototype.attachShadow)return;
const FR=/(^|\/)fr\//.test(location.pathname);
const W=FR?{title:"D'un océan à l'autre",intro:"Dix questions. Dix arrêts. De Vancouver à Halifax en train. Chaque bonne réponse charge une feuille d'érable dorée.",start:"En voiture !",keep:"Continuer le voyage",over:"Recommencer",read:"Écouter",rstop:"Arrêter",son:"Son",soff:"Muet",close:"Fermer",no:"Pas tout à fait.",ok:"Bonne réponse !",ans:"La réponse :",next:"Prochain arrêt",fin:"Finir le voyage",end:"Terminus",again:"Refaire le voyage",quest:"Question",of:" sur ",res:"Voir mon résultat",sure:"Quitter ce quiz ?",stay:"Continuer",go:"Quitter",right:(n,t)=>`${n} sur ${t}.`,got:(n,t)=>`${n} bonne${n>1?"s":""} réponse${n>1?"s":""} sur ${t}. Vous avez traversé le Canada !`,nx:"Suivant",skip:"Passer",fq:"Finir",stop:"Arrêt",stops:"Vos dix arrêts",wr:", mauvaise réponse",rt:", bonne réponse",score:n=>`Vous avez traversé le Canada avec ${n} ${n>1?"feuilles dorées":"feuille dorée"} !`,miss:n=>n>1?`Reprendre les ${n} manquées`:"Reprendre la question manquée",e1:"Un voyage parfait. Toutes les feuilles sont à bord.",e2:"Un beau voyage d'un océan à l'autre.",e3:"Vous avez vu tout le pays. Retournez chercher les feuilles manquées."}
:{title:"Coast to Coast",intro:"Ten questions. Ten stops. Vancouver to Halifax by train. Every right answer loads a gold maple leaf.",start:"All aboard!",keep:"Keep going",over:"Start again",read:"Read aloud",rstop:"Stop reading",son:"Sound on",soff:"Sound off",close:"Close",no:"Not quite.",ok:"Correct!",ans:"The answer:",next:"Next stop",fin:"Finish the trip",end:"End of the line",again:"Ride again",quest:"Question",of:" of ",res:"See my result",sure:"Leave this quiz?",stay:"Keep going",go:"Leave",right:(n,t)=>`${n} of ${t} right.`,got:(n,t)=>`${n} of ${t} right. You crossed Canada!`,nx:"Next",skip:"Skip",fq:"Finish",stop:"Stop",stops:"Your ten stops",wr:", wrong",rt:", right",score:n=>`You crossed Canada with ${n} gold ${n===1?"leaf":"leaves"}!`,miss:n=>`Go back for ${n} missed`,e1:"A perfect trip. Every leaf is on board.",e2:"A great ride from sea to sea.",e3:"You saw the whole country. Go back for the leaves you missed."};
/* the ten stops, with the questions of the Coast to Coast page */
const S=(FR?[
["Vancouver","Colombie-Britannique","Le chemin de fer Canadien Pacifique a été terminé en 1885. Qu'a-t-il relié ?",["L'est et l'ouest du Canada","Deux villes en Ontario","Le Canada et l'Europe","Le Canada et le Mexique"],"Le chemin de fer a relié le Canada d'est en ouest et a aidé à bâtir le pays."],
["Banff","Alberta","Protégé en 1885, Banff a été le premier endroit de quel genre au Canada ?",["Parc national","Grande ville de l'Ouest","Mine de cuivre","Station de ski"],"Le parc national Banff se trouve dans les Rocheuses. Il est célèbre pour ses lacs d'un bleu éclatant."],
["Saskatoon","Saskatchewan","Tommy Douglas est souvent appelé le père de quoi au Canada ?",["L'assurance maladie publique","La poste","Les bibliothèques publiques","Le chemin de fer"],"Tommy Douglas a dirigé la Saskatchewan et a aidé à apporter l'assurance maladie publique à tout le Canada."],
["Winnipeg","Manitoba","Quelle écrivaine et conférencière a aidé les femmes à obtenir le droit de vote au Manitoba en 1916 ?",["Nellie McClung","Emily Carr","Laura Secord","Lucy Maud Montgomery"],"Nellie McClung montait des pièces de théâtre drôles pour montrer à quel point les vieilles règles de vote étaient injustes."],
["Lac Supérieur","Ontario","Quel est le plus grand lac situé entièrement au Canada ?",["Grand lac de l'Ours","Grand lac des Esclaves","Lac Winnipeg","Lac Athabasca"],"Le Grand lac de l'Ours se trouve dans les Territoires du Nord-Ouest et reste gelé une grande partie de l'année."],
["Toronto","Ontario","Les rébellions de 1837 ont eu lieu parce que les gens des colonies voulaient quoi ?",["Plus de pouvoir sur leur gouvernement","Des outils agricoles moins chers","Une nouvelle voie ferrée","Des livres gratuits pour les écoles"],"Ces protestations ont poussé la Grande-Bretagne à donner aux colonies plus de contrôle sur leurs propres lois."],
["Ottawa","Ontario","Quelle reine a choisi Ottawa comme capitale en 1857 ?",["La reine Victoria","La reine Anne","La reine Marie","La reine Élisabeth Ire"],"Ottawa était à l'abri à l'intérieur des terres, entre les régions anglophones et francophones. C'était un bon compromis."],
["Québec","Québec","Au printemps, à la cabane à sucre, on verse le sirop d'érable chaud sur quoi ?",["De la neige","Du sable chaud","Du pain frais","Des glaçons"],"Le sirop chaud refroidit sur la neige propre, et on l'enroule sur un bâton pour faire de la tire d'érable."],
["Baie de Fundy","Nouveau-Brunswick","Dans la baie de Fundy, qu'est-ce qui est le plus haut du monde ?",["Les marées","Les vagues","Les icebergs","Les falaises"],"Les marées de la baie de Fundy peuvent monter plus haut qu'un édifice de trois étages."],
["Halifax","Nouvelle-Écosse","Quel célèbre voilier de la Nouvelle-Écosse figure sur la pièce canadienne de dix cents ?",["Le Bluenose","Le Beaver","Le Matthew","Le Discovery"],"Le Bluenose était une goélette de pêche qui a aussi gagné beaucoup de courses dans les années 1920 et 1930."]
]:[
["Vancouver","British Columbia","The Canadian Pacific Railway was finished in 1885. What did it connect?",["Canada east to west","Two cities in Ontario","Canada to Europe","Canada to Mexico"],"The railway connected Canada from east to west, helping build the nation."],
["Banff","Alberta","Banff, set aside in 1885, was Canada's first what?",["National park","Big western city","Copper mine","Ski resort"],"Banff National Park sits in the Rocky Mountains and is famous for its bright blue lakes."],
["Saskatoon","Saskatchewan","Tommy Douglas is often called the father of what in Canada?",["Public health care","The postal system","Public libraries","The railway"],"Tommy Douglas led Saskatchewan and helped bring public health care to all of Canada."],
["Winnipeg","Manitoba","Which writer and speaker helped women win the right to vote in Manitoba in 1916?",["Nellie McClung","Emily Carr","Laura Secord","Lucy Maud Montgomery"],"Nellie McClung used funny public plays to show how unfair the old voting rules were."],
["Lake Superior","Ontario","Which is the largest lake found completely inside Canada?",["Great Bear Lake","Great Slave Lake","Lake Winnipeg","Lake Athabasca"],"Great Bear Lake lies in the Northwest Territories and stays frozen much of the year."],
["Toronto","Ontario","The rebellions of 1837 happened because people in the colonies wanted what?",["More say in their government","Cheaper farm tools","A new railway line","Free books for schools"],"The protests pushed Britain to give the colonies more control over their own laws."],
["Ottawa","Ontario","Which queen chose Ottawa as the capital in 1857?",["Queen Victoria","Queen Anne","Queen Mary","Queen Elizabeth I"],"Ottawa sat safely inland, between English-speaking and French-speaking areas, so it was a fair compromise."],
["Québec City","Quebec","In spring, families visit sugar shacks in Quebec to eat hot maple syrup poured on what?",["Snow","Warm sand","Fresh bread","Ice cubes"],"The hot syrup cools on clean snow, and you roll it onto a stick to make maple taffy."],
["Bay of Fundy","New Brunswick","The Bay of Fundy is famous for having the world's highest what?",["Tides","Waves","Icebergs","Cliffs"],"The tides in the Bay of Fundy can rise higher than a three-storey building."],
["Halifax","Nova Scotia","Which famous Nova Scotia sailing ship appears on the Canadian ten-cent coin?",["The Bluenose","The Beaver","The Matthew","The Discovery"],"The Bluenose was a fishing schooner that also won many races in the 1920s and 1930s."]
]).map(a=>({p:a[0],r:a[1],q:a[2],a:a[3],e:a[4]}));
/* o: null on the Coast to Coast page, else
   {title, questions:[{q, a:[answers, the right one first], order:[...], e, big, font}],
    clock:function -> text, done:function(first, given), leave:function,
    car:true for the road trip of the driving tests, start:[answers already given],
    at:question to open on, hit:function(k, right) after every answer}
   A question may carry sign (svg of a road sign) and sub (its section). */
function Ride(host,o){
const root=host.attachShadow({mode:"open"}),$=i=>root.getElementById(i);
root.innerHTML=`<style>
*{box-sizing:border-box;min-width:0}
:host{display:block}#app{position:relative;height:100%;background:#fbf6ee;color:#1f2a3a;font-weight:600;font-size:18px;line-height:1.45;font-family:inherit;display:flex;flex-direction:column;overflow:hidden;-webkit-tap-highlight-color:transparent;text-align:left}
button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
button:focus-visible{outline:4px solid #f4b400;outline-offset:2px}
h1,h2,.sign,#line b{font-family:inherit}
#scene{position:relative;flex:0 0 43%;overflow:hidden;background:#9fd6f2}
#app.first #scene{flex-basis:58%}#app.first main{padding:14px 20px}#app.first #line{padding-left:12px;padding-right:12px}#scene{transition:flex-basis .7s ease}
#sky,.layer{position:absolute;left:0;top:0;height:100%;will-change:transform}
#sky{width:700%;background:linear-gradient(90deg,#ffd9a8 0%,#a9dcf5 12%,#8fd0f2 45%,#a5d3ee 58%,#ffc37d 70%,#f0857a 78%,#4a3f86 88%,#141b4d 95%,#0f1540 100%)}
#haze{position:absolute;inset:0;background:linear-gradient(#fff0 25%,#fff8 82%)}
#night{position:absolute;inset:0;background:#0f1540;opacity:0;pointer-events:none}
.layer svg{position:absolute;top:0;height:100%;overflow:visible}
#train{position:absolute;bottom:0;height:100%;overflow:visible;pointer-events:none}
#tools{position:absolute;right:max(12px,env(safe-area-inset-right));top:12px;display:flex;gap:8px;z-index:4}
#tools button{min-width:46px;height:46px;border:0;border-radius:23px;padding:0 16px;background:#fffffff0;font-weight:800;font-size:15px;box-shadow:0 2px 0 #0002}
#place small{font-size:1em}#place{position:absolute;left:max(14px,env(safe-area-inset-left));top:12px;z-index:4;background:#0f3b3a;color:#fff;border-radius:12px;padding:5px 16px 4px;font-weight:800;font-size:19px;line-height:1.5;box-shadow:0 3px 0 #0003}
#line{position:relative;flex:none;height:54px;background:#0f3b3a;display:flex;align-items:center;justify-content:space-around;padding:0 max(10px,calc(50% - 520px))}
#line:before{content:"";position:absolute;left:0;right:0;top:50%;height:8px;margin-top:-4px;background:repeating-linear-gradient(90deg,#7fa39f 0 4px,#0000 4px 16px)}
#line button{position:relative;width:38px;height:38px;border-radius:50%;border:3px solid #7fa39f;background:#0f3b3a;color:#dcebe8;font-weight:800;font-size:16px;line-height:1;padding:0}
#line button.ok{background:#f4b400;border-color:#f4b400;color:#3b2a00}
#line button.no{background:#fff;border-color:#fff;color:#b3202c}
#line button.now{transform:scale(1.22);box-shadow:0 0 0 4px #fff}
main{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:clamp(12px,2.4vh,28px) max(16px,calc(50% - 520px)) 20px}
h2{margin:0 0 clamp(10px,2vh,20px);font-size:clamp(22px,3vw,34px);line-height:1.18;font-weight:700;text-wrap:balance}
#opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px}
#clock{align-self:center;background:#0f3b3a;color:#fff;border-radius:12px;padding:6px 14px;font-weight:800;font-size:18px;font-variant-numeric:tabular-nums}
[hidden]{display:none!important}
.big{display:block;font-size:clamp(64px,11vh,120px);line-height:1.1;font-weight:400}
u{text-decoration:none;font-weight:800}
.long #line{justify-content:flex-start;gap:12px;overflow-x:auto;overflow-y:hidden;padding:0 28px!important;scrollbar-width:none}
.long #line button{flex:none}.long #line button:first-child{margin-left:auto}.long #line button:last-child{margin-right:auto}
.long #line:before{display:none}
#sgn{position:absolute;z-index:3;right:7%;bottom:18.5%;height:58%;aspect-ratio:1/1.42;display:flex;flex-direction:column;align-items:center;animation:rise .5s ease-out both}
#sgn>div{flex:none;width:100%;aspect-ratio:1;background:#fff;border-radius:16px;padding:7%;box-shadow:0 4px 0 #0003;position:relative;z-index:1}
#sgn svg{display:block;width:100%;height:100%}
#sgn:after{content:"";flex:1;width:6%;min-width:7px;background:linear-gradient(90deg,#c9d2dc 50%,#9aa5b1 50%)}
@keyframes rise{from{transform:translateX(60px) scale(.6);opacity:0}}
/* on the road trip the answers are licence plates */
.poster #line,.poster #tools{display:none}.poster #scene{flex:1 1 auto!important;min-height:0}.poster main{flex:none;padding:16px 20px 18px!important}.poster .mid{height:auto;gap:12px}.poster .mid p{font-size:19px}.poster h1{font-size:clamp(28px,5vw,54px)}
.car .t{filter:drop-shadow(0 3px 0 #c5ccd4)}
.car .t:before{display:none}
.car .t i,.car .t span{background:#fff}
.car .t i{color:#fff;background:linear-gradient(#0f3b3a,#0f3b3a) center/40px 40px no-repeat,#fff;border-radius:14px 0 0 14px;font-size:22px}
.car .t span{border-radius:0 14px 14px 0;position:relative;padding-right:34px}
.car .t span:before,.car .t span:after{content:"";position:absolute;right:11px;width:8px;height:8px;border-radius:50%;background:#c5ccd4}
.car .t span:before{top:10px}.car .t span:after{bottom:10px}
.car .t.ok{filter:drop-shadow(0 3px 0 #1f9080)}.car .t.no{filter:drop-shadow(0 3px 0 #e0525e)}
.car .t.ok i{color:#fff;background:linear-gradient(#17806f,#17806f) center/40px 40px no-repeat,#fff}.car .t.no i{color:#fff;background:linear-gradient(#c8202e,#c8202e) center/40px 40px no-repeat,#fff}
.car .t.ok span:before,.car .t.ok span:after,.car .t.no span:before,.car .t.no span:after{display:none}
.car #line:before{background:repeating-linear-gradient(90deg,#f4c430 0 22px,#0000 22px 40px);height:4px;margin-top:-2px}
.car #line,.car #place{background:#333a47}.car #line button:not(.ok):not(.no){background:#333a47;border-color:#8d97a6}
/* every answer is a train ticket */
.t{position:relative;display:flex;align-items:center;text-align:left;border:0;padding:0;min-height:clamp(60px,10.6vh,96px);font-weight:700;font-size:clamp(17px,1.9vw,23px);line-height:1.25;filter:drop-shadow(0 3px 0 #d9c9ab);background:none;transition:transform .12s}
.t i{font-style:normal;font-weight:800;font-size:25px;line-height:1;align-self:stretch;flex:0 0 62px;display:grid;place-items:center;background:radial-gradient(circle at 100% 0,#0000 9px,#fff 9.5px) top/100% 51% no-repeat,radial-gradient(circle at 100% 100%,#0000 9px,#fff 9.5px) bottom/100% 51% no-repeat;border-radius:12px 0 0 12px;color:#0f3b3a}
.t span{align-self:stretch;flex:1;display:flex;align-items:center;padding:10px 16px;background:radial-gradient(circle at 0 0,#0000 9px,#fff 9.5px) top/100% 51% no-repeat,radial-gradient(circle at 0 100%,#0000 9px,#fff 9.5px) bottom/100% 51% no-repeat;border-radius:0 12px 12px 0;box-shadow:inset 2px 0 0 -0px #0000}
.t:before{content:"";position:absolute;left:61px;top:14px;bottom:14px;border-left:3px dotted #cdbf9f;z-index:1}
@media(hover:hover){.t:not([disabled]):hover{transform:translateY(-3px)}}
.t:not([disabled]):active{transform:scale(.98)}
.t[disabled]{cursor:default;color:#5b6472}
.t.ok{color:#0c5a4d;filter:drop-shadow(0 3px 0 #1f9080);animation:pop .4s}
.t.no{color:#a3151f;filter:drop-shadow(0 3px 0 #e0525e);animation:shake .4s}
.t.ok i{color:#17806f}.t.no i{color:#c8202e}
.t b{position:absolute;right:14px;top:50%;margin-top:-23px;width:46px;height:46px;border-radius:50%;border:4px solid;display:grid;place-items:center;font-size:24px;line-height:1;transform:rotate(-14deg);animation:stamp .32s .06s both}
.t.ok span,.t.no span{padding-right:70px}
#why{min-height:92px;display:flex;gap:18px;align-items:center;margin-top:16px}
#why p{margin:0;flex:1;font-size:clamp(16px,1.6vw,20px)}
#why strong{font-weight:800;font-size:1.15em}
.go{border:0;border-radius:16px;background:#0f3b3a;color:#fff;font-weight:800;font-size:20px;padding:15px 26px;box-shadow:0 5px 0 #06211f;white-space:nowrap}
.go:active{transform:translateY(4px);box-shadow:0 1px 0 #06211f}
.go.skip{margin-left:auto;background:none;color:#4a5160;box-shadow:inset 0 0 0 2px #c9ccd2}
.go.gold{background:#f4b400;color:#33250a;box-shadow:0 5px 0 #b27f00}
#cover{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px;pointer-events:none}
h1{color:#fff;margin:0;font-size:clamp(38px,7.2vw,84px);line-height:.95;font-weight:800;color:#fff;text-shadow:0 4px 0 #0f3b3a,0 0 26px #0f3b3a66;text-wrap:balance}
.mid{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:16px}
.mid p{margin:0;max-width:36em;font-size:clamp(17px,2vw,22px)}
.row{display:flex;flex-wrap:wrap;gap:14px;justify-content:center}
#leaf{position:absolute;z-index:5;width:54px;height:54px;pointer-events:none;opacity:0}
@keyframes pop{40%{transform:scale(1.035)}}
@keyframes shake{25%{transform:translateX(-7px)}50%{transform:translateX(6px)}75%{transform:translateX(-4px)}}
@keyframes stamp{from{transform:rotate(-14deg) scale(2.4);opacity:0}}
@keyframes bob{50%{transform:translateY(-2.5px)}}
@keyframes glow{50%{opacity:.35}}
@keyframes fire{0%{transform:scale(0);opacity:1}70%{opacity:1}100%{transform:scale(1);opacity:0}}
.moving #body{animation:bob .24s infinite}
.aur{animation:glow 5s ease-in-out infinite}
.fw{position:absolute;width:190px;height:190px;animation:fire 1.5s ease-out infinite;z-index:3;pointer-events:none}
@media(max-width:700px){#scene{flex-basis:32%}#opts{grid-template-columns:minmax(0,1fr);gap:9px}.t{min-height:54px}.t i{flex-basis:50px;font-size:22px}.t:before{left:49px}#why{flex-direction:column;align-items:stretch;gap:12px}#line button{width:29px;height:29px;font-size:14px;border-width:2px}#line{height:46px;padding:0 4px}#place{font-size:17px}#tools button{height:42px;padding:0 13px}}
@media(max-width:700px){#sgn{right:4%;height:50%}#tools{gap:6px;right:8px}#tools button{padding:0 11px;font-size:14px;white-space:nowrap}#clock{padding:6px 10px;font-size:15px}#place{top:62px}#place small{display:none}#app.first #scene{flex-basis:58%}}
@media(min-width:1900px) and (min-height:1000px){#app:not(.first) #line,#app:not(.first) main{padding-left:calc(50% - 720px);padding-right:calc(50% - 720px)}#line{height:70px}#line button{width:50px;height:50px;font-size:21px}h2{font-size:46px}.t{font-size:30px;min-height:108px}.t i{font-size:34px;flex-basis:80px}.t:before{left:79px}#why p{font-size:26px}#app:not(.first) .go{font-size:27px;padding:20px 36px}#app:not(.first) .mid p{font-size:28px}#place{font-size:30px}#tools button{font-size:19px;height:56px;border-radius:28px;padding:0 22px}}
@media(max-height:760px) and (min-width:701px){#scene{flex-basis:37%}#why{min-height:70px;margin-top:12px}}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01s!important;animation-iteration-count:1!important}}
</style><div id="app" class="first">
<div id="scene">
  <div id="sky"></div><div id="haze"></div>
  <div class="layer" id="far"></div><div class="layer" id="mid"></div><div class="layer" id="near"></div>
  <div id="night"></div>
  <svg id="train" viewBox="0 0 620 460" aria-hidden="true"></svg>
  <div id="place" hidden></div>
  <div id="tools"><span id="clock" hidden></span><button id="read" type="button"></button><button id="snd" type="button" aria-pressed="true"></button><button id="quit" type="button"></button></div>
  <div id="cover"><h1></h1></div>
  <div id="sgn" hidden></div>
  <svg id="leaf" viewBox="-12 -12 24 24" aria-hidden="true"></svg>
</div>
<nav id="line" ></nav>
<main id="m"></main>
</div>`;

const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const poster=!!(o&&o.poster),Q=o&&!poster?o.questions:S,car=!!(o&&o.car);
const N=Q.length,H=Math.min(N,10),at9=k=>N>1?k*9/(N-1):0,D=1900,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const LEAF="M0,-11 2.2,-6.6 5,-7.6 4.2,-2.6 7,-5 8,-3 11,-3.4 9.6,.2 11,1.4 5,5.6 5.6,7.6 .7,6.8 .7,11 -.7,11 -.7,6.8 -5.6,7.6 -5,5.6 -11,1.4 -9.6,.2 -11,-3.4 -8,-3 -7,-5 -4.2,-2.6 -5,-7.6 -2.2,-6.6z";

/* ---------- drawing ---------- */
const P=(d,f,x="")=>`<path d="${d}" fill="${f}" ${x}/>`,R=(x,y,w,h,f,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`,C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const peak=(x,w,h,a,b,s="#fff")=>{const t=370-h,l=x-w/2,r=x+w/2;return P(`M${l},372 L${x-w*.16},${t+h*.34} L${x},${t} L${x+w*.2},${t+h*.4} L${r},372z`,a)+P(`M${x},${t} L${x+w*.2},${t+h*.4} L${r},372 L${x+w*.06},372 L${x+w*.09},${t+h*.5}z`,b)+P(`M${x},${t} L${x-w*.125},${t+h*.27} L${x-w*.07},${t+h*.24} L${x-w*.03},${t+h*.34} L${x+w*.03},${t+h*.25} L${x+w*.09},${t+h*.32} L${x+w*.13},${t+h*.26}z`,s)};
const fir=(x,y,s,a="#1f6b57",b="#17544a")=>`<g transform="translate(${x},${y}) scale(${s})">${R(-4,-12,8,14,"#6b4a35")}${P("M0,-120 24,-72 12,-74 34,-38 16,-40 42,-8 -42,-8 -16,-40 -34,-38 -12,-74 -24,-72z",a)}${P("M0,-120 24,-72 12,-74 34,-38 16,-40 42,-8 4,-8z",b)}</g>`;
const maple=(x,y,s,a,b)=>`<g transform="translate(${x},${y}) scale(${s})">${R(-5,-46,10,48,"#6b4a35")}${C(-22,-62,26,a)}${C(20,-60,28,b)}${C(0,-86,30,a)}${C(10,-78,20,b)}</g>`;
const hill=(x,w,h,f)=>P(`M${x-w/2},372 C${x-w*.25},${372-h*1.1} ${x+w*.2},${372-h*1.25} ${x+w/2},372z`,f);
const sea=(x,w,y,a="#3f9fc4",b="#8fd0e2")=>R(x,y,w,390-y,a)+[0,1,2,3,4,5].map(i=>R(x+w*(.05+i*.16),y+9+(i%3)*13,w*.08,4,b,2)).join("");
const win=(x,y,c,r,dx,dy,f)=>{let s="";for(let i=0;i<c;i++)for(let j=0;j<r;j++)s+=R(x+i*dx,y+j*dy,dx*.45,dy*.5,(i*3+j*5)%4?f:"#fff3c4",1);return s};
const tower=(x,w,h,a,b,f="#cfe6f2")=>R(x,372-h,w,h,a)+R(x+w*.64,372-h,w*.36,h,b)+win(x+7,382-h,Math.floor((w-8)/15),Math.floor((h-16)/20),15,20,f);
const boat=(x,y,s,a="#fff")=>`<g transform="translate(${x},${y}) scale(${s})">${P("M-46,0 H48 L36,18 H-34z","#8c2f2f")}${R(-3,-86,5,88,"#5b4030")}${P("M4,-82 C34,-56 42,-30 44,-8 H4z",a)}${P("M-5,-72 C-26,-46 -34,-26 -36,-8 H-5z","#f1e4c8")}</g>`;
const house=(x,w,h,f,g)=>R(x,372-h,w,h,f)+P(`M${x-5},${373-h} L${x+w/2},${340-h} L${x+w+5},${373-h}z`,g)+R(x+w*.18,384-h,w*.22,18,"#fff3c4")+R(x+w*.6,384-h,w*.22,18,"#fff3c4")+R(x+w*.4,350,w*.2,22,"#4a3327");
const roof=(x,y,w,h)=>P(`M${x-w/2},${y} L${x-w*.2},${y-h} H${x+w*.2} L${x+w/2},${y}z`,"#4f9c86")+P(`M${x+w*.04},${y-h} H${x+w*.2} L${x+w/2},${y} H${x+w*.1}z`,"#3d8070");
const land=[
/* Vancouver */()=>sea(-700,1500,322)+peak(-330,420,190,"#6f8fb0","#577797")+peak(-90,480,235,"#7d9cbb","#6483a2")+peak(210,420,180,"#6f8fb0","#577797")+sea(-700,1500,350)+tower(-120,52,150,"#7fb4c9","#5e95ac")+tower(-60,44,205,"#a9cfdd","#82b0c2")+tower(-8,56,126,"#5f9db6","#4a839b")+tower(56,42,178,"#8fc0d2","#6ba0b5")+tower(106,58,108,"#a9cfdd","#82b0c2")+boat(300,356,.9)+boat(-330,360,.7)+fir(-230,374,1.1)+fir(-190,374,.8)+fir(212,374,1)+fir(400,376,1.3)+fir(450,376,1),
/* Banff */()=>peak(-300,520,300,"#7d8ea8","#5f708b")+peak(70,640,360,"#8e9fb8","#6b7c97")+peak(430,480,270,"#7d8ea8","#5f708b")+P("M-330,372 C-180,338 230,338 370,372z","#36b7c4")+P("M-230,366 C-90,350 130,350 230,364 C90,360 -90,360 -230,366z","#8fe3e3")+[-430,-385,-345,-300,320,365,410,455].map((x,i)=>fir(x,376,.9+(i%3)*.28)).join(""),
/* Saskatoon */()=>hill(-250,900,46,"#d8b04a")+hill(330,900,54,"#c99c36")+R(-700,352,1500,40,"#e7bd4f")+`<g>${R(-60,190,120,182,"#b8372f")}${R(20,190,40,182,"#962a25")}${P("M-72,192 L-34,140 H34 L72,192z","#7a211d")}${R(-26,96,52,50,"#b8372f")}${P("M-34,98 L0,70 L34,98z","#7a211d")}${R(60,290,84,82,"#a5322b")}${P("M54,292 L102,262 L150,292z","#7a211d")}${R(-34,222,56,9,"#f7e2b0",3)}${R(-26,238,40,7,"#f7e2b0",3)}</g>`+[...Array(26)].map((_,i)=>{const x=-480+i*38+(i%3)*8;return Math.abs(x)<150?"":P(`M${x},376 q2,-26 -3,-46 q9,-7 8,10 q3,18 1,36z`,i%2?"#f3d271":"#c98f22")}).join("")+[[-250,120],[-216,106],[-182,120],[-284,136],[-148,136]].map(([x,y])=>P(`M${x-14},${y+6} Q${x-6},${y-7} ${x},${y+3} Q${x+6},${y-7} ${x+14},${y+6} Q${x+5},${y+1} ${x},${y+8} Q${x-5},${y+1} ${x-14},${y+6}z`,"#4a4f63")).join(""),
/* Winnipeg */()=>hill(0,1300,40,"#a9bd62")+tower(-250,60,120,"#c98d5e","#a9704a")+tower(-184,74,96,"#d9a878","#b98558")+`<g>${R(-90,262,190,110,"#e6dcc3")}${R(40,262,60,110,"#cfc3a4")}${[-74,-46,-18,10,38,66].map(x=>R(x,284,12,88,"#fff8e6")).join("")}${R(-100,252,210,14,"#cfc3a4")}${R(-34,206,78,48,"#e6dcc3")}${P("M-34,208 C-34,150 44,150 44,208z","#4f9c86")}${P("M12,165 C38,170 44,190 44,208 H18z","#3d8070")}${R(1,134,8,32,"#e6dcc3")}${C(5,128,8,"#f4b400")}</g>`+tower(150,56,134,"#b97a52","#99603d")+tower(214,72,88,"#d9a878","#b98558")+maple(-300,374,.9,"#7da048","#66893a")+maple(330,374,1.1,"#7da048","#66893a"),
/* Lake Superior */()=>hill(-380,760,130,"#5e8f77")+hill(420,800,150,"#4f8069")+sea(-600,1300,326,"#2f7fae","#7cc0da")+P("M-560,390 L-560,330 L-470,300 L-380,322 L-300,316 L-240,352 L-190,390z","#a36a52")+P("M-470,300 L-380,322 L-300,316 L-240,352 L-190,390 H-330 L-400,336z","#855340")+fir(-440,312,1.2)+fir(-396,322,.9)+fir(-330,320,1.05)+`<g transform="translate(90,362)">${P("M-78,-10 C-60,12 60,12 78,-10 C52,-2 -52,-2 -78,-10z","#c8362c")}${C(-22,-24,8,"#5b4030")}${R(-30,-18,17,17,"#f4b400",4)}${C(26,-24,8,"#e9c39b")}${R(18,-18,17,17,"#2a9d8f",4)}${P("M40,-34 L58,14 62,12 45,-36z","#8a6242")}</g>`+fir(330,376,1.4)+fir(380,376,1.05)+fir(440,376,1.5),
/* Toronto */()=>sea(-700,1500,344,"#4b9cc0")+tower(-300,60,140,"#8fb7c9","#6f9aae")+tower(-232,52,210,"#5f8fae","#4a7793")+tower(-172,64,160,"#c2d6df","#9db8c5")+`<g>${P("M-26,372 L-9,170 H9 L26,372z","#d7dde2")}${P("M2,170 H9 L26,372 H8z","#b3bcc5")}${P("M-38,158 C-38,134 38,134 38,158 L28,176 H-28z","#eef2f5")}${R(-38,154,76,7,"#5f8fae")}${R(-7,96,14,46,"#d7dde2")}${R(-2,34,4,64,"#b3bcc5")}</g>`+tower(56,62,176,"#7ba7bd","#5d8ba3")+tower(126,54,240,"#a7c5d3","#82a6b7")+tower(188,66,130,"#5f8fae","#4a7793")+tower(262,56,96,"#c2d6df","#9db8c5")+boat(-400,358,.8)+boat(410,360,.95),
/* Ottawa */()=>hill(0,1100,86,"#7fa65a")+`<g>${R(-190,292,380,80,"#cdb58d")}${R(90,292,100,80,"#b59d76")}${win(-176,306,23,2,16,28,"#6b6250")}${roof(-140,294,120,44)}${roof(140,294,120,44)}${roof(-50,294,80,30)}${roof(52,294,80,30)}${R(-26,146,52,226,"#d8c29b")}${R(8,146,18,226,"#b59d76")}${C(0,182,17,"#fff8e6")}${P("M-1,170 h2 v12 h9 v2 h-11z","#33302a")}${R(-32,138,64,10,"#b59d76")}${P("M-28,140 L0,62 L28,140z","#4f9c86")}${P("M4,66 L28,140 H6z","#3d8070")}${R(-1,36,3,30,"#33302a")}${R(2,36,30,17,"#d52b36")}${R(10,36,14,17,"#fff")}</g>`+[["#d9483b","#b83628",-330,1.1],["#ef8d2f","#d8741a",-270,.85],["#ef8d2f","#d8741a",270,1],["#d9483b","#b83628",336,1.2],["#f0b429","#d99a12",400,.9]].map(m=>maple(m[2],376,m[3],m[0],m[1])).join(""),
/* Quebec City */()=>P("M-520,390 V330 C-420,268 -300,250 -220,252 H240 C330,256 420,300 520,390z","#7c8f6a")+P("M-220,252 H240 C330,256 420,300 520,390 H120 C140,320 40,280 -220,252z","#64775a")+`<g transform="translate(10,-118)">${R(-170,304,340,72,"#c99a6e")}${R(70,304,100,72,"#ab7e55")}${R(-52,214,104,160,"#d6a97d")}${R(16,214,36,160,"#ab7e55")}${win(-40,232,5,6,18,22,"#5b4636")}${win(-158,318,6,2,17,24,"#5b4636")}${win(66,318,6,2,17,24,"#5b4636")}${roof(0,216,126,84)}${roof(-116,306,118,50)}${roof(118,306,118,50)}${P("M-190,308 L-170,250 L-150,308z","#4f9c86")}${P("M150,308 L170,250 L190,308z","#3d8070")}</g>`+[[-400,62,54,"#e4c04e","#a33f37"],[-330,56,66,"#c65b4a","#4b5a6b"],[-268,60,52,"#efe3cd","#a33f37"],[250,60,56,"#6d9cb0","#a33f37"],[316,56,70,"#efe3cd","#4b5a6b"],[378,62,54,"#d88b46","#a33f37"]].map(h=>house(...h)).join(""),
/* Fundy */()=>sea(-800,1700,318,"#4a6ea6","#e9a79a")+[[-250,1],[10,1.25],[270,.9]].map(([x,s])=>`<g transform="translate(${x},384) scale(${s})">${P("M-26,0 C-20,-40 -44,-70 -50,-104 C-54,-134 40,-140 48,-108 C54,-74 18,-44 24,0z","#a4553f")}${P("M8,0 C6,-44 34,-70 30,-128 C44,-124 50,-116 48,-108 C54,-74 18,-44 24,0z","#803d2e")}${fir(-20,-124,.55)}${fir(12,-128,.7)}${fir(32,-118,.42)}</g>`).join("")+P("M-452,386 C-450,350 -470,330 -496,322 C-468,316 -448,326 -440,340 C-432,326 -412,316 -384,322 C-410,330 -430,350 -428,386z","#26304f"),
/* Halifax */()=>sea(-800,2200,330,"#1f3566","#5a78b0")+P("M-90,392 C-60,320 40,306 120,310 C230,316 300,350 330,392z","#54607c")+P("M60,310 C230,306 300,350 330,392 H150 C180,350 130,320 60,310z","#414c68")+`<g transform="translate(110,0)">${P("M0,142 L620,86 V206z","#ffe9a0",'opacity=".34" class="aur"')}${P("M-34,312 L-22,160 H22 L34,312z","#fff")}${P("M6,160 H22 L34,312 H12z","#cdd5e6")}${R(-30,152,60,10,"#c8202e",3)}${R(-16,122,32,30,"#ffe071",3)}${P("M-22,124 C-20,98 20,98 22,124z","#c8202e")}${R(-8,282,16,30,"#c8202e",7)}</g>`+boat(-280,366,1.35)+[[430,56,54,"#d9574a","#26304f"],[492,56,64,"#e4b43e","#26304f"],[554,58,50,"#4e9c9b","#26304f"]].map(h=>house(...h)).join("")
];
const wd=o&&o.world?o.world({P,R,C,peak,fir,maple,hill,sea,win,tower,boat,house,roof,land}):null,ST=wd?wd.stops:S,LAND=wd?wd.land:land;
const FAR=wd?wd.far:[0,0,2,2,1,1,1,1,3,3];
const far=k=>{const t=FAR[k],a=["#a9bfd8","#a8c9b4","#d9cf9b","#6d6aa3"][t],b=["#92abc8","#93b9a2","#cabd80","#575594"][t];return t?hill(-160,760,t==2?34:96,a)+hill(260,800,t==2?28:120,b):peak(-200,460,230,a,b)+peak(130,520,290,a,b)+peak(420,400,200,a,b)};
const GROUND=wd?wd.ground:["#5aa469","#4f9a6a","#d6ae45","#8fb052","#4f8f63","#69a95c","#7fae57","#73a062","#567d68","#2f4a63"];
const near=k=>{const g=GROUND[k],h=GROUND[Math.min(9,k+1)];const mixc=u=>"#"+[1,3,5].map(i=>Math.round(parseInt(g.slice(i,i+2),16)*(1-u)+parseInt(h.slice(i,i+2),16)*u).toString(16).padStart(2,"0")).join("");let s="";for(let i=0;i<48;i++)s+=R(i*D/48-4,372,D/48+6,90,mixc(Math.max(0,(i-20)/27)));s+="";if(car){s+=R(-4,396,D+8,42,"#4b5260")+R(-4,399,D+8,2.5,"#e8ebef")+R(-4,432,D+8,2.5,"#e8ebef");for(let i=0;i<25;i++)s+=R(i*76,415,42,4,"#f4c430")}else{s+=R(-4,404,D+8,26,"#8d8372");for(let i=0;i<50;i++)s+=R(i*38,406,16,22,"#5e4634",2);s+=R(-4,408,D+8,5,"#dfe5ea")+R(-4,421,D+8,5,"#b9c2ca")}
 for(let i=0;i<9;i++){const x=80+i*205+(i*67%50);s+=P(`M${x},452 q-8,-16 -16,-18 q12,0 16,10 q2,-14 10,-20 q0,12 -4,18 q8,-8 16,-6 q-12,6 -14,16z`,k>8?"#24384e":k==2?"#b98a24":"#3f7f50")}
 return s+`<g transform="translate(470,0)">${R(-74,318,7,90,"#6b4a35")}${R(67,318,7,90,"#6b4a35")}${R(-100,300,200,48,"#fff",8)}${R(-94,306,188,36,"#0f3b3a",5)}<text x="0" y="332" text-anchor="middle" font-family="inherit" font-weight="700" font-size="${ST[k].p.length>15?17:ST[k].p.length>11?21:25}" fill="#fff">${ST[k].p}</text></g>`};
const put=(id,f,w,dx,gap)=>{$(id).innerHTML=ST.map((_,k)=>`<svg viewBox="0 0 ${w} 460" data-x="${dx+k*gap}" data-w="${w}">${f(k)}</svg>`).join("")};
const shift=f=>k=>`<g transform="translate(500,0)">${f(k)}</g>`;
put("far",shift(far),1000,-500,D*.3);put("mid",shift(k=>LAND[k]()),1000,-500,D*.72);put("near",near,D,0,D);
/* aurora and stars belong to the end of the sky */
$("sky").innerHTML=`<svg viewBox="0 0 1000 460" preserveAspectRatio="none" style="position:absolute;right:0;top:0;width:16%;height:100%">${[...Array(46)].map((_,i)=>`<ellipse cx="${(i*197)%990+5}" cy="${(i*83)%250+6}" rx="${1.6+i%3*.7}" ry="${1.6+i%3*.7}" fill="#fff" opacity="${i<8?.5:.9}"/>`).join("")}<g class="aur"><path d="M120,250 C260,60 420,230 560,90 S860,170 1000,40 V150 C860,260 720,150 580,210 S300,190 120,300z" fill="#4be3a5" opacity=".42"/><path d="M200,190 C380,30 520,170 700,50 S900,90 1000,10 V70 C880,170 760,110 660,150 S380,130 200,230z" fill="#a77bf3" opacity=".36"/></g></svg>`;

/* the train: ten hooks, one for each answer */
const wheel=(x,r)=>`<g class="w" transform="translate(${x},${408-r})">${C(0,0,r,"#26303f")}${C(0,0,r*.72,"#c9d2dc")}<g class="s">${R(-r*.7,-2,r*1.4,4,"#26303f")}${R(-2,-r*.7,4,r*1.4,"#26303f")}</g>${C(0,0,r*.24,"#f4b400")}</g>`;
const wagon=(x,n)=>R(x-14,376,22,6,"#26303f")+R(x,306,176,78,"#d0142c",10)+R(x,352,176,32,"#a50f22",8)+R(x-4,298,184,14,"#0f3b3a",7)+R(x,346,176,6,"#f4b400")+[0,1,2,3,4].map(i=>`<g transform="translate(${x+21+i*33.5},329)">${C(0,0,14,"#7d0c1a")}<g class="hook" data-h="${n+i}"></g></g>`).join("")+wheel(x+34,16)+wheel(x+74,16)+wheel(x+112,16)+wheel(x+146,16);
const camper=()=>R(36,284,258,108,"#fff8ea",20)+R(36,366,258,26,"#e9dcc0",12)+R(36,358,258,8,wd?wd.car:"#d0142c")+R(50,296,196,56,"#0f3b3a",10)+[...Array(10)].map((_,i)=>`<g transform="translate(${70+i%5*39},${311+(i>4?26:0)}) scale(.86)">${C(0,0,14,"#1d5a57")}<g class="hook" data-h="${i}"></g></g>`).join("")+R(254,300,28,76,"#e9dcc0",5)+R(259,306,18,22,"#a9dcf5",3)+C(276,346,2.5,"#8a7a55")+R(292,384,44,5,"#26303f")+wheel(140,20)+wheel(188,20);
const body=wd?wd.car:"#d0142c",dark=wd?"#"+[1,3,5].map(i=>Math.round(parseInt(body.slice(i,i+2),16)*.76).toString(16).padStart(2,"0")).join(""):"#a50f22";
const auto=()=>R(410,262,60,16,"#8a5a3a",4)+R(472,266,34,12,"#0f3b3a",3)+R(404,277,110,4,"#26303f",2)+P("M332,394 V356 C332,342 342,334 358,332 L386,294 C392,285 402,281 414,281 H486 C500,281 510,286 518,296 L544,330 L586,339 C598,342 604,350 604,362 V394z",body)+P("M332,372 H604 V394 H332z",dark)+P("M394,330 L412,302 C415,297 419,295 425,295 H444 V330z","#bfe6f5")+P("M452,295 H484 C493,295 499,298 504,305 L522,330 H452z","#bfe6f5")+C(478,316,9,"#8a5a3a")+P("M462,330 C462,322 494,322 494,330z","#0f3b3a")+R(447,340,16,4,"#7d0c1a",2)+P("M588,344 C600,346 603,352 603,360 H586z","#ffe071")+R(330,350,8,14,"#ffb703",3)+R(592,378,18,10,"#c9d2dc",4)+wheel(388,24)+wheel(552,24);
$("train").innerHTML=car?`<g id="body" transform="translate(0,10)">${camper()}${auto()}</g>`:`<g id="body">${wagon(4,0)}${wagon(196,5)}
${R(380,376,20,6,"#26303f")}${R(392,300,70,84,"#d0142c",8)}${R(384,290,86,14,"#0f3b3a",7)}${R(404,312,40,32,"#ffeeb0",5)}
${R(456,322,112,54,"#0f3b3a",10)}${R(456,322,112,16,"#1d5a57",8)}${C(568,349,26,"#1d5a57")}${C(568,349,17,"#f4b400")}<g transform="translate(568,349) scale(1.05)">${P(LEAF,"#d0142c")}</g>
${P("M526,324 L520,278 H556 L550,324z","#26303f")}${R(514,272,48,10,"#f4b400",4)}${P("M484,324 C484,300 512,300 512,324z","#f4b400")}
${R(392,376,180,12,"#d0142c",4)}${P("M572,378 L612,408 H572z","#f4b400")}${wheel(420,24)}${wheel(476,24)}${wheel(530,18)}</g>`;
const smoke=()=>{if(car)return;const s=$("scene"),d=document.createElement("div"),h=s.clientHeight/460,z=26*h;d.style.cssText=`position:absolute;left:${trainX()+535*h-z/2}px;top:${255*h}px;width:${z}px;height:${z}px;border-radius:50%;background:#fff;opacity:.85;pointer-events:none`;s.append(d);d.animate([{transform:"none",opacity:.85},{transform:`translate(${-150*h}px,${-110*h}px) scale(3.2)`,opacity:0}],1500).onfinish=()=>d.remove()};
const trainX=()=>{const w=$("scene").clientWidth,h=$("scene").clientHeight/460;return Math.max(-392*h*(w<620*h+40?.62:0),w*.05)};

const PRIZE=wd?`<g transform="scale(1.05)">${wd.prize}</g>`:`<path d="${LEAF}" fill="#ffcf3d" transform="scale(1.18)"/>`;

/* ---------- moving through the country ---------- */
let pos=0,raf=0;
const place=()=>{const s=$("scene"),H=s.clientHeight,h=H/460,W=s.clientWidth,tx=trainX();
 $("sky").style.transform=`translate3d(${-pos/9*W*6}px,0,0)`;
 $("train").style.left=tx+"px";$("train").style.width=620*h+"px";
 const stop=tx/h+620-370; /* sign stands just ahead of the engine */
 [["far",.3,W/h*.55],["mid",.72,Math.max(W/h*.66,W/h-560)],["near",1,stop]].forEach(([id,p,c])=>{const L=$(id),x=(-pos*D*p+c)*h;L.style.transform=`translate3d(${x}px,0,0)`;
  for(const v of L.children){const l=v.dataset.x*h,w=v.dataset.w*h;v.style.left=l+"px";v.style.width=w+"px";v.style.display=l+x<W+700*h&&l+w+x>-700*h?"":"none"}});
 if(wd)$("night").style.opacity=Math.max(0,Math.min(.42,(pos-6.6)*.22));
 root.querySelectorAll(".s").forEach((e,i)=>e.setAttribute("transform",`rotate(${pos*D*2.6%360})`))};
/* ground before the first stop */
{const a=$("near").firstChild;if(car){a.innerHTML+=R(-1400,372,1402,90,GROUND[0])+R(-1400,396,1402,42,"#4b5260")+R(-1400,399,1402,2.5,"#e8ebef")+R(-1400,432,1402,2.5,"#e8ebef")+[...Array(18)].map((_,i)=>R(-1368+i*76,415,42,4,"#f4c430")).join("")}else a.innerHTML+=R(-1400,372,1402,90,GROUND[0])+R(-1400,404,1402,26,"#8d8372")+[...Array(37)].map((_,i)=>R(-1400+i*38,406,16,22,"#5e4634",2)).join("")+R(-1400,408,1402,5,"#dfe5ea")+R(-1400,421,1402,5,"#b9c2ca")}
const ride=(to,then)=>{cancelAnimationFrame(raf);const from=pos,t0=performance.now(),T=calm?1:Math.min(3200,1100+Math.abs(to-from)*700);let puff=0;
 if(from===to){then&&then();return}
 $("scene").classList.add("moving");if(!calm)chug(T);
 const f=t=>{const u=Math.min(1,(t-t0)/T),e=u<.5?4*u*u*u:1-(-2*u+2)**3/2;pos=from+(to-from)*e;place();if(t-puff>210&&u<.92&&!calm){puff=t;smoke()}
  if(u<1)raf=requestAnimationFrame(f);else{$("scene").classList.remove("moving");then&&then()}};raf=requestAnimationFrame(f)};

/* ---------- sound ---------- */
let ac,loud=true;
const A=()=>{if(!loud)return null;try{ac=ac||new (window.AudioContext||webkitAudioContext)();ac.resume();return ac}catch(e){return null}};
const tone=(f,at,len,v=.12,type="sine")=>{const a=A();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(a.destination);o.start(t);o.stop(t+len+.05)};
const whistle=()=>car?[0,.22].forEach(d=>[392,494].forEach(f=>tone(f,d,.16,.05,"square"))):[0,.34].forEach((d,i)=>[311,370,466,622].forEach(f=>tone(f,d,i?.8:.26,.045,"triangle")));
const good=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.08,.5,.12,"triangle"));
const oops=()=>{tone(311,0,.3,.1,"triangle");tone(262,.16,.45,.1,"triangle")};
const chug=T=>{const a=A();if(!a)return;if(car){const v=a.createOscillator(),g=a.createGain(),l=a.createBiquadFilter(),t=a.currentTime,e=T/1000;v.type="sawtooth";v.frequency.setValueAtTime(48,t);v.frequency.linearRampToValueAtTime(92,t+e*.45);v.frequency.linearRampToValueAtTime(46,t+e);l.type="lowpass";l.frequency.value=240;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.11,t+.15);g.gain.linearRampToValueAtTime(0,t+e);v.connect(l).connect(g).connect(a.destination);v.start(t);v.stop(t+e+.05);return}for(let i=0,t=0;t<T/1000-.2;i++,t+=i<4?.24:.15){const n=a.createBufferSource(),b=a.createBuffer(1,1800,a.sampleRate),d=b.getChannelData(0);for(let j=0;j<1800;j++)d[j]=(Math.random()*2-1)*(1-j/1800);n.buffer=b;const g=a.createGain(),l=a.createBiquadFilter();l.type="lowpass";l.frequency.value=900;g.gain.value=i%4?.05:.1;n.connect(l).connect(g).connect(a.destination);n.start(a.currentTime+t)}};
$("snd").onclick=()=>{loud=!loud;$("snd").textContent=loud?W.son:W.soff;$("snd").setAttribute("aria-pressed",loud);if(loud)good()};

/* ---------- read aloud: always started inside the tap itself ---------- */
let reading=false,said=null;const syn=window.speechSynthesis;
const speak=text=>{if(!syn)return;if(syn.speaking||syn.pending)syn.cancel();said=new SpeechSynthesisUtterance(text);const v=syn.getVoices(),has=c=>v.some(x=>x.lang.replace("_","-").toLowerCase()===c);said.lang=FR?(has("fr-ca")?"fr-CA":"fr-FR"):(has("en-ca")?"en-CA":"en-US");said.rate=.92;syn.speak(said);syn.resume()};
const readNow=()=>{if(!reading)return;if(!on)return speak(W.title+". "+W.intro);if(ended)return speak($("m").innerText.split("\n")[0]);const x=Q[cur];speak(gave[cur]===undefined?x.q+" "+order[cur].map((z,i)=>"ABCDEF"[i]+". "+x.a[z]).join(". "):(gave[cur]?W.no+" "+W.ans+" "+x.a[0]+".":W.ok)+" "+x.e)};
$("read").onclick=()=>{reading=!reading;$("read").textContent=reading?W.rstop:W.read;if(reading)readNow();else if(syn)syn.cancel()};
if(!syn)$("read").hidden=true;

/* ---------- the quiz ---------- */
let on=false,ended=false,tick=0,cur=0,gave=[],order=[],first=[],at=0,only=null;
const deal=q=>{if(q.order)return q.order.slice();const a=q.a.map((_,i)=>i);for(let i=a.length-1;i;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const list=()=>only||[...Q.keys()],open=()=>{const l=list();for(let i=1;i<=N;i++){const k=(cur+i)%N;if(l.includes(k)&&gave[k]===undefined)return k}return -1};
const rail=()=>{$("line").innerHTML=Q.map((x,k)=>`<button type="button" data-k="${k}" class="${gave[k]===undefined?"":gave[k]?"no":"ok"}${on&&!ended&&k===cur?" now":""}" aria-label="${o?W.quest:W.stop} ${k+1}${o?"":", "+x.p}${gave[k]===undefined?"":gave[k]?W.wr:W.rt}">${k+1}</button>`).join("");
 const nb=$("line").querySelector(".now");if(nb&&N>12)$("line").scrollLeft=nb.offsetLeft-$("line").clientWidth/2+20;
 root.querySelectorAll(".hook").forEach(h=>{const k=+h.dataset.h;if(N>10||k>=N){const lit=N>10&&k<Math.round(gave.filter(g=>g===0).length/N*10);h.innerHTML=k>=N?"":lit?PRIZE:C(0,0,4,car?"#0f3b3a":"#a50f22");return}h.innerHTML=gave[k]===undefined?C(0,0,4,car?"#0f3b3a":"#a50f22"):gave[k]?(wd?`<circle r="9" fill="none" stroke="#7fa39f" stroke-width="1.6" stroke-dasharray="3 3"/>`:`<path d="${LEAF}" fill="none" stroke="#e7a3ab" stroke-width="1.4"/>`):PRIZE})};
const begin=()=>{on=true;ended=false;full(true);whistle();$("app").classList.remove("first");$("cover").style.display="none";$("place").hidden=false};
const cover=()=>{const going=order.length&&!ended&&gave.some(g=>g!==undefined);$("app").classList.add("first");$("cover").style.display="";$("place").hidden=true;
 $("m").innerHTML=`<div class="mid"><p>${W.intro}</p><div class="row">${going?`<button class="go gold" id="keep" type="button">${W.keep}</button>`:""}<button class="go ${going?"":"gold"}" id="start" type="button">${going?W.over:W.start}</button></div></div>`;
 $("start").onclick=()=>{begin();gave=[];only=null;order=Q.map(deal);show(0,true);if(!calm)for(let i=0;i<4;i++)setTimeout(smoke,i*180)};
 if(going)$("keep").onclick=()=>{begin();show(cur,true)}};
/* the ride fills the screen; Close puts the page back where it was */
const full=yes=>{host.classList.toggle("cq-ride",yes);document.documentElement.classList.toggle("cq-riding",yes);$("quit").hidden=!yes;place()};
const hush=()=>{on=false;cancelAnimationFrame(raf);clearInterval(tick);$("scene").classList.remove("moving");clear();if(syn)syn.cancel();reading=false;$("read").textContent=W.read;full(false)};
const shut=()=>{hush();host.remove()};
$("quit").onclick=()=>{if(!o){hush();cover();rail();return}
 if(ended){shut();o.done(first);return}
 if($("stay"))return;const m=$("m"),was=m.innerHTML;m.innerHTML=`<div class="mid"><h2 style="margin:0">${W.sure}</h2><div class="row"><button class="go gold" id="stay" type="button">${W.stay}</button><button class="go" id="leave" type="button">${W.go}</button></div></div>`;
 $("stay").onclick=draw;$("leave").onclick=()=>{shut();o.leave(first)}};
const clear=()=>root.querySelectorAll(".fw").forEach(e=>e.remove());
const show=(k,now)=>{ended=false;cur=k;$("place").innerHTML=o?W.quest+" "+(k+1)+W.of+N+(Q[k].sub?"<small>, "+esc(Q[k].sub)+"</small>":""):Q[k].p+(Q[k].r===Q[k].p?"":"<small>, "+Q[k].r+"</small>");draw();rail();if(now){pos=at9(k);place()}else ride(at9(k));readNow()};
const post=()=>{const x=Q[cur],b=$("sgn");if(b.dataset.k===String(cur)&&!b.hidden)return;b.dataset.k=cur;b.hidden=!x.sign||ended;b.innerHTML=x.sign&&!ended?`<div>${x.sign}</div>`:""};
const draw=()=>{post();const x=Q[cur],g=gave[cur],done=g!==undefined;
 $("m").innerHTML=`<h2>${x.big?`<span class="big"${x.font?` style="font-family:${esc(x.font)}"`:""}>${esc(x.big)}</span>`:""}${esc(x.q)}</h2><div id="opts">${order[cur].map((z,i)=>`<button type="button" class="t ${done?(z===0?"ok":z===g?"no":""):""}" data-o="${z}" ${done?"disabled":""}><i>${"ABCDEF"[i]}</i><span>${esc(x.a[z])}</span>${done&&(z===0||z===g)?`<b aria-hidden="true">${z===0?"✓":"✕"}</b>`:""}</button>`).join("")}</div><div id="why" aria-live="polite">${done?`<p><strong>${g?W.no:W.ok}</strong>${g?` <u>${W.ans} ${esc(x.a[0])}${/[.!?]$/.test(x.a[0])?"":"."}</u>`:""} ${esc(x.e)}</p><button class="go" id="next" type="button">${open()<0?(o?W.fq:W.fin):o?W.nx:W.next}</button>`:open()!==cur&&open()>=0?`<button class="go skip" id="next" type="button">${W.skip}</button>`:""}</div>`;
 $("m").scrollTop=0;
 root.querySelectorAll(".t").forEach(b=>b.onclick=()=>answer(+b.dataset.o,b));if($("next"))$("next").onclick=e=>{e.stopPropagation();step(1)}};
/* no jingle and no flying leaf on a question about war, loss or injustice */
const grave=x=>/residential school|pensionnat|holocaust|refugee|réfugi|\bwars?\b|guerre|\bdied\b|\bdeaths?\b|\bmorte?s?\b|\bkill|\btué|explosion|slave|esclav|\binterned\b|\binternés?|internment|genocid|génocid|segregat|ségrégat|smallpox|variole|head tax|taxe d'entrée/i.test(x.q+" "+x.a[0]+" "+x.e);
const answer=(z,b)=>{if(gave[cur]!==undefined)return;const r=b.getBoundingClientRect();gave[cur]=z;if(first[cur]===undefined){first[cur]=z;if(o&&o.seen)o.seen(first)}if(o&&o.hit)o.hit(cur,z===0);at=Date.now();draw();if(grave(Q[cur]))rail();else if(z){oops();rail()}else{good();fly(r)}readNow();const n=$("next");if(n.getBoundingClientRect().bottom>innerHeight)n.scrollIntoView({block:"end",behavior:"smooth"})};
const fly=r=>{const s=$("scene").getBoundingClientRect(),L=$("leaf"),k=cur,t=root.querySelector(`.hook[data-h="${N>10?Math.max(0,Math.min(9,Math.round(gave.filter(g=>g===0).length/N*10)-1)):k}"]`).getBoundingClientRect();if(calm){rail();return}
 L.innerHTML=wd?wd.prize:P(LEAF,"#ffcf3d",'stroke="#b27f00" stroke-width=".8"');const x0=Math.min(s.width-60,r.left+r.width/2-27),x1=t.left+t.width/2-27,y1=t.top+t.height/2-27-s.top;
 L.animate([{opacity:1,transform:`translate(${x0}px,${s.height-30}px) scale(.6)`},{opacity:1,transform:`translate(${(x0+x1)/2}px,${s.height*.2}px) scale(1.7) rotate(200deg)`,offset:.55},{opacity:1,transform:`translate(${x1}px,${y1}px) scale(.62) rotate(360deg)`}],{duration:950,easing:"ease-in-out"}).onfinish=()=>{rail();tone(1319,0,.35,.1,"triangle")}};
const step=d=>{if(!on||ended||$("stay"))return;if(d<0){if(cur>0)show(cur-1);return}if(gave[cur]===undefined){/* skipping: it comes round again at the end */const l=!only&&cur+1<N?cur+1:open();if(l>=0&&l!==cur)show(l);return}const l=cur+1<N&&gave[cur+1]!==undefined&&open()>=0?cur+1:open();l<0?finish():show(l)};
const finish=()=>{ended=true;$("sgn").hidden=true;const miss=[...Q.keys()].filter(k=>gave[k]),n=N-miss.length;$("place").textContent=car?ST[9].p:W.end;rail();
 ride(9,()=>{whistle();if(!calm)[["12%","6%",0,"#ffcf3d"],["58%","2%",.5,"#ff7d87"],["36%","14%",.95,"#7fe3d0"]].forEach(([l,t,d,c])=>{const v=document.createElementNS("http://www.w3.org/2000/svg","svg");v.setAttribute("viewBox","-50 -50 100 100");v.setAttribute("class","fw");v.style.cssText=`left:${l};top:${t};animation-delay:${d}s`;v.innerHTML=[...Array(14)].map((_,i)=>`<g transform="rotate(${i*360/14})">${R(-1.3,-46,2.6,20,c,1)}${C(0,-18,1.6,"#fff")}</g>`).join("");$("scene").append(v)})});
 $("m").innerHTML=`<div class="mid"><h2 style="margin:0">${wd?W.right(n,N)+" "+wd.end:o?W.got(n,N):W.score(n)}</h2><p>${wd?wd.note:n===N?W.e1:n>N*.6?W.e2:W.e3}</p><div class="row">${miss.length?`<button class="go gold" id="fix" type="button">${W.miss(miss.length)}</button>`:""}<button class="go" id="again" type="button">${o?W.res:W.again}</button></div></div>`;
 $("again").onclick=()=>{if(o){shut();o.done(first);return}clear();gave=[];only=null;order=Q.map(deal);whistle();show(0)};
 if($("fix"))$("fix").onclick=()=>{clear();only=miss;miss.forEach(k=>{delete gave[k];order[k]=deal(Q[k])});show(miss[0])};readNow()};
$("line").onclick=e=>{const b=e.target.closest("button");if(b&&on){clear();show(+b.dataset.k)}};
/* tap the right side to go on, the left side to go back; swipe and arrow keys too */
$("app").addEventListener("click",e=>{if(!on||e.target.closest("button")||String(getSelection()))return;const r=e.clientX>innerWidth/2;if($("stay")||(r&&(Date.now()-at<500||open()<0)))return;step(r?1:-1)});
let sx=null,sy=0;$("app").addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
$("app").addEventListener("touchend",e=>{if(sx===null||!on)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)&&!(dx<0&&open()<0))step(dx<0?1:-1)},{passive:true});
addEventListener("keydown",e=>{if(!on||e.repeat)return;if(e.key==="Escape"){$("quit").click();return}if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1);const i="abcd1234".indexOf(e.key.toLowerCase());if(i>=0&&e.key.length===1&&on&&!ended&&gave[cur]===undefined&&!e.metaKey&&!e.ctrlKey)root.querySelectorAll(".t")[i%4].click()});
$("read").textContent=W.read;$("snd").textContent=W.son;$("quit").textContent=W.close;$("quit").hidden=true;root.querySelector("h1").textContent=W.title;$("line").setAttribute("aria-label",W.stops);
new ResizeObserver(place).observe($("scene"));
if(poster){$("app").classList.add("poster");$("app").classList.toggle("car",car);root.querySelector("h1").textContent=o.title||"";$("sgn").hidden=true;pos=o.pos||0;
 $("m").innerHTML=o.button?`<div class="mid"><p>${esc(o.text||"")}</p><button class="go gold" id="start" type="button">${esc(o.button)}</button></div>`:"";$("m").hidden=!o.button;if(o.button)$("start").onclick=o.go;
 rail();place();
 /* it rolls a little when it comes into view */
 if(!calm){const io=new IntersectionObserver(v=>{if(!v.some(x=>x.isIntersecting))return;io.disconnect();const was=loud;loud=false;const to=pos;pos=to-.35;ride(to,()=>{loud=was})});io.observe($("scene"))}}
else if(o){$("app").classList.toggle("long",N>12);$("app").classList.toggle("car",car);begin();order=Q.map(deal);if(o.start){gave=o.start.slice();first=o.start.slice()}show(o.at||0,true);
 if(o.clock){const c=$("clock");c.hidden=false;const t=()=>{c.textContent=o.clock()};t();tick=setInterval(t,500)}
 if(!calm)for(let i=0;i<4;i++)setTimeout(smoke,i*180);setTimeout(()=>{const f=root.querySelector(".t");if(f)f.focus({preventScroll:true})},60)}
else{rail();cover();place()}
return{shut};
}
const coast=document.getElementById("coast");
if(coast)Ride(coast,null);
let now=null;
window.CQRide={open(o){
 if(!document.getElementById("cq-ride-css")){const s=document.createElement("style");s.id="cq-ride-css";s.textContent=".cq-ride-box{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000}html.cq-riding,html.cq-riding body{overflow:hidden}html.cq-riding .tv-btn,html.cq-riding .fs-btn{display:none!important}";document.head.append(s)}
 this.close();const h=document.createElement("div");h.className="cq-ride-box";h.setAttribute("data-no-i18n","");h.setAttribute("role","dialog");h.setAttribute("aria-modal","true");h.setAttribute("aria-label",o.title||"Quiz");document.body.append(h);now=Ride(h,o)},
 close(){if(now)now.shut();now=null},
 /* the scene as a picture at the top of a page or a tab */
 poster(el,o){o.poster=true;el.setAttribute("data-no-i18n","");return Ride(el,o)},
 /* the grade lessons keep a question as {q, opts:[{t, ok}], x} */
 cards(set){return set.map(q=>{const ids=q.opts.map((_,i)=>i),c=ids.find(i=>q.opts[i].ok),f=[c].concat(ids.filter(i=>i!==c));return{q:q.q,a:f.map(i=>q.opts[i].t),order:ids.map(i=>f.indexOf(i)),e:q.x}})}};

/* The ride fills the screen by itself, so the floating Full screen and
   Play on TV buttons are not shown on these pages. */
document.documentElement.classList.add("cq-has-ride");

/* ---------- the lesson pages ----------
   Their Quiz and Challenge tabs held one line and a button. The train waits
   there now, in the morning for the quiz and at night for the challenge. */
[["Quiz",0],["Chal",9]].forEach(([n,at])=>{const st=document.getElementById("sz"+n+"Start");if(!st)return;
 const go=document.getElementById("sz"+n+"Go"),tx=document.getElementById("sz"+n+"Intro"),d=document.createElement("div");d.className="sz-poster";
 const make=()=>{if(d.shadowRoot||!d.offsetWidth)return;
  CQRide.poster(d,{pos:at,title:n==="Quiz"?(FR?"En voiture !":"All aboard!"):(FR?"Le train de nuit":"The night train"),text:tx.textContent,button:go.textContent,go:()=>go.click()})};
 st.prepend(d);st.classList.add("sz-has-poster");new ResizeObserver(make).observe(d);make()});

/* ---------- the topic quizzes ----------
   Eleven pages (Canada, fun, citizenship, general knowledge, world, science and
   the rest) share one shape: globals qs/cur/score, or examQuestions/current on
   the citizenship page. The page still picks the questions and still shows its
   own result screen; the ride plays the part in between. */
if(document.getElementById("explain-box")&&(typeof qs!=="undefined"||typeof examQuestions!=="undefined")){
 const cit=typeof examQuestions!=="undefined";
 const tr=t=>{const e=document.createElement("span");e.textContent=t;if(FR&&window.CQ&&CQ.translateNode)CQ.translateNode(e);return e.textContent};
 const list=()=>cit?examQuestions:qs;
 const cat=()=>typeof BANK!=="undefined"&&typeof curCat!=="undefined"&&BANK[curCat]||{};
 const pic=document.getElementById("bigq")||document.getElementById("flag");
 const card=q=>{const op=q.options||q.o,c=q.answer!==undefined?q.answer:q.a,ids=op.map((_,i)=>i);
  const front=[c].concat(ids.filter(i=>i!==c)),b=cat(),flag=b.flag;
  return{q:flag?tr("Which country has this flag?"):tr(q.q),big:flag?q.q:b.big&&q.icon||"",font:pic?getComputedStyle(pic).fontFamily:"",
   a:front.map(i=>tr(op[i])),order:ids.map(i=>front.indexOf(i)),e:tr(q.explain||q.e||""),src:q,front}};
 const over=()=>{document.body.classList.remove("quiz-live");
  if(cit){clearInterval(timerId);document.getElementById("quiz-screen").style.display="none";document.getElementById("start-screen").style.display="";return}
  const back=window.backToCats||window.backToStart;if(back){back();return}
  ["quiz","quiz-screen"].forEach(i=>{const e=document.getElementById(i);if(e)e.style.display="none"});
  ["start","start-screen"].forEach(i=>{const e=document.getElementById(i);if(e)e.style.display=""});
  if(location.hash)history.replaceState(null,"",location.pathname+location.search)};
 const mark=(cards,first)=>{score=first.filter(g=>g===0).length;
  if(cit){wrongList=[];cards.forEach((x,k)=>{const g=first[k];if(g)wrongList.push({q:x.q,your:x.a[g],correct:x.a[0],explain:x.e})})}};
 let waited=0;
 const ride=()=>{
  /* on a French page the words arrive a moment after the page: wait for them */
  if(FR&&!(window.CQ&&CQ.frReady)&&waited++<30){setTimeout(ride,100);return}
  const cards=list().map(card);let first=[];
  CQRide.open({title:document.title,questions:cards,clock:cit?()=>document.getElementById("timer").textContent:null,
   seen:f=>{first=f},
   done:f=>{mark(cards,f);if(cit){current=examQuestions.length;finishExam(false)}else{cur=qs.length;finish()}},leave:over});
  up=()=>mark(cards,first)};
 let up=null;
 ["startCat","startQuiz","startExam"].forEach(n=>{const f=window[n];if(typeof f==="function")window[n]=function(){const r=f.apply(this,arguments);ride();return r}});
 /* time ran out on the citizenship test: score what was answered */
 if(cit){const f=window.finishExam;window.finishExam=t=>{if(t&&up){up();CQRide.close()}f(t)}}
 /* the browser's Back button leaves the ride as well */
 window.addEventListener("popstate",()=>CQRide.close(),true);
}
})();
