/* ALBUM TABLIC — GLOBALNA BAZA PAŃSTW
   Lista formularzy jest niezależna od europejskiego spisu treści. */
const GLOBAL_COUNTRY_CODES = ["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW","XK"];
const GLOBAL_COUNTRY_NAMES = {
 GB:"Wielka Brytania",NL:"Holandia",US:"Stany Zjednoczone",
 KR:"Korea Południowa",KP:"Korea Północna",CI:"Wybrzeże Kości Słoniowej",
 CZ:"Czechy",MD:"Mołdawia",MK:"Macedonia Północna",BO:"Boliwia",
 BN:"Brunei",CD:"Demokratyczna Republika Konga",CG:"Kongo",
 LA:"Laos",PS:"Palestyna",VA:"Watykan",XK:"Kosowo",VN:"Wietnam",UZ:"Uzbekistan"
};
const globalCountryDisplayNames = new Intl.DisplayNames(["pl"], {type:"region"});

function getGlobalCountryName(code) {
 const key=String(code||"").trim().toUpperCase();
 if(!key)return "";
 if(GLOBAL_COUNTRY_NAMES[key])return GLOBAL_COUNTRY_NAMES[key];
 try { const name=globalCountryDisplayNames.of(key); return name&&name!==key?name:key; }
 catch(error){return key;}
}
function getGlobalCountryFlag(code) {
 const key=String(code||"").trim().toUpperCase();
 if(key==="XK")return "🇽🇰";
 if(!/^[A-Z]{2}$/.test(key))return "🌍";
 return String.fromCodePoint(...Array.from(key,ch=>127397+ch.charCodeAt(0)));
}
function getGlobalCountryLabel(code) {
 const key=String(code||"").trim().toUpperCase();
 return key ? getGlobalCountryFlag(key)+" "+getGlobalCountryName(key)+" ("+key+")" : "";
}
function resolveGlobalCountryCode(value) {
 const raw=String(value||"").trim();
 if(!raw)return "";
 const upper=raw.toUpperCase();
 const suffix=upper.match(/\(([A-Z]{2})\)\s*$/);
 if(suffix&&GLOBAL_COUNTRY_CODES.includes(suffix[1]))return suffix[1];
 if(GLOBAL_COUNTRY_CODES.includes(upper))return upper;
 const normalized=raw.replace(/[\u{1F1E6}-\u{1F1FF}]/gu,"")
  .replace(/\s*\([A-Z]{2}\)\s*$/i,"").trim().toLocaleLowerCase("pl");
 return GLOBAL_COUNTRY_CODES.find(code=>getGlobalCountryName(code).toLocaleLowerCase("pl")===normalized)||"";
}
function setGlobalCountryPickerValue(selectId,code) {
 const select=document.getElementById(selectId);
 if(!select)return;
 const key=String(code||"").trim().toUpperCase();
 const input=document.getElementById(selectId+"-search");
 select.value=key;
 if(input)input.value=key?getGlobalCountryLabel(key):"";
}
function initializeGlobalCountryPickers() {
 const datalist=document.getElementById("global-country-options");
 if(!datalist)return;
 const countries=GLOBAL_COUNTRY_CODES.map(code=>({code,name:getGlobalCountryName(code),label:getGlobalCountryLabel(code)}))
  .sort((a,b)=>a.name.localeCompare(b.name,"pl"));
 datalist.replaceChildren();
 countries.forEach(country=>{const option=document.createElement("option");option.value=country.label;datalist.appendChild(option);});
 ["sticker-country","sticker-location-country"].forEach(selectId=>{
  const select=document.getElementById(selectId);
  const input=document.getElementById(selectId+"-search");
  const list=document.getElementById(selectId+"-search-options");
  if(!select||!input||!list)return;
  select.replaceChildren();
  const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="— WYBIERZ KRAJ —";select.appendChild(placeholder);
  countries.forEach(country=>{const option=document.createElement("option");option.value=country.code;option.textContent=country.label;select.appendChild(option);});
  select.hidden=true;select.required=false;select.tabIndex=-1;select.setAttribute("aria-hidden","true");
  let activeIndex=-1;
  let visibleCountries=[];
  const normalize=value=>String(value||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLocaleLowerCase("pl").trim();
  const close=()=>{list.hidden=true;input.setAttribute("aria-expanded","false");activeIndex=-1;};
  const choose=country=>{
   input.value=country.label;select.value=country.code;
   input.setCustomValidity("");
   select.dispatchEvent(new Event("change",{bubbles:true}));
   close();
  };
  const render=()=>{
   const query=normalize(input.value);
   const current=resolveGlobalCountryCode(input.value);
   if(current){select.value=current;input.setCustomValidity("");}
   else {select.value="";input.setCustomValidity(input.value.trim()?"Wybierz państwo z listy podpowiedzi.":"");}
   visibleCountries=query?countries.filter(country=>normalize(country.name).includes(query)||country.code.toLowerCase().includes(query)).slice(0,12):countries.slice(0,12);
   list.replaceChildren();activeIndex=-1;
   visibleCountries.forEach((country,index)=>{
    const option=document.createElement("button");
    option.type="button";option.className="global-country-suggestion";option.id=selectId+"-option-"+index;
    option.setAttribute("role","option");option.textContent=country.label;
    option.addEventListener("mousedown",event=>event.preventDefault());
    option.addEventListener("click",()=>choose(country));
    list.appendChild(option);
   });
   const show=Boolean(query)&&visibleCountries.length>0;
   list.hidden=!show;input.setAttribute("aria-expanded",String(show));
  };
  input.addEventListener("input",render);
  input.addEventListener("focus",()=>{if(input.value.trim())render();});
  input.addEventListener("keydown",event=>{
   if(list.hidden)return;
   if(event.key==="ArrowDown"||event.key==="ArrowUp"){
    event.preventDefault();activeIndex=(activeIndex+(event.key==="ArrowDown"?1:-1)+visibleCountries.length)%visibleCountries.length;
    Array.from(list.children).forEach((item,index)=>item.classList.toggle("is-active",index===activeIndex));
    return;
   }
   if(event.key==="Enter"&&activeIndex>=0){event.preventDefault();choose(visibleCountries[activeIndex]);}
   if(event.key==="Escape")close();
  });
  input.addEventListener("blur",()=>{setTimeout(()=>{close();renderValidity();},120);});
  function renderValidity(){
   const code=resolveGlobalCountryCode(input.value);select.value=code;
   input.setCustomValidity(input.value.trim()&&!code?"Wybierz państwo z listy podpowiedzi.":"");
  }
  input.addEventListener("change",renderValidity);
  if(select.value)input.value=getGlobalCountryLabel(select.value);
 });
}
