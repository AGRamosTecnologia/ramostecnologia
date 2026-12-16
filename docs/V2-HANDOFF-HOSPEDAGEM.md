# Handoff — migração da hospedagem para a Hostinger (2026-12-15)

## Motivo

> **Estado: concluído em 2026-12-15.** Registro em `docs/V2-DIAGNOSTICO-FINAL.md` §10,
> "Hospedagem". O texto abaixo é o brief original.

A conta da Netlify do dono foi removida pela própria plataforma. O site da Ramos
Tecnologia V2 passa a ser hospedado na conta Hostinger do dono, que é de um plano
com hospedagens ilimitadas. O domínio está na Cloudflare e hoje aponta para a
Netlify. Ele deve passar a apontar para a Hostinger.

O nome do domínio ainda **não** está registrado no projeto (`CLAUDE.md` §3 diz "não
fornecido"). Leia o nome no painel da Cloudflare e confirme com o dono antes de
usá-lo em `NEXT_PUBLIC_SITE_URL` ou nos docs.

## Estado do repositório

- `C:\Dev\remos-tecnologia`, branch `main`, remoto `origin` =
  `github.com/AGRamosTecnologia/ramostecnologia`.
- O `main` local está **3 commits à frente** de `origin/main` (`ef66362`, `cbf7209`,
  `a50a0d0`: fases 0, 1 e 2 e a limpeza de um PNG). Eles ainda não foram enviados.
- O site no ar ainda é o do `576fbbd`, pela Netlify, que já não existe.
- O dono autorizou o push desses 3 commits **depois** que a migração estiver
  funcionando (pedido de 2026-12-15).

## O que o build precisa

- Next 16.3.1 com App Router. Hoje é `next build` padrão, e o `netlify.toml` publica
  `.next` com o runtime da Netlify.
- O app só tem `layout.tsx`, `page.tsx`, `icon.png`, `apple-icon.png` e `favicon.ico`.
  Não há route handlers, middleware/proxy, `cookies()`, `headers()` nem
  `revalidate`. O build atual já gera `/` como estático.
- `next/image` é usado em `site-header.tsx` e `site-footer.tsx`. Num export estático,
  isso exige `images: { unoptimized: true }` ou um loader. Leia o guia de static
  exports em `node_modules/next/dist/docs/` antes de mudar o `next.config.ts`, porque
  esta versão do Next tem mudanças incompatíveis com as anteriores.
- As variáveis `NEXT_PUBLIC_*` são **embutidas no build**. Elas precisam existir onde
  o build roda:
  - `NEXT_PUBLIC_WHATSAPP_NUMBER`: o valor real vive só em `.env.local`. Nunca o
    imprima e nunca o copie para código, docs ou commits. Pergunte ao dono antes de
    digitar o valor em qualquer formulário (é dado pessoal).
  - `NEXT_PUBLIC_SITE_URL`: entra depois que o dono confirmar o domínio.
  - `NEXT_PUBLIC_CONTACT_EMAIL`: continua vazio, porque o e-mail ainda será criado.

## Caminhos possíveis na Hostinger (decidir depois de ver o hPanel)

1. **App Node.js com deploy pelo GitHub**, se o plano oferecer (os planos Business e
   Cloud oferecem). O build roda na Hostinger, as variáveis de ambiente ficam no
   hPanel e um push no `main` publica sozinho. É o caminho mais próximo do que a
   Netlify fazia.
2. **Export estático** (`output: "export"`), com a pasta `out/` em `public_html`. O
   deploy automático depende de configuração extra:
   - um GitHub Action que faz o build e envia por FTP/SSH. As credenciais vão para
     os secrets do GitHub, e **quem digita é o dono, nunca o Claude**;
   - ou o Git da Hostinger puxando um branch já buildado.

   Sem isso, cada atualização é um upload manual.

Um push no GitHub **só** atualiza a Hostinger se o caminho 1 ou a automação do
caminho 2 estiver configurado. Explique isso ao dono.

## Cache de mídia

O `netlify.toml` dava 30 dias de cache para `/videos/*` e `/brand/*`. A Hostinger
usa LiteSpeed ou Apache. Se for o caminho 2, reproduza isso com `.htaccess`, e
`/_next/static/*` pode ser `immutable` de 1 ano. Decida com o dono o destino do
`netlify.toml`: remover ou manter como histórico.

## Cloudflare

- Antes de mudar qualquer coisa, registre a lista completa de registros DNS da zona
  (tipo, nome, conteúdo e proxy) no relatório.
- Preserve MX, TXT (SPF, DKIM, verificações) e qualquer registro que não seja da
  Netlify. Mostre ao dono o "antes e depois" dos registros e espere o **sim** dele
  antes de salvar.
- SSL: a Hostinger emite um Let's Encrypt. Com o proxy laranja ligado, a emissão
  pode falhar. O padrão seguro é deixar "DNS only" até o SSL sair e depois decidir o
  proxy com o modo SSL "Full (strict)". Aponte tanto o domínio raiz quanto o `www`.
- Não mexa em zonas de outros domínios.

## Regras de segurança da operação

- O dono faz login nos painéis. Nunca digite senhas, tokens ou chaves.
- Não compre nada nem aceite upsell. Não apague sites de outros clientes na
  Hostinger.
- Peça confirmação antes de cada ação irreversível ou externa: salvar DNS, criar um
  webhook ou integração e enviar um formulário com dado pessoal.

## Definição de pronto

- O site abre no domínio, servido pela Hostinger, com HTTPS no raiz e no `www`.
- Os vídeos e o formulário funcionam, com o número real vindo do build.
- `curl -I` confirma o `Cache-Control` de `/videos/*`.
- Os registros da Netlify saíram, e os de e-mail e verificação estão intactos.
- Os 3 commits foram enviados, e o deploy automático está configurado ou o deploy
  manual está documentado.
- Docs atualizados:
  - `CLAUDE.md` (domínio fornecido, onde vivem as variáveis em vez de "Netlify");
  - `.env.example` (só o comentário);
  - `docs/V2-DIAGNOSTICO-FINAL.md` (§9 e §10);
  - `docs/V2-ASSETS-PENDING.md` (nota de cache).
- Um commit novo só com autorização do dono.
- O que não pôde ser validado fica registrado.
