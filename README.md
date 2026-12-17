# Geladinho Gourmet — loja estática

Loja mobile-first hospedada no Cloudflare Pages.

## Cardápio
- Chocolate: R$ 5,00
- Morango: R$ 5,00
- Coco: R$ 5,00
- Ninho cremoso: R$ 6,00
- Maracujá: R$ 5,00
- Limão: R$ 5,00
- Paçoca: R$ 6,00
- Doce de leite: R$ 6,00

## Compra
- Carrinho com quantidades e subtotal dos produtos.
- Somente entrega; não há retirada.
- Pagamento somente Pix ou dinheiro.
- O pedido é enviado ao WhatsApp com produtos, quantidades, subtotal, nome, endereço e forma de pagamento.
- A taxa e o prazo de entrega são combinados manualmente pelo WhatsApp. O site não calcula rota nem inventa valor de entrega.

## Publicação no Cloudflare Pages
1. Workers & Pages > Create application > Pages > Connect to Git.
2. Selecione este repositório.
3. Framework preset: None.
4. Build command: vazio.
5. Build output directory: / (ou . se o painel exigir).
6. Commits na branch main devem disparar novas implantações se a integração Git estiver ativa.

## WhatsApp
O número de destino fica em script.js no formato internacional, sem símbolos.

## Privacidade e limitações
- O site não processa pagamentos nem armazena pedidos em banco de dados.
- O endereço informado é enviado apenas na mensagem de pedido do WhatsApp.
- Não há painel administrativo nem login.
- Fotos de catálogo são imagens ilustrativas geradas para apresentação; confirme disponibilidade e apresentação dos sabores com a loja.
- Testar pedido no celular antes de divulgar amplamente.
