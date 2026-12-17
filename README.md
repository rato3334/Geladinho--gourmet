# Geladinho Gourmet — site estático

Loja mobile-first sem backend:
- Chocolate R$ 5, Morango R$ 5, Coco R$ 5, Ninho cremoso R$ 6.
- Carrinho com quantidades e subtotal.
- Somente entrega; sem opção de retirada.
- Pagamento somente Pix ou dinheiro.
- Abre o WhatsApp do vendedor com o pedido preenchido.
- Taxa de entrega confirmada manualmente pelo vendedor conforme endereço.

## Publicar gratuitamente no Cloudflare Pages

1. No Cloudflare, escolha Workers & Pages > Create application > Pages > Connect to Git.
2. Autorize o GitHub e selecione o repositório Geladinho--gourmet.
3. Framework preset: None.
4. Build command: deixe vazio.
5. Build output directory: / (se exigir, use .).
6. Clique em Deploy. O Cloudflare fornecerá um endereço *.pages.dev.

## WhatsApp
O número de destino está definido em script.js no formato internacional, sem símbolos.

## Observações
- Não processa pagamentos no site; Pix e dinheiro são combinados diretamente pelo WhatsApp.
- Não há banco de dados, painel administrativo ou armazenamento dos dados dos clientes.
- A taxa de entrega é combinada manualmente; o site não calcula distâncias automaticamente.
- Teste um pedido pelo celular antes de divulgar.