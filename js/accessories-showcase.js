import {controls,gamepad} from './showcase/interaction.js';

const copy = {
  ru: {
    title:'Аксессуары', categories:'Категории', all:'Все', list:'Список', stage:'Стеллаж с аксессуарами',
    devices:'Модель контроллера', any:'Все устройства', prev:'Предыдущий товар', next:'Следующий товар',
    back:'К витрине', flip:'Перевернуть', reset:'Сбросить ракурс', unpack:'Снять упаковку', pack:'Вернуть упаковку', link:'К товару', buy:'Где купить',
    loading:'Загрузка каталога…', assets:'Загрузка ресурсов 3D…', building:'Сборка витрины…',
    rendering:'Подготовка первого кадра…', error:'Не удалось загрузить каталог.', retry:'Повторить', fallback:'Режим 2D',
    hint:'ЛКМ — вращение · ПКМ или Shift + ЛКМ — сдвиг · Клик, затем колесо — масштаб · ← → и Enter — выбор',
    touch:'Включите «Обзор» для вращения. Два пальца — сдвиг и масштаб. Смахните без режима для смены секции.',
    inspect:'Тяните для вращения · Колесо — масштаб · Клик или Esc — к витрине',
    pinch:'Тяните для вращения · Два пальца — масштаб · Касание — к витрине', flat:'Выберите товар на стойке',
    pad:'Крестовина — выбор · A — осмотр · B — назад · RS — вращение · LT RT — масштаб',
    description:'Интерактивная витрина аксессуаров Gamepad Hub.', fit:'Совместимость',
    help:'Управление', orbit:'Обзор', market:'Яндекс Маркет', variants:'Варианты',
    groups:{sticks:'Стики',caps:'Накладки',grips:'Грипсы',power:'Питание',docks:'Док-станции',cases:'Кейсы',other:'Прочее'},
    fields:{type:'Тип',mount:'Крепление',controllers:'Модели',diameterMm:'Диаметр, мм',heightMm:'Высота, мм',
      addedHeightMm:'Прирост, мм',surface:'Поверхность',material:'Материал',hardness:'Жёсткость',quantity:'В комплекте',left:'Левый',right:'Правый'}
  },
  en: {
    title:'Accessories', categories:'Categories', all:'All', list:'Product list', stage:'Accessory rack',
    devices:'Controller model', any:'All devices', prev:'Previous product', next:'Next product',
    back:'Back to rack', flip:'Flip over', reset:'Reset view', unpack:'Unpack', pack:'Repack', link:'View product', buy:'Where to buy',
    loading:'Loading catalog…', assets:'Loading 3D assets…', building:'Building the showcase…',
    rendering:'Preparing the first frame…', error:'Could not load the catalog.', retry:'Retry', fallback:'2D mode',
    hint:'Drag to orbit · Right drag or Shift + drag to pan · Click then scroll to zoom · ← → and Enter to select',
    touch:'Enable Orbit to rotate. Use two fingers to pan and zoom. Swipe when Orbit is off to switch bays.',
    inspect:'Drag to rotate · Wheel to zoom · Click or Esc to return', pinch:'Drag to rotate · Pinch to zoom · Tap to return', flat:'Select a product on the rack',
    pad:'D-pad to select · A to inspect · B to return · RS to rotate · LT RT to zoom',
    description:'Interactive Gamepad Hub accessory showcase.', fit:'Compatibility',
    help:'Controls', orbit:'Orbit', market:'Yandex Market', variants:'Variants',
    groups:{sticks:'Sticks',caps:'Caps',grips:'Grips',power:'Power',docks:'Docks',cases:'Cases',other:'Other'},
    fields:{type:'Type',mount:'Mount',controllers:'Models',diameterMm:'Diameter, mm',heightMm:'Height, mm',
      addedHeightMm:'Extra height, mm',surface:'Surface',material:'Material',hardness:'Hardness',quantity:'Quantity',left:'Left',right:'Right'}
  }
};

