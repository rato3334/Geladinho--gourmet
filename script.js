'use strict';
const WHATSAPP_NUMBER = '5585984142009';
const cart = new Map();
const money = n => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const countEl=document.getElementById('cart-count');
const itemsEl=document.getElementById('cart-items');
const subtotalEl=document.getElementById('subtotal');
function renderCart(){
  const entries=[...cart.entries()];
  const count=entries.reduce((s,[,v])=>s+v.qty,0);
  const total=entries.reduce((s,[,v])=>s+v.qty*v.price,0);
  countEl.textContent=count;subtotalEl.textContent=money(total);
  if(!entries.length){itemsEl.className='empty';itemsEl.textContent='Seu carrinho está vazio. Escolha algum sabor!';return;}
  itemsEl.className='';itemsEl.replaceChildren();
  for(const [name,item] of entries){
    const row=document.createElement('div');row.className='cart-row';
    const label=document.createElement('span');label.textContent=name+' — '+money(item.price);
    const controls=document.createElement('div');controls.className='qty';
    const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Remover uma unidade de '+name);
    const qty=document.createElement('b');qty.textContent=item.qty;
    const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Adicionar uma unidade de '+name);
    minus.addEventListener('click',()=>{item.qty--;if(item.qty<=0)cart.delete(name);renderCart();});
    plus.addEventListener('click',()=>{item.qty++;renderCart();});
    controls.append(minus,qty,plus);row.append(label,controls);itemsEl.append(row);
  }
}
document.querySelectorAll('.add').forEach(btn=>btn.addEventListener('click',()=>{
  const name=btn.dataset.name,price=Number(btn.dataset.price);
  const item=cart.get(name)||{price,qty:0};item.qty++;cart.set(name,item);renderCart();
  btn.textContent='Adicionado ✓';setTimeout(()=>btn.textContent='Adicionar ao pedido',900);
}));
const payment=document.getElementById('payment');
payment.addEventListener('change',()=>document.getElementById('change-wrap').classList.toggle('hidden',payment.value!=='Dinheiro'));
document.getElementById('order-form').addEventListener('submit',event=>{
  event.preventDefault();
  const error=document.getElementById('form-error');error.textContent='';
  if(!cart.size){error.textContent='Adicione pelo menos um produto ao carrinho.';return;}
  const name=document.getElementById('customer-name').value.trim();
  const address=document.getElementById('address').value.trim();
  const method=payment.value;
  if(!name||!address||!method){error.textContent='Preencha seu nome, endereço e forma de pagamento.';return;}
  const total=[...cart.values()].reduce((s,v)=>s+v.qty*v.price,0);
  const lines=[...cart.entries()].map(([n,v])=>'• '+v.qty+'x '+n+': '+money(v.qty*v.price));
  const msg=['Olá! Quero fazer um pedido:','',...lines,'','Subtotal dos produtos: '+money(total),'Entrega: confirmar conforme endereço','Nome: '+name,'Endereço de entrega: '+address,'Pagamento: '+method,method==='Dinheiro'&&document.getElementById('change').value.trim()?'Troco para: '+document.getElementById('change').value.trim():'',document.getElementById('notes').value.trim()?'Observação: '+document.getElementById('notes').value.trim():'','','Por favor, confirme a taxa de entrega e o total final.'].filter(Boolean).join('\n');
  const url='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(msg);
  window.open(url,'_blank','noopener,noreferrer');
});
renderCart();