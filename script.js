'use strict';
const WHATSAPP_NUMBER = '5585984142009';
const STORE_ADDRESS = 'Rua Unidos Venceremos, 141, Passaré, Fortaleza, Ceará, Brasil';
const PRICE_PER_KM = 1;
const cart = new Map();
const money = n => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const countEl=document.getElementById('cart-count');
const itemsEl=document.getElementById('cart-items');
const subtotalEl=document.getElementById('subtotal');
const deliveryFeeEl=document.getElementById('delivery-fee');
const grandTotalEl=document.getElementById('grand-total');
const deliveryStatus=document.getElementById('delivery-status');
const calculateButton=document.getElementById('calculate-delivery');
let deliveryQuote=null;
let originCoordinates=null;
let calculating=false;
function productTotal(){return [...cart.values()].reduce((s,v)=>s+v.qty*v.price,0);}
function renderTotals(){
  const subtotal=productTotal();
  subtotalEl.textContent=money(subtotal);
  deliveryFeeEl.textContent=deliveryQuote?money(deliveryQuote.fee):'A calcular';
  grandTotalEl.textContent=money(subtotal+(deliveryQuote?deliveryQuote.fee:0));
}
function renderCart(){
  const entries=[...cart.entries()];
  const count=entries.reduce((s,[,v])=>s+v.qty,0);
  countEl.textContent=count;
  countEl.classList.remove('bump');void countEl.offsetWidth;countEl.classList.add('bump');
  if(!entries.length){itemsEl.className='empty';itemsEl.textContent='Seu carrinho está vazio. Escolha algum sabor!';renderTotals();return;}
  itemsEl.className='';itemsEl.replaceChildren();
  for(const [name,item] of entries){
    const row=document.createElement('div');row.className='cart-row cart-row-enter';
    const label=document.createElement('span');label.textContent=name+' — '+money(item.price);
    const controls=document.createElement('div');controls.className='qty';
    const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Remover uma unidade de '+name);
    const qty=document.createElement('b');qty.textContent=item.qty;
    const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Adicionar uma unidade de '+name);
    minus.addEventListener('click',()=>{item.qty--;if(item.qty<=0)cart.delete(name);renderCart();});
    plus.addEventListener('click',()=>{item.qty++;renderCart();});
    controls.append(minus,qty,plus);row.append(label,controls);itemsEl.append(row);
  }
  renderTotals();
}
function invalidateDeliveryQuote(){
  deliveryQuote=null;
  renderTotals();
  deliveryStatus.textContent='Endereço alterado. Calcule novamente a entrega.';
  deliveryStatus.classList.remove('success');
}
document.querySelectorAll('.add').forEach(btn=>btn.addEventListener('click',()=>{
  const name=btn.dataset.name,price=Number(btn.dataset.price);
  if(!name||!Number.isFinite(price)||price<=0)return;
  const item=cart.get(name)||{price,qty:0};item.qty++;cart.set(name,item);renderCart();
  const old=btn.innerHTML;btn.innerHTML='Adicionado! <span>✓</span>';btn.classList.add('added');
  window.setTimeout(()=>{btn.innerHTML=old;btn.classList.remove('added');},1100);
}));
const addressInput=document.getElementById('address');
addressInput.addEventListener('input',()=>{if(deliveryQuote)invalidateDeliveryQuote();});
const payment=document.getElementById('payment');
payment.addEventListener('change',()=>document.getElementById('change-wrap').classList.toggle('hidden',payment.value!=='Dinheiro'));
async function fetchWithTimeout(url, options={}, timeoutMs=12000){
  const controller=new AbortController();
  const timer=window.setTimeout(()=>controller.abort(),timeoutMs);
  try{return await fetch(url,{...options,signal:controller.signal});}
  catch(error){
    if(error.name==='AbortError')throw new Error('O serviço de mapas demorou demais. Tente novamente.');
    throw error;
  }finally{window.clearTimeout(timer);}
}
async function geocodeAddress(query,{requirePassare=false}={}){
  const url='https://photon.komoot.io/api/?q='+encodeURIComponent(query)+'&limit=10&lang=pt';
  const response=await fetchWithTimeout(url,{headers:{Accept:'application/json'}});
  if(!response.ok)throw new Error('O serviço de busca de endereços está indisponível.');
  const data=await response.json();
  const features=(data.features||[]).filter(f=>{
    const p=f.properties||{};
    const text=[p.city,p.county,p.state,p.country,p.name,p.district,p.street].filter(Boolean).join(' ').toLowerCase();
    return (text.includes('fortaleza')||text.includes('ceará')||text.includes('ceara')) &&
      (!p.country||p.country.toLowerCase().includes('brasil'));
  });
  if(!features.length)throw new Error('Não encontrei esse endereço em Fortaleza. Confira rua, número e bairro.');
  if(requirePassare){
    const origin=features.find(f=>{
      const p=f.properties||{};
      const text=[p.name,p.street,p.district,p.suburb,p.locality].filter(Boolean).join(' ').toLowerCase();
      return text.includes('passaré')||text.includes('passare');
    });
    if(!origin)throw new Error('Não consegui confirmar o ponto de partida no Passaré. A entrega precisa ser conferida manualmente pelo WhatsApp para evitar uma taxa errada.');
    return origin.geometry.coordinates;
  }
  const best=features.find(f=>{
    const p=f.properties||{};
    return Boolean(p.street)&&Boolean(p.housenumber);
  })||features[0];
  return best.geometry.coordinates;
}
async function getOrigin(){
  if(originCoordinates)return originCoordinates;
  originCoordinates=await geocodeAddress(STORE_ADDRESS,{requirePassare:true});
  return originCoordinates;
}
async function calculateDelivery(){
  if(calculating)return;
  const destinationText=addressInput.value.trim();
  if(destinationText.length<10){
    deliveryStatus.textContent='Digite rua, número, bairro e Fortaleza - CE para calcular.';
    deliveryStatus.classList.remove('success');return;
  }
  calculating=true;calculateButton.disabled=true;calculateButton.textContent='Calculando rota...';
  deliveryStatus.textContent='Localizando os endereços e procurando uma rota de bicicleta...';
  deliveryStatus.classList.remove('success');
  try{
    const [origin,destination]=await Promise.all([
      getOrigin(),
      geocodeAddress(destinationText+', Fortaleza, Ceará, Brasil')
    ]);
    const routeResponse=await fetchWithTimeout('https://valhalla1.openstreetmap.de/route',{
      method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({
        locations:[{lon:origin[0],lat:origin[1]},{lon:destination[0],lat:destination[1]}],
        costing:'bicycle',units:'kilometers',directions_options:{units:'kilometers'}
      })
    });
    if(!routeResponse.ok)throw new Error('Não consegui calcular a rota de bicicleta agora. Tente novamente mais tarde.');
    const routeData=await routeResponse.json();
    const distance=Number(routeData.trip&&routeData.trip.summary&&routeData.trip.summary.length);
    if(!Number.isFinite(distance)||distance<=0)throw new Error('O mapa não retornou uma distância válida para esse endereço.');
    const fee=Math.round(distance*PRICE_PER_KM*100)/100;
    deliveryQuote={distance,fee,address:destinationText};
    renderTotals();
    deliveryStatus.textContent='Rota de bicicleta: '+distance.toFixed(2).replace('.',',')+' km • Entrega: '+money(fee)+'. Valor estimado, sujeito à confirmação.';
    deliveryStatus.classList.add('success');
  }catch(error){
    deliveryQuote=null;renderTotals();
    deliveryStatus.textContent=(error&&error.message?error.message:'Falha ao calcular a rota')+' A taxa será confirmada pelo WhatsApp.';
    deliveryStatus.classList.remove('success');
  }finally{
    calculating=false;calculateButton.disabled=false;calculateButton.textContent='Calcular entrega de bicicleta';
  }
}
calculateButton.addEventListener('click',calculateDelivery);
document.getElementById('order-form').addEventListener('submit',event=>{
  event.preventDefault();
  const error=document.getElementById('form-error');error.textContent='';
  if(!cart.size){error.textContent='Adicione pelo menos um produto ao carrinho.';return;}
  const name=document.getElementById('customer-name').value.trim();
  const address=addressInput.value.trim();
  const method=payment.value;
  if(!name||!address||!method){error.textContent='Preencha seu nome, endereço e forma de pagamento.';return;}
  if(!deliveryQuote||deliveryQuote.address!==address){
    error.textContent='A rota ainda não foi calculada. Tente calcular novamente; se o mapa continuar indisponível, fale conosco pelo WhatsApp para confirmar a taxa.';
    deliveryStatus.textContent='Sem uma rota válida, não vamos inventar a distância nem o preço da entrega.';
    return;
  }
  const subtotal=productTotal();
  const grandTotal=subtotal+deliveryQuote.fee;
  const lines=[...cart.entries()].map(([n,v])=>'• '+v.qty+'x '+n+': '+money(v.qty*v.price));
  const msg=['Olá! Quero fazer um pedido:','',...lines,'','Subtotal dos produtos: '+money(subtotal),'Distância estimada de bicicleta (ida): '+deliveryQuote.distance.toFixed(2).replace('.',',')+' km','Taxa de entrega estimada (R$ 1,00/km): '+money(deliveryQuote.fee),'Total estimado: '+money(grandTotal),'','Nome: '+name,'Endereço de entrega: '+address,'Pagamento: '+method,method==='Dinheiro'&&document.getElementById('change').value.trim()?'Troco para: '+document.getElementById('change').value.trim():'',document.getElementById('notes').value.trim()?'Observação: '+document.getElementById('notes').value.trim():'','','Por favor, confirme o endereço, a taxa e o total final.'].filter(Boolean).join('\n');
  const url='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(msg);
  window.open(url,'_blank','noopener,noreferrer');
});
const observer=('IntersectionObserver' in window)?new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});
},{threshold:.12,rootMargin:'0px 0px -35px 0px'}):null;
if(observer)document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('is-visible'));
renderCart();