const catalogCopy = {
  ru:{
    filters:'Фильтры', maker:'Марка контроллера', mount:'Тип крепления', stickFilters:'Параметры стика',
    height:'Прирост высоты, мм', diameter:'Диаметр поверхности, мм', profile:'Профиль', clearFilters:'Сбросить фильтры',
    empty:'Нет товаров с такими параметрами.', matches:'Подходящих позиций:', source:'Источники', checked:'Проверено',
    unverified:'Модель не идентифицирована. Характеристики и цена не подтверждены.',
    noOffers:'— цена не подтверждена.', colors:'Цвета', pay:'с Яндекс Пэй', regular:'без Ozon Карты',
    fields:{sku:'Артикул',fitDiameterMm:'Посадочный диаметр, мм',leftHeightMm:'Высота левой, мм',
      rightHeightMm:'Высота правой, мм',batteryHoursMax:'До, ч работы',chargeHoursUnder:'Зарядка менее, ч',
      capacityMah:'Ёмкость, мА·ч',chargeHours:'Зарядка около, ч',capacitySlots:'Мест для контроллеров',
      interiorMm:'Внутренние размеры, мм',rearButtons:'Задние кнопки',texture:'Текстура',fitNote:'Ограничение'},
    terms:{clipOn:'Защёлки поверх шляпки',replacementBase:'Смена базы с разборкой',
      stretchFit:'Натяжная накладка',replacementCap:'Смена шляпки',stickBase:'Вокруг основания стика',
      stickRim:'По краю шляпки',bodyCover:'Чехол на корпус',adhesive:'Клеевой слой',moduleBay:'Отсек сменного модуля',
      internal:'Внутренний монтаж',overlay:'Насадка поверх штатной шляпки',replacement:'Сменная шляпка',
      module:'Аналоговый модуль',concave:'Вогнутый',convex:'Выпуклый',flat:'Плоский',hybrid:'Комбинированный'}
  },
  en:{
    filters:'Filters', maker:'Controller manufacturer', mount:'Mount type', stickFilters:'Stick dimensions and profile',
    height:'Added height, mm', diameter:'Surface diameter, mm', profile:'Profile', clearFilters:'Clear filters',
    empty:'No products match these filters.', matches:'Matching products:', source:'Sources', checked:'Checked',
    unverified:'Exact model not identified. Specifications and price are unverified.',
    noOffers:'— price not verified.', colors:'Colors', pay:'with Yandex Pay', regular:'without an Ozon Card',
    fields:{sku:'Part number',fitDiameterMm:'Fit diameter, mm',leftHeightMm:'Left height, mm',
      rightHeightMm:'Right height, mm',batteryHoursMax:'Up to, hours per charge',chargeHoursUnder:'Charges in under, hours',
      capacityMah:'Capacity, mAh',chargeHours:'Charging time, approx. hours',capacitySlots:'Controller slots',
      interiorMm:'Interior dimensions, mm',rearButtons:'Rear buttons',texture:'Texture',fitNote:'Fit restriction'},
    terms:{clipOn:'Clip over stock cap',replacementBase:'Replacement base (disassembly required)',
      stretchFit:'Stretch over stock cap',replacementCap:'Direct cap replacement',stickBase:'Around the stick base',
      stickRim:'Around the cap rim',bodyCover:'Controller skin',adhesive:'Adhesive backing',moduleBay:'Swap-in module bay',
      internal:'Internal installation',overlay:'Overlay for stock cap',replacement:'Replacement cap',
      module:'Analog module',concave:'Concave',convex:'Convex',flat:'Flat',hybrid:'Hybrid'}
  }
};
for(const locale of ['ru','en']){
  const {fields,...labels}=catalogCopy[locale];
  Object.assign(copy[locale],labels,{fields:{...copy[locale].fields,...fields}});
}
const main=document.querySelector('.showcase-main');
const $=s=>main.querySelector(s);
const viewport=$('.rack-viewport'), stage=$('.rack-stage'), panel=$('.rack-panel');
const toggle=$('.rack-list-toggle'), list=$('#rack-list'), tip=$('.rack-tip');
const button=name=>$('[data-action="'+name+'"]');
const device=$('.rack-device'), hint=$('#rack-hint');
const state={phase:'overview',selected:null};
const abort=new AbortController();
const touch=matchMedia('(pointer:coarse)');
let lang=window.GH_LANG || 'ru';
let catalog, items=[], filtered=[], current, preview, platform='', category='', scene, unpacked=false;
let initializing=false, disposed=false, ready=false;
const t=key=>copy[lang][key];
const local=value=>value?.[lang] ?? value;
const term=value=>t('terms')[value] || value;
const numbers=()=>new Intl.NumberFormat(lang==='ru'?'ru-RU':'en-US');
const price=offer=>offer?.price==null?'':new Intl.NumberFormat(lang,{style:'currency',currency:offer.currency,maximumFractionDigits:0}).format(offer.price);
const checked=date=>new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(date));
const devices=item=>(item.compatibility || []).filter(device=>typeof device==='object');
const stickCategory=()=>['sticks','caps'].includes(category);
const filterPanel=$('#rack-filters'), filterToggle=$('.rack-filter-toggle');
const extraFilters={maker:'',mount:'',height:'',diameter:'',profile:''};

