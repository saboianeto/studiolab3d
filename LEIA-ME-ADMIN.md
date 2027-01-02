# Painel administrativo — publicação direta

## O que mudou

Antes o painel gerava um ZIP e alguém subia os arquivos no GitHub na mão.
Agora ele **publica direto**: a foto vai para o armazenamento da Cloudflare e a
lista de peças para o banco de chaves. O site lê de lá na hora seguinte.

Quem cadastra não precisa saber o que é GitHub, ZIP ou commit. Abre
`oomm.studio/crm`, entra com o Google, abre **Produtos do site**, arrasta a foto,
escolhe a categoria e clica em **Publicar no site**.

Para isso funcionar, faltam três configurações de uma vez só. São 15 minutos.

---

## 1. Criar o bucket das fotos (R2)

1. Painel da Cloudflare → **R2** → **Create bucket**
2. Nome: **`oomm-fotos`** (exatamente assim)
3. Location: **Automatic**. Criar.

Plano gratuito cobre 10 GB. As fotos do catálogo somam alguns megabytes.

## 2. Criar o banco da lista de peças (KV)

1. **Storage & Databases → KV** → **Create a namespace**
2. Nome: **`oomm-dados`**
3. Depois de criar, **copie o ID** que aparece na lista

## 3. Ligar os dois ao Worker

Abra o arquivo **`wrangler.jsonc`** no repositório e troque
`COLE_AQUI_O_ID_DO_KV` pelo ID que você copiou. Salve e faça commit.

```jsonc
"kv_namespaces": [
  { "binding": "DADOS", "id": "o-id-que-voce-copiou" }
]
```

Se preferir pelo painel: **Workers & Pages → studiolab3d → Settings → Bindings**,
adicionando `FOTOS` → bucket `oomm-fotos` e `DADOS` → namespace `oomm-dados`.
O arquivo é mais confiável: sobrevive a redeploys.

## 3b. Criar o banco dos números (D1)

O menu **Visitas do site** mostra visitas, cliques no WhatsApp e nas lojas.
Sem este passo ele avisa que falta o banco — o resto do site funciona igual.

1. **Storage & databases → D1 SQLite Database** → **Create**
2. Nome: **`oomm-metricas`**
3. Copie o **Database ID** e cole no `wrangler.jsonc`:

```jsonc
"d1_databases": [
  { "binding": "METRICAS", "database_name": "oomm-metricas", "database_id": "o-id-copiado" }
]
```

A tabela é criada sozinha no primeiro acesso. Não precisa rodar SQL.

**Por que D1 e não KV:** o KV gratuito permite mil gravações por dia, e cada
visita é uma gravação. O D1 permite cem mil por dia. Se o site estourar em
alcance, os números continuam sendo contados.

## 4. Quem pode entrar

O cadastro fica dentro do CRM (`oomm.studio/crm`, menu **Loja e site**). Entra
quem faz login com uma conta Google que está em `CRM_EMAILS`, no Render. Quem
entra vê o CRM inteiro, inclusive conversas e pedidos.

A cada leitura ou gravação, o Worker pergunta ao CRM de quem é o login. Sem
resposta boa, ele recusa com 401. O Cloudflare Access não é mais usado.

## 5. Loja

1. **Produtos do site → Entrega da loja**: defina o frete. Sem frete a loja não vende.
2. Abra a peça, marque **Vender na loja: Sim**, informe o preço e salve.
3. Os pedidos pagos aparecem em **Pedidos da loja**.

O pagamento usa a mesma conta Stripe do studiolab3d.com.br (`STRIPE_SECRET_KEY`
no Render). Reembolso é feito no painel da Stripe; o pedido muda sozinho.

---

## Como sua filha usa

1. Abre `oomm.studio/crm`
2. Entra com a conta Google
3. Menu **Produtos do site**: arrasta as fotos, escolhe categoria e nome de cada uma
4. Menu **Fotos das páginas**: troca qualquer uma das 23 fotos fixas do site
5. **Publicar no site**

O botão mostra o progresso foto a foto. No fim aparece a confirmação verde.

**Se der erro, nada é publicado pela metade.** A mensagem explica o que houve e
as alterações continuam na tela para tentar de novo.

**Detalhe que evita confusão:** depois de publicar, o site pode continuar
mostrando a versão antiga na aba já aberta, por causa do cache do navegador.
Abrir em aba anônima ou dar Ctrl+F5 resolve. Isso não significa que falhou.

---

## Limites que valem saber

- Foto de até 6 MB cada. Fotos de celular passam folgado — o painel já
  reduz o tamanho antes de enviar.
- O plano gratuito do KV permite cerca de mil gravações por dia. Cada
  publicação gasta uma ou duas. Não há como esbarrar nisso no uso normal.
- As fotos que vieram no repositório continuam lá e seguem funcionando.
  Só as novas vão para o R2.
- **Tirar uma peça do catálogo esconde ela do site, mas não apaga a foto**
  do armazenamento. Se quiser apagar de vez, é pelo painel do R2.

## Segurança

O acesso depende da conta Google de cada pessoa: **verificação em duas etapas**
nela é o que sustenta tudo isso. Para tirar alguém, remova o e-mail de
`CRM_EMAILS` no Render.
