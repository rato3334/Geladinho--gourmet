'use strict';
const WHATSAPP_NUMBER='5585984142009';
const PIX_PAYLOAD='00020126450014BR.GOV.BCB.PIX0123elias123games@gmail.com5204000053039865802BR5925Joselina Isidorio Andrade6009SAO PAULO62140510kS5S6tkXoe6304A690';
const cart=new Map();
const PRICE_MAP={'Chocolate':5,'Morango':5,'Coco':5,'Ninho cremoso':6,'Maracujá':5,'Limão':5,'Paçoca':6,'Doce de leite':6};
const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const countEl=document.getElementById('cart-count');
const labelEl=document.getElementById('cart-label');
const itemsEl=document.getElementById('cart-items');
const subtotalEl=document.getElementById('subtotal');
const totalEl=document.getElementById('grand-total');
function productTotal(){return [...cart.values()].reduce((sum,item)=>sum+item.qty*item.price,0);}
function renderTotals(){const total=productTotal();subtotalEl.textContent=money(total);totalEl.textContent=money(total);}
function renderCart(){
 const entries=[...cart.entries()];const count=entries.reduce((sum,[,item])=>sum+item.qty,0);
 countEl.textContent=count;labelEl.textContent=count+' '+(count===1?'item':'itens');
 countEl.classList.remove('bump');void countEl.offsetWidth;countEl.classList.add('bump');
 if(!entries.length){itemsEl.className='empty';itemsEl.textContent='Seu carrinho está vazio. Escolha um sabor para começar.';renderTotals();return;}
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
document.querySelectorAll('.add[data-name]').forEach(btn=>btn.addEventListener('click',()=>{
 const name=btn.dataset.name,price=Number(btn.dataset.price);if(!name||!Number.isFinite(price)||price<=0)return;
 const item=cart.get(name)||{price,qty:0};item.qty++;cart.set(name,item);renderCart();
 const original=btn.textContent;btn.textContent='Adicionado ✓';btn.classList.add('added');
 window.setTimeout(()=>{btn.textContent=original;btn.classList.remove('added');},1000);
}));

const searchInput=document.getElementById('product-search');
let activeFilter='todos';
function filterProducts(){
 const q=(searchInput?.value||'').trim().toLocaleLowerCase('pt-BR');
 document.querySelectorAll('.product').forEach(card=>{
  const name=card.querySelector('h3')?.textContent.toLocaleLowerCase('pt-BR')||'';
  const price=Number(card.querySelector('.add')?.dataset.price);
  card.hidden=!(name.includes(q)&&(activeFilter==='todos'||(activeFilter==='5'?price===5:price===6)));
 });
}
searchInput?.addEventListener('input',filterProducts);
document.querySelectorAll('.filter-chip').forEach(chip=>chip.addEventListener('click',()=>{
 activeFilter=chip.dataset.filter;
 document.querySelectorAll('.filter-chip').forEach(item=>item.classList.toggle('active',item===chip));
 filterProducts();
}));
const comboSelects=[...document.querySelectorAll('.combo-flavor')];
function updateComboTotal(){document.getElementById('combo-total').textContent=money(comboSelects.reduce((sum,select)=>sum+(PRICE_MAP[select.value]||0),0));}
comboSelects.forEach(select=>select.addEventListener('change',updateComboTotal));
document.getElementById('add-combo')?.addEventListener('click',()=>{
 comboSelects.forEach(select=>{const name=select.value,price=PRICE_MAP[name];const item=cart.get(name)||{price,qty:0};item.qty++;cart.set(name,item);});
 renderCart();
 document.getElementById('add-combo').textContent='Combo adicionado ✓';
 window.setTimeout(()=>{document.getElementById('add-combo').textContent='Adicionar combo ao carrinho ＋';},1300);
});
updateComboTotal();

const payment=document.getElementById('payment');
function renderPixPanel(){
 const panel=document.getElementById('pix-panel');
 const show=payment.value==='PixSite';
 panel.classList.toggle('hidden',!show);
 document.getElementById('change-wrap').classList.toggle('hidden',payment.value!=='Dinheiro');
 if(show&&!document.getElementById('pix-qr').hasChildNodes()&&window.QRCode){
  new QRCode(document.getElementById('pix-qr'),{text:PIX_PAYLOAD,width:220,height:220,colorDark:'#241b25',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});
 }
}
payment.addEventListener('change',renderPixPanel);
document.getElementById('copy-pix').addEventListener('click',async()=>{
 const status=document.getElementById('pix-copy-status');
 try{await navigator.clipboard.writeText(PIX_PAYLOAD);status.textContent='Código Pix copiado!';}
 catch{status.textContent='Não foi possível copiar automaticamente. Tente novamente ou peça o código pelo WhatsApp.';}
});
document.getElementById('order-form').addEventListener('submit',event=>{
 event.preventDefault();const error=document.getElementById('form-error');error.textContent='';
 if(!cart.size){error.textContent='Adicione pelo menos um produto ao carrinho.';return;}
 const name=document.getElementById('customer-name').value.trim();
 const address=document.getElementById('address').value.trim();
 const method=payment.value;
 if(!name||!address||!method){error.textContent='Preencha seu nome, endereço e forma de pagamento.';return;}
 const subtotal=productTotal();
 const lines=[...cart.entries()].map(([product,item])=>'• '+item.qty+'x '+product+': '+money(item.qty*item.price));
 const change=document.getElementById('change').value.trim();
 const notes=document.getElementById('notes').value.trim();
 const message=['Olá! Quero fazer um pedido no Geladinho Gourmet:','',...lines,'','Subtotal dos produtos: '+money(subtotal),'Entrega: combinar valor e prazo pelo WhatsApp.','','Nome: '+name,'Endereço de entrega: '+address,'Pagamento: '+(method==='PixSite'?'Pix pelo QR Code do site':method==='PixWhatsApp'?'Pix pelo WhatsApp':'Dinheiro'),method==='Dinheiro'&&change?'Troco para: '+change:'',notes?'Observação: '+notes:'','','Por favor, confirme a disponibilidade, a taxa de entrega e o total final.',method==='PixSite'?'Vou pagar pelo QR Code Pix exibido no site após confirmar o total.':method==='PixWhatsApp'?'Por favor, envie os dados Pix por aqui.':''].filter(Boolean).join('\n');
 window.open('https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
});
const observer=('IntersectionObserver' in window)?new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12}):null;
if(observer)document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('is-visible'));
renderCart();