function configurations(item){
  const specs=item.specifications || {};
  const variants=(item.variants||[]).filter(variant=>!platform || !variant.compatibility ||
    variant.compatibility.some(controller=>controller.model===platform));
  return variants.length?variants.map(variant=>({...specs,...variant.specifications})):[specs];
}
function matchesSpecs(item){
  const {mount,height,diameter,profile}=extraFilters;
  return configurations(item).some(spec=>
    (!mount || spec.mount===mount) &&
    (!stickCategory() || (
      (!height || spec.addedHeightMm===Number(height)) &&
      (!diameter || spec.diameterMm===Number(diameter)) &&
      (!profile || spec.surface?.includes(profile))
    ))
  );
}
function productMatches(item){
  return (!category || item.category===category) &&
    (!(platform || extraFilters.maker) || devices(item).some(controller=>
      (!platform || controller.model===platform) &&
      (!extraFilters.maker || controller.manufacturer===extraFilters.maker))) &&
    matchesSpecs(item);
}

function describe(){
  const item=preview || state.selected || current;
  const flat=viewport.dataset.mode==='flat';
  const inspect=state.phase==='inspecting';
  const mobile=touch.matches || !matchMedia('(min-width: 768px)').matches;
  const pad=main.matches(':focus-within') && gamepad();
  $('#rack-hint').textContent=t(flat?'flat':pad?'pad':inspect?(mobile?'pinch':'inspect'):(mobile?'touch':'hint'));
  for(const entry of list.querySelectorAll('button[data-id]')) {
    entry.setAttribute('aria-current',String(entry.dataset.id===item?.id));
  }
  main.querySelectorAll('.rack-spot').forEach(el=>{
    el.setAttribute('aria-pressed',String(state.selected?.id===el.dataset.id));
    el.disabled=!filtered.some(i=>i.id===el.dataset.id);
  });
  for(const el of $('.rack-categories').children) el.setAttribute('aria-pressed',String(el.dataset.category===category));
  if(preview) tip.textContent=preview[lang].title;
}
function details(){
  const item=state.selected;
  if(!item) return;
  const data=item[lang];
  $('#rack-product').textContent=data.title;
  const photo=$('.rack-reference');
  photo.hidden=!item.display.photo;
  if(!photo.hidden){
    photo.href=item.display.photo;
    photo.firstElementChild.src=photo.href;
    photo.firstElementChild.alt=data.title;
  }
  $('.rack-summary').textContent=item.unverified?t('unverified'):data.summary;
  $('.rack-fit').textContent=devices(item).length?
    t('fit')+': '+devices(item).map(controller=>controller.model).join(', '):'';
  const specs=$('.rack-specs');
  specs.replaceChildren();
  function field(key,value){
    const valueText=local(value);
    if(valueText==null || valueText==='') return;
    const row=document.createElement('div'),dd=document.createElement('dd');
    const dt=document.createElement('dt');
    dt.textContent=key;
    if(Array.isArray(valueText)){
      const separator=key===t('fields').interiorMm?' × ':', ';
      dd.textContent=valueText.map(v=>typeof v==='number'?numbers().format(v):term(local(v))).join(separator);
    }else dd.textContent=typeof valueText==='number'?numbers().format(valueText):term(valueText);
    row.append(dt,dd);
    specs.append(row);
  }
  for(const [key,value] of Object.entries(item.specifications||{})) field(t('fields')[key] || key,value);
  if(item.colors?.length) field(t('colors'),item.colors);
  for(const variant of item.variants||[]){
    const extra=variant.specifications?.addedHeightMm;
    field(t('variants'),extra==null?variant.name:variant.name+' · +'+numbers().format(extra)+(lang==='ru'?' мм':' mm'));
  }
  for(const {model,leftHeightMm,rightHeightMm} of item.controllerSpecifications||[]){
    field(model+' · '+t('fields').leftHeightMm,leftHeightMm);
    field(model+' · '+t('fields').rightHeightMm,rightHeightMm);
  }
  specs.hidden=!specs.childElementCount;

  const sources=$('.rack-sources');
  sources.replaceChildren();
  sources.hidden=!item.sources?.length;
  for(const source of item.sources||[]){
    const a=document.createElement('a');
    a.href=source.url;a.target='_blank';a.rel='noopener';
    a.textContent=t('source')+' · '+a.hostname.replace(/^www\./,'')+' ↗';
    a.title=t('checked')+': '+checked(source.verifiedAt);
    sources.append(a);
  }

  const shops=$('.rack-shops');
  shops.replaceChildren();
  const buy=$('.rack-buy');
  button('flip').hidden=!scene;
  const names={ozon:'Ozon',wildberries:'Wildberries',yandex:t('market')};
  let hasGap=false;
  buy.hidden=item.category==='cars';
  if(!buy.hidden) for(const [store,name] of Object.entries(names)){
    const offer=item.marketplaces?.find(entry=>entry.store===store && entry.verifiedAt && entry.url &&
      (!entry.models || devices(item).some(d=>entry.models.includes(d.model) &&
        (!platform || d.model===platform) && (!extraFilters.maker || d.manufacturer===extraFilters.maker))));
    const row=document.createElement('li');
    const key=document.createElement(offer?'a':'span');
    key.textContent=name+(offer?' ↗':'');
    const amount=document.createElement(offer?.price!=null?'strong':'span');
    amount.textContent=price(offer)||'—';
    hasGap ||= offer?.price==null;
    row.append(key,amount);
    if(offer){
      key.href=offer.url;key.target='_blank';key.rel='noopener';
      const date=document.createElement('small');
      date.textContent=[offer.sku,offer.models?.join(' / '),offer.condition && t(offer.condition),
        t('checked')+': '+checked(offer.verifiedAt)].filter(Boolean).join(' · ');
      row.append(date);
    }
    shops.append(row);
  }
  $('.rack-price-note').hidden=!hasGap;
  button('unpack').hidden=!scene?.packaged;
  button('unpack').textContent=t(unpacked?'pack':'unpack');
}
function makeButton(text,key,value){
  const el=document.createElement('button');
  el.type='button';el.textContent=text;el.dataset[key]=value;
  return el;
}
function buildMenus(){
  const bar=$('.rack-categories');
  const focused=bar.contains(document.activeElement);
  const categories=Object.entries(t('groups')).filter(([id])=>items.some(item=>item.category===id));
  if(scene && catalog.rack.decor) categories.push(['cars','Hot Wheels']);
  categories.unshift(['',t('all')]);
  bar.replaceChildren(...categories.map(([id,value])=>makeButton(value,'category',id)));
  const active=bar.querySelector('[data-category="'+category+'"]');
  if(active){
    if(focused) active.focus({preventScroll:true});
    const offset=active.getBoundingClientRect().left-bar.getBoundingClientRect().left;
    if(offset<0 || offset+active.offsetWidth>bar.clientWidth) bar.scrollLeft+=offset-8;
  }
  function options(select,values,label,selected,format=value=>value){
    select.replaceChildren(new Option(label,''),...values.map(value=>new Option(format(value),value)));
    select.value=selected;
  }
  const inCategory=items.filter(item=>!category||item.category===category);
  const supported=inCategory.flatMap(devices);
  const values=(all,selected)=>[...new Set([...all,...(selected?[selected]:[])])];
  const control=name=>filterPanel.querySelector('[data-filter="'+name+'"]');
  options(control('maker'),values(supported.map(d=>d.manufacturer),extraFilters.maker),t('all'),extraFilters.maker);
  const models=supported.filter(d=>!extraFilters.maker||d.manufacturer===extraFilters.maker).map(d=>d.model);
  options(device,values(models,platform),t('any'),platform);
  const specs=inCategory.flatMap(configurations);
  options(control('mount'),values(specs.map(s=>s.mount).filter(Boolean),extraFilters.mount),t('all'),extraFilters.mount,term);
  const heightValues=specs.map(s=>s.addedHeightMm).filter(Number.isFinite).sort((a,b)=>a-b).map(String);
  options(control('height'),values(heightValues,extraFilters.height),t('all'),extraFilters.height,v=>numbers().format(Number(v)));
  options(control('profile'),values(specs.flatMap(s=>s.surface||[]),extraFilters.profile),t('all'),extraFilters.profile,term);
  control('diameter').value=extraFilters.diameter;
  $('.rack-stick-filters').hidden=!stickCategory();
  $('.rack-results').textContent=filtered.length?t('matches')+' '+filtered.length:t('empty');
  list.replaceChildren(...filtered.map(item=>{
    const entry=document.createElement('li');
    entry.append(makeButton(item[lang].title,'id',item.id));
    return entry;
  }));
  if(!filtered.length){
    const empty=document.createElement('li');
    empty.textContent=t('empty');
    list.append(empty);
  }
}
function translate(){
  document.title=t('title')+' — Gamepad Hub';
  document.querySelector('meta[name="description"]').content=t('description');
  main.querySelectorAll('[data-label]').forEach(el=>el.textContent=t(el.dataset.label));
  main.querySelectorAll('[data-aria]').forEach(el=>{
    el.setAttribute('aria-label',t(el.dataset.aria));
    if(el.tagName==='BUTTON') el.title=t(el.dataset.aria);
  });
  scene?.language(lang);
  if(!items.length) return;
  buildMenus();
  main.querySelectorAll('.rack-spot').forEach(el=>el.setAttribute('aria-label',items.find(item=>item.id===el.dataset.id)[lang].title));
  describe();details();
}
function menu(open){
  list.hidden=!open; toggle.setAttribute('aria-expanded',String(open));
  if(open) list.querySelector('[aria-current=true]')?.focus({preventScroll:true});
}
function change(phase,item){
  if(phase===state.phase && item===state.selected) return;
  if(item!==state.selected) unpacked=false;
  state.phase=viewport.dataset.state=phase;
  state.selected=item;
  if(item && phase!=='returning') current=item;
  if(phase!=='inspecting' && panel.contains(document.activeElement)) stage.focus({preventScroll:true});
  panel.hidden=phase!=='inspecting';
  if(!panel.hidden){$('.rack-panel-body').scrollTop=0;details();}
  describe();
}
function showTip(item){
  preview=item;tip.hidden=!item;
  stage.classList.toggle('has-target',!!item);
  if(!state.selected) viewport.dataset.state=item?'hover':'overview';
  describe();
}
function readItemId(){
  return new URL(location.href).searchParams.get('item');
}
function writeItem(item,replace=false){
  const url=new URL(location.href);
  if(url.searchParams.get('item')===(item?.id ?? null)) return;
  if(item) url.searchParams.set('item',item.id);
  else url.searchParams.delete('item');
  history[replace?'replaceState':'pushState'](history.state,'',url);
}
function restoreItem(){
  if(!ready) return;
  const id=readItemId();
  const item=items.find(entry=>entry.id===id);
  if(!item){
    if(id!==null) writeItem(null,true);
    if(state.selected) navigate(0,undefined,false);
    return;
  }
  if(!filtered.includes(item)){
    for(const key of Object.keys(extraFilters)) extraFilters[key]='';
    filter('','',false);
  }
  choose(item,undefined,false);
}

