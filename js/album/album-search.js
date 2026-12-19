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
 const paginationTop=document.getElementById("album-search-pagination-top");
 const paginationBottom=document.getElementById("album-search-pagination-bottom");
 if(!panel||!queryInput||!foundCityInput||!foundInput||!starsSelect||!results)return;

 const normalize=value=>String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("pl").trim();
 const mobileQuery=window.matchMedia("(max-width: 750px), (pointer: coarse)");
 let currentPage=1;
 let lastPageSize=mobileQuery.matches?20:30;
 let lastMatches=[];
 let lastCollection=[];

 function getPageSize(){return mobileQuery.matches?20:30;}
 function getFoundCity(sticker){
  return sticker.location??sticker.found_city??sticker.location_city??sticker.city_found??"";
 }
 function clearPagination(){
  [paginationTop,paginationBottom].forEach(nav=>{if(nav){nav.replaceChildren();nav.hidden=true;}});
 }
 function renderPagination(nav,totalPages,pageSize,total){
  if(!nav)return;
  nav.replaceChildren();
  if(totalPages<=1){nav.hidden=true;return;}
  nav.hidden=false;
  const start=(currentPage-1)*pageSize+1;
  const end=Math.min(currentPage*pageSize,total);
  const previous=document.createElement("button");
  previous.type="button";previous.className="album-search-page-button";
  previous.textContent="← POPRZEDNIA";previous.disabled=currentPage===1;
  previous.addEventListener("click",()=>changePage(currentPage-1));
  const status=document.createElement("span");
  status.className="album-search-page-status";
  status.textContent="STRONA "+currentPage+" / "+totalPages+" · "+start+"–"+end+" Z "+total;
  const next=document.createElement("button");
  next.type="button";next.className="album-search-page-button";
  next.textContent="NASTĘPNA →";next.disabled=currentPage===totalPages;
  next.addEventListener("click",()=>changePage(currentPage+1));
  nav.append(previous,status,next);
 }
 function changePage(page){
  const pageSize=getPageSize();
  const totalPages=Math.max(1,Math.ceil(lastMatches.length/pageSize));
  currentPage=Math.max(1,Math.min(page,totalPages));
  renderCurrentPage();
 }
 function renderCurrentPage(){
  const pageSize=getPageSize();
  const total=lastMatches.length;
  const totalPages=Math.max(1,Math.ceil(total/pageSize));
  currentPage=Math.min(currentPage,totalPages);
  results.replaceChildren();
  if(!total){
   clearPagination();
   const empty=document.createElement("p");empty.className="album-search-empty";
   empty.textContent="Nie znaleziono kart spełniających te kryteria.";results.appendChild(empty);
   return;
  }
  const start=(currentPage-1)*pageSize;
  lastMatches.slice(start,start+pageSize).forEach(sticker=>{
   const number=lastCollection.findIndex(item=>String(item.id)===String(sticker.id))+1;
   results.appendChild(createStickerCard(sticker,number));
  });
  renderPagination(paginationTop,totalPages,pageSize,total);
  renderPagination(paginationBottom,totalPages,pageSize,total);
 }
 function renderResults(resetPage=true) {
  const query=normalize(queryInput.value);
  const foundCityQuery=normalize(foundCityInput.value);
  const foundQuery=normalize(foundInput.value);
  const stars=starsSelect.value;
  const shortTerms=[query,foundCityQuery,foundQuery].filter(term=>term&&term.length<2);
  results.replaceChildren();clearPagination();
  if(shortTerms.length) {
   lastMatches=[];lastCollection=[];
   count.textContent="Wpisz co najmniej 2 znaki w każdym używanym polu tekstowym.";
   return;
  }
  const all=getStickers()||[];
  const matches=all.filter(sticker=>{
    if(sticker.owner==="other")return false;
   const originName=getGlobalCountryName(sticker.country);
   const derivedOrigin=sticker.owner==="historic"?(sticker.historical_period||""):sticker.origin||findCity(sticker.country,sticker.plate,sticker.department||"")||"";
   const originSearchable=[sticker.plate,derivedOrigin,sticker.department,sticker.country,originName].map(normalize).join(" ");
   const compactPlate=normalize(sticker.plate).replace(/[\s-]/g,"");
   const compactQuery=query.replace(/[\s-]/g,"");
   if(query&&!originSearchable.includes(query)&&!compactPlate.includes(compactQuery))return false;
   const foundCity=normalize(getFoundCity(sticker));
   if(foundCityQuery&&!foundCity.includes(foundCityQuery))return false;
   if(foundQuery) {
    const code=String(sticker.location_country||"").toUpperCase();
    const selectedCode=resolveGlobalCountryCode(foundInput.value);
    const foundName=getGlobalCountryName(code);
    if(selectedCode ? code!==selectedCode :
      (!code.toLowerCase().includes(foundQuery)&&!normalize(foundName).includes(foundQuery)))return false;
   }
   if(stars==="VIP")return sticker.owner==="special";
   if(stars==="GUEST")return sticker.owner==="guest";
    if(stars==="HISTORIC")return sticker.owner==="historic";
   if(stars) {
    // Filtry gwiazdek dotyczą wyłącznie zwykłych kart kolekcjonerskich.
    // VIP ma osobny filtr, a GUEST używa serduszek zamiast gwiazdek.
    if(sticker.owner==="special"||sticker.owner==="guest"||sticker.owner==="historic")return false;
    if(String(sticker.stars||"")!==stars)return false;
   }
   return true;
  }).sort((a,b)=>String(a.country||"").localeCompare(String(b.country||""))||
   String(a.plate||"").localeCompare(String(b.plate||""),"pl",{numeric:true,sensitivity:"base"}));

  lastMatches=matches;lastCollection=all;
  if(resetPage)currentPage=1;
  if(!query&&!foundCityQuery&&!foundQuery&&!stars) {
   count.textContent="Wpisz co najmniej 2 znaki w wyszukiwarce pochodzenia lub miasta znalezienia albo wybierz filtr.";
   return;
  }
  if(!matches.length) {
   count.textContent="Znaleziono: 0 kart";
   renderCurrentPage();
   return;
  }
  const pageSize=getPageSize();
  const totalPages=Math.ceil(matches.length/pageSize);
  const start=(currentPage-1)*pageSize+1;
  const end=Math.min(currentPage*pageSize,matches.length);
  count.textContent="Znaleziono: "+matches.length+" kart · Wyświetlane "+start+"–"+end+" · "+pageSize+" na stronę";
  renderCurrentPage();
 }
 const filterInputs=[queryInput,foundCityInput,foundInput,starsSelect];
 filterInputs.forEach(input=>{
  const update=()=>renderResults(true);
  input.addEventListener("input",update);
  input.addEventListener("change",update);
  input.addEventListener("search",update);
  input.addEventListener("keyup",update);
  input.addEventListener("compositionend",update);
 });
 if(resetButton)resetButton.addEventListener("click",()=>{
  queryInput.value="";foundCityInput.value="";foundInput.value="";starsSelect.value="";
  renderResults(true);queryInput.focus();
 });
 panel.addEventListener("toggle",()=>{if(panel.open)queryInput.focus({preventScroll:true});});
 const handlePageSizeChange=()=>{
  const nextPageSize=getPageSize();
  if(nextPageSize!==lastPageSize){lastPageSize=nextPageSize;currentPage=1;renderResults(false);}
 };
 if(typeof mobileQuery.addEventListener==="function")mobileQuery.addEventListener("change",handlePageSizeChange);
 else if(typeof mobileQuery.addListener==="function")mobileQuery.addListener(handlePageSizeChange);
 window.addEventListener("resize",handlePageSizeChange,{passive:true});
 renderResults();
}
