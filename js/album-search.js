/* ALBUM TABLIC — WYSZUKIWARKA KOLEKCJI */
function initializeAlbumSearch() {
 const panel=document.getElementById("album-search-panel");
 const queryInput=document.getElementById("album-search-query");
 const foundCityInput=document.getElementById("album-search-found-city");
 const foundInput=document.getElementById("album-search-found-country");
 const starsSelect=document.getElementById("album-search-stars");
 const resetButton=document.getElementById("album-search-reset");
 const results=document.getElementById("album-search-results");
 const count=document.getElementById("album-search-count");
 if(!panel||!queryInput||!foundCityInput||!foundInput||!starsSelect||!results)return;

 const normalize=value=>String(value||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLocaleLowerCase("pl").trim();

 function renderResults() {
  const query=normalize(queryInput.value);
  const foundCityQuery=normalize(foundCityInput.value);
  const foundQuery=normalize(foundInput.value);
  const stars=starsSelect.value;
  const shortTerms=[query,foundCityQuery,foundQuery].filter(term=>term&&term.length<2);
  results.replaceChildren();
  if(shortTerms.length) {
   count.textContent="Wpisz co najmniej 2 znaki w każdym używanym polu tekstowym.";
   return;
  }
  const all=getStickers();
  const matches=all.filter(sticker=>{
   const originName=getGlobalCountryName(sticker.country);
   const derivedOrigin=sticker.origin||findCity(sticker.country,sticker.plate,sticker.department||"")||"";
   const originSearchable=[sticker.plate,derivedOrigin,sticker.department,sticker.country,originName].map(normalize).join(" ");
   const compactPlate=normalize(sticker.plate).replace(/[\\s-]/g,"");
   const compactQuery=query.replace(/[\\s-]/g,"");
   if(query&&!originSearchable.includes(query)&&!compactPlate.includes(compactQuery))return false;
   if(foundCityQuery&&!normalize(sticker.location).includes(foundCityQuery))return false;
   if(foundQuery) {
    const code=String(sticker.location_country||"").toUpperCase();
    const selectedCode=resolveGlobalCountryCode(foundInput.value);
    const foundName=getGlobalCountryName(code);
    if(selectedCode ? code!==selectedCode :
      (!code.toLowerCase().includes(foundQuery)&&!normalize(foundName).includes(foundQuery)))return false;
   }
   if(stars&&String(sticker.stars||"")!==stars)return false;
   return true;
  }).sort((a,b)=>String(a.country||"").localeCompare(String(b.country||""))||
   String(a.plate||"").localeCompare(String(b.plate||""),"pl",{numeric:true,sensitivity:"base"}));

  if(!query&&!foundCityQuery&&!foundQuery&&!stars) {
   count.textContent="Wpisz co najmniej 2 znaki w wyszukiwarce pochodzenia lub miasta znalezienia albo wybierz filtr.";
   return;
  }
  count.textContent="Znaleziono: "+matches.length+(matches.length===1?" karta":" kart");
  if(!matches.length) {
   const empty=document.createElement("p");empty.className="album-search-empty";
   empty.textContent="Nie znaleziono kart spełniających te kryteria.";results.appendChild(empty);return;
  }
  matches.forEach(sticker=>{
   const number=all.findIndex(item=>String(item.id)===String(sticker.id))+1;
   results.appendChild(createStickerCard(sticker,number));
  });
 }
 [queryInput,foundCityInput,foundInput,starsSelect].forEach(input=>{
  input.addEventListener("input",renderResults);input.addEventListener("change",renderResults);
 });
 if(resetButton)resetButton.addEventListener("click",()=>{
  queryInput.value="";foundCityInput.value="";foundInput.value="";starsSelect.value="";renderResults();queryInput.focus();
 });
 panel.addEventListener("toggle",()=>{if(panel.open)queryInput.focus({preventScroll:true});});
 renderResults();
}