function filter(key,system,updateUrl=true){
  if(category!==key){
    extraFilters.height='';extraFilters.diameter='';extraFilters.profile='';
  }
  category=key;platform=system;
  filtered=items.filter(productMatches);
  if(!filtered.includes(current)) current=filtered[0];
  const requested=updateUrl && readItemId();
  if((requested && !filtered.some(item=>item.id===requested)) ||
     (!requested && state.selected && !filtered.includes(state.selected))) {
    if(updateUrl) writeItem(null);
    if(scene) scene.back();
    else change('overview',null);
  }
  scene?.filter(filtered);
  if(state.selected && filtered.includes(state.selected)) details();
  buildMenus();describe();
}
function navigate(side=0,id,updateUrl=true){
  if(updateUrl && state.selected) writeItem(null);
  menu(false);showTip(null);
  if(scene){
    if(state.selected) scene.back();
    scene.navigate(side,id);
  } else {
    change('overview',null);
    stage.style.setProperty('--flat-zoom',id?'1.3':'1');
    if(id && current) flatOrigin(current);
  }
  describe();
}
function flatOrigin(item){
  stage.style.setProperty('--x',Number.isFinite(item.x)?item.x+item.w/2+'%':'50%');
  stage.style.setProperty('--y',Number.isFinite(item.y)?item.y+item.h/2+'%':'50%');
}
function choose(item=current,slot,updateUrl=true){
  if(!item) return;
  menu(false);
  showFilters(false);
  if(!hint.hidden) showHelp(false);
  if(!filtered.includes(item)) return;
  if(updateUrl) writeItem(item);
  current=item;
  showTip(null);
  stage.focus({preventScroll:true});
  if(scene) scene.select(item.id,slot);
  else {
    flatOrigin(item);
    stage.style.setProperty('--flat-zoom',Number.isFinite(item.x)?'1.14':'1');
    change('inspecting',item);
  }
}
function step(n){
  if(!current) return;
  current=filtered[(filtered.indexOf(current)+n+filtered.length)%filtered.length];
  if(state.selected) choose(current);
  else navigate(0,current.id);
}
function back(){
  if(!filterPanel.hidden){showFilters(false);filterToggle.focus();return;}
  if(!list.hidden){menu(false);toggle.focus();return;}
  if(!hint.hidden){showHelp(false);return;}
  if(scene && state.selected){writeItem(null);scene.back();}
  else navigate();
  stage.focus({preventScroll:true});
}
function progress(key){
  const status=$('.rack-status p');
  status.dataset.label=key;
  status.textContent=t(key);
}
function fallback(error){
  if(disposed) return;
  if(error) console.warn('3D:',error);
  scene?.dispose();scene=null;
  items=catalog.items;
  filter(category==='cars'?'':category,platform,false);
  viewport.dataset.mode='flat';
  change('overview',null);
  showTip(null);
  const frame=document.createElement('div'),image=new Image();
  frame.className='rack-photo';image.alt='';image.src=catalog.image;frame.append(image);
  items.filter(item=>[item.x,item.y,item.w,item.h].every(Number.isFinite)).forEach(item=>{
    const spot=makeButton(String(items.indexOf(item)+1),'id',item.id);
    spot.className='rack-spot';spot.setAttribute('aria-label',item[lang].title);
    Object.assign(spot.style,{left:item.x+'%',top:item.y+'%',width:item.w+'%',height:item.h+'%'});
    frame.append(spot);
  });
  stage.replaceChildren(frame);
  $('.rack-status').hidden=false;
  progress('fallback');
  navigate(0,undefined,false);
  restoreItem();
}
const actions={
  hover(x,y,mouse){
    scene?.pointAt(x,y,mouse);
    if(preview){
      tip.style.left=Math.max(8,Math.min(x*stage.clientWidth+14,stage.clientWidth-tip.offsetWidth-8))+'px';
      tip.style.top=Math.max(48,y*stage.clientHeight-46)+'px';
    }
  },
  tap(x,y){
    if(state.selected || !filterPanel.hidden || !list.hidden || !hint.hidden) return back();
    const slot=scene?.hit(x,y);
    if(slot) choose(slot.item,slot);
    return !!slot;
  },
  rotate:(x,y)=>scene?.rotate(x,y),
  pan:(x,y)=>scene?.pan(x,y),
  zoom:f=>scene?.magnify(f),
  reset:()=>navigate(),
  section:side=>{if(scene) navigate(side);},
  choose,step,back
};
function showHelp(open){
  hint.hidden=!open;
  button('help').setAttribute('aria-expanded',String(open));
  describe();
}
function showFilters(open){
  filterPanel.hidden=!open;
  filterToggle.setAttribute('aria-expanded',String(open));
  if(open) menu(false);
}
function click(e){
  const el=e.target.closest('button');
  if(!scene && state.selected && stage.contains(e.target) && (!el || el.dataset.id===state.selected.id)) return back();
  if(!el || !items.length) return;
  if(el===toggle){showFilters(false);menu(list.hidden);return;}
  if(el===filterToggle){showFilters(filterPanel.hidden);return;}
  menu(false);
  if(el.dataset.id) return choose(items.find(item=>item.id===el.dataset.id));
  if(el.hasAttribute('data-category')){
    if(el.dataset.category==='cars'){
      for(const key of Object.keys(extraFilters)) extraFilters[key]='';
      filter('cars','');
      showFilters(false);
    }else filter(el.dataset.category,platform);
    return;
  }
  switch(el.dataset.action){
    case 'clear-filters':
      for(const key of Object.keys(extraFilters)) extraFilters[key]='';
      filter(category,'');
      break;
    case 'prev': step(-1); break;
    case 'next': step(1); break;
    case 'close': showFilters(false);showHelp(false);back();break;
    case 'flip': scene.flip();break;
    case 'reset': state.selected?scene?.reset():navigate();break;
    case 'orbit':
      viewport.dataset.orbit=String(viewport.dataset.orbit!=='true');
      el.setAttribute('aria-pressed',viewport.dataset.orbit);
      break;
    case 'help': showHelp(hint.hidden); break;
    case 'unpack': unpacked=!unpacked;scene.pack(unpacked);details();break;
  }
}

