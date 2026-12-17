# Geladinho Gourmet — site estático

Loja mobile-first hospedada no Cloudflare Pages.

## Funcionalidades
- Oito sabores caseiros: Chocolate (R$ 5), Morango (R$ 5), Coco (R$ 5), Ninho cremoso (R$ 6), Maracujá (R$ 5), Limão (R$ 5), Paçoca (R$ 6) e Doce de leite (R$ 6).
- Carrinho com quantidades e subtotal.
- Somente entrega; sem opção de retirada.
- Pagamento somente Pix ou dinheiro.
- Pedido enviado ao WhatsApp com produtos, endereço e valores.
- Estimativa de entrega de bicicleta: R$ 1,00 por km de rota de ida, quando o serviço de mapas consegue confirmar os endereços.

## Estimativa de entrega
- Origem configurada: Rua Unidos Venceremos, 141, Passaré, Fortaleza, Ceará.
- Busca de endereço: Photon / OpenStreetMap.
- Roteamento: Valhalla com perfil bicycle.
- Se o serviço de mapas falhar ou não confirmar o ponto de partida, o pedido não recebe uma taxa inventada; a entrega deve ser confirmada manualmente pelo WhatsApp.
- A estimativa é informativa e deve ser confirmada com o cliente.

## Publicação gratuita no Cloudflare Pages
1. Workers & Pages > Create application > Pages > Connect to Git.
2. Selecione este repositório.
3. Framework preset: None.
4. Build command: vazio.
5. Build output directory: / (ou . se o painel exigir).
6. Deploy. Commits na branch main devem disparar novas implantações se a integração Git estiver ativa.

## WhatsApp
O número de destino fica em script.js no formato internacional, sem símbolos.

## Privacidade e limitações
- O site não processa pagamentos nem armazena pedidos em banco de dados.
- O endereço digitado é enviado ao serviço público de geocodificação para calcular a rota.
- Não há painel administrativo nem login.
- Testar um pedido real e a rota no celular antes de divulgar amplamente.