async function start(){
  if(initializing || disposed) return;
  initializing=true;
  lazy.disconnect();
  $('.rack-retry').hidden=true;
  progress('loading');
  const sceneModule=import('./showcase/scene.js');
  sceneModule.catch(()=>{}); // The catalog can fail before the module is awaited.
  try{
    const response=await fetch('data/accessories-showcase.json',{signal:abort.signal});
    if(!response.ok) throw new Error(response.status);
    catalog=await response.json();
    if(!catalog.items?.length) throw new Error('Empty catalog');
  }catch(error){
    if(disposed) return;
    initializing=false;
    progress('error');
    $('.rack-retry').hidden=false;
    return;
  }
  try{
    progress('assets');
    const {createScene}=await sceneModule;
    const cars=catalog.rack.decor ? catalog.rack.slots.filter(s=>s.decor==='car').map(seat=>{
      const {id,model,number,color,sku}=seat;
      const title='Hot Wheels · '+model;
      return {id,model,category:'cars',brand:'Hot Wheels',number,
        specifications:{sku},sources:[{url:'https://catalog.hwcollectorsnews.com/seriesdefinitions/details/2219',verifiedAt:'2026-12-31'}],
        ru:{title,summary:'Коллекционная модель серии Japan Historics 5 · '+number+'/5.'},
        en:{title,summary:'Japan Historics 5 collectible · '+number+'/5.'},
        display:{modelType:'car',color,rotation:[0,0,0],inspectionRotation:[.09,-.22,0]}};
    }) : [];
    items=catalog.items.concat(cars);
    scene=await createScene(stage,{...catalog,items,lang,signal:abort.signal},{hover:showTip,state:change,fallback,progress});
    if(disposed){scene.dispose();return;}
    filter(category,platform);
    scene.language(lang);
    viewport.dataset.mode='3d';
    $('.rack-status').hidden=true;
  }catch(error){fallback(error);}
  if(disposed) return;
  for(const control of loaders) control.inert=false;
  device.addEventListener('change',()=>filter(category,device.value),{signal:abort.signal});
  filterPanel.addEventListener('change',event=>{
    const key=event.target.dataset.filter;
    if(!key) return;
    extraFilters[key]=event.target.value;
    filter(category,key==='maker'?'':platform);
  },{signal:abort.signal});
  main.addEventListener('click',click,{signal:abort.signal});
  controls(main,state,actions,abort.signal);
  ready=true;
  restoreItem();
  describe();
}
window.GH_LIVE_LANG=true;
window.addEventListener('gh:lang',e=>{lang=e.detail;translate();});
translate();
const loaders=main.querySelectorAll('.rack-stage,.rack-bar,.rack-tools');
for(const control of loaders) control.inert=true;
const header=document.querySelector('body > header');
const layout=new ResizeObserver(()=>{
  document.body.style.setProperty('--header-h',header.offsetHeight+'px');
  describe();
});
layout.observe(header);layout.observe(stage);
const lazy=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)) start();
},{rootMargin:'180px'});
lazy.observe(main);
if(readItemId()!==null) start();
window.addEventListener('popstate',restoreItem,{signal:abort.signal});
$('.rack-retry').addEventListener('click',start,{signal:abort.signal});
// Defer the site's large footer background until it enters the viewport.
const footer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting) return;
  entry.target.classList.add('rack-footer-visible');
  footer.disconnect();
},{rootMargin:'0px 0px -48px'});
footer.observe(document.querySelector('body > footer'));
window.addEventListener('pagehide',e=>{
  if(e.persisted) return;
  disposed=true;abort.abort();layout.disconnect();lazy.disconnect();footer.disconnect();scene?.dispose();
});
