# Mesa Sem Guerra™ — Landing Page

Landing page de vendas estática para o guia digital **Mesa Sem Guerra™** (Protocolo da Mesa Neutra™).
HTML, CSS e JavaScript puros. Sem framework, sem build step, sem dependências em runtime além da fonte Poppins do Google Fonts.

---

## ⚠️ Antes de subir tráfego: preencha os placeholders

A página **não funciona comercialmente** até estes valores serem preenchidos. Todos seguem o padrão `[COLAR_*]` e podem ser encontrados com:

```bash
grep -rn "\[COLAR_\|\[NOME_EMPRESA\]" --include="*.html" --include="*.js" .
```

| Placeholder | Onde está | O que é |
|---|---|---|
| `[COLAR_URL_HOTMART]` | `script.js` (linha 9) | URL do checkout da Hotmart. Sem ela os CTAs ficam inertes de propósito. |
| `[COLAR_PIXEL_ID]` | `script.js` (linha 10) | ID do Pixel da Meta. Sem ele o pixel não carrega. |
| `[COLAR_DOMINIO]` | `index.html` (meta tags Open Graph, Twitter e canonical) | Domínio final com `https://` e **sem barra no fim**. Ex.: `https://mesasemguerra.com.br` |
| `[NOME_EMPRESA]` | `privacidade.html`, `termos.html` | Razão social ou nome empresarial. |
| `[COLAR_CNPJ]` | `privacidade.html`, `termos.html` | CNPJ do vendedor. |
| `[COLAR_EMAIL]` | `privacidade.html`, `termos.html` | E-mail de contato e de exercício de direitos (LGPD). |

> As linhas 17, 18 e 65 do `script.js` também contêm `[COLAR_URL_HOTMART]` / `[COLAR_PIXEL_ID]`, mas são as **guardas** que impedem a página de quebrar antes do preenchimento. Não substitua essas — só as linhas 9 e 10.
>
> Razão social, CNPJ e e-mail **não aparecem mais no rodapé** da página de vendas (ficaram comentados no `index.html`). Continuam nas páginas legais, onde o canal de contato é exigido pela LGPD.

---

## Configuração centralizada

Todo o comportamento comercial vive no topo do `script.js`:

```js
const CHECKOUT_URL = "[COLAR_URL_HOTMART]";
const PIXEL_ID     = "[COLAR_PIXEL_ID]";
```

Não existe URL de checkout nem ID de pixel espalhado pelo HTML. Os CTAs são marcados com `data-cta` e têm o `href` montado em runtime.

### Atribuição por posição (`sck`)

Cada botão manda um `sck` diferente para a Hotmart, permitindo saber qual CTA converteu:

| Botão | `sck` | URL final |
|---|---|---|
| Hero | `hero` | `CHECKOUT_URL?sck=hero` |
| Seção de oferta | `oferta` | `CHECKOUT_URL?sck=oferta` |
| CTA final | `final` | `CHECKOUT_URL?sck=final` |
| Barra fixa (mobile) | `sticky` | `CHECKOUT_URL?sck=sticky` |

Para adicionar um CTA novo, basta criar o link com `data-cta="nome-da-posicao"`. Ele é montado e rastreado automaticamente.

### Pixel da Meta

- `PageView` dispara no carregamento.
- `InitiateCheckout` dispara **uma única vez por clique**, em um listener delegado único (`document`), antes do redirect. Não há um segundo listener em lugar nenhum — é o que garante que o evento não duplique.
- Tudo fica dentro de `if (PIXEL_ID !== "[COLAR_PIXEL_ID]")`, então a página não quebra enquanto o ID não é preenchido.

---

## Estrutura

```
mesa-sem-guerra/
├── index.html         página de vendas
├── style.css          tudo abaixo da primeira dobra
├── script.js          config, pixel, CTAs, barra fixa
├── privacidade.html   política de privacidade (LGPD)
├── termos.html        termos de uso
├── favicon.png        32×32, gerado a partir de logo-simbolo.webp
├── images/            19 arquivos .webp
└── README.md
```

O CSS crítico do hero está **inline** no `<head>` do `index.html`. O restante vem do `style.css`. Se você mexer no visual da primeira dobra, lembre de ajustar nos dois lugares.

---

## Design system

```css
--off-white:#FAF7F2   --terracota:#C05A3E   --terracota-dark:#9E4530
--oliva:#7A8B5C       --mostarda:#D9A441
--texto:#2E2A26       --texto-suave:#5C554D  --borda:#E5DDD3
```

- Fonte: Poppins 400 / 600 / 800, com `preconnect` e `display=swap`.
- Largura máxima de conteúdo: 720px. Seções com imagem de fundo são full-bleed.
- Corpo: 18px mobile / 19px desktop, `line-height: 1.65`.
- Espaçamento entre seções: 64px mobile / 96px desktop.
- Fundos alternam entre `--off-white` e branco puro, sem bordas divisórias.

### Texto sobre imagem

O hero e as seções **“O peso invisível”**, **“A virada”** e **“CTA final”** têm o texto em **HTML sobreposto**, nunca embutido na imagem. A classe `.overlay-sec` cuida disso:

- **Desktop:** gradiente da esquerda, texto alinhado à esquerda ocupando até 52% da largura.
- **Mobile:** gradiente de cima para baixo, texto no terço superior, imagem visível embaixo.

Na seção “A virada”, o título e a introdução ficam sobre a imagem e a **timeline das 3 fases segue logo abaixo**, em fundo sólido — a timeline é longa demais para permanecer legível sobre foto no mobile.

---

## Performance

- `width` e `height` explícitos em toda `<img>` (CLS zero).
- `loading="lazy"` e `decoding="async"` em todas as imagens, exceto a do hero.
- Hero com `<link rel="preload" as="image">` separado para desktop e mobile, via `media`.
- `<picture>` troca `01-hero-desktop.webp` por `01b-hero-mobile.webp` em telas até 768px.
- Zero JavaScript de terceiros além do Pixel da Meta.
- FAQ usa `<details>`/`<summary>` nativo: acordeão acessível, fechado por padrão, sem uma linha de JS.

---

## Rodar localmente

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

---

## Deploy

O projeto é estático puro — qualquer host serve. Na Vercel:

```bash
vercel --prod
```

Não há build step, output directory ou variável de ambiente para configurar.

---

## Regras de conteúdo (importante para quem for editar)

Esta página foi construída sob restrições deliberadas. Se for editar a copy, mantenha:

- **Nenhum depoimento.** A estrutura existe comentada no `index.html`, mas só deve ser ativada com depoimento real e autorizado. Não inventar nome, foto, print ou história.
- **Nenhuma estatística ou porcentagem** além do que já está na página.
- **Nenhum especialista inventado.** Os únicos nomes citados são os da seção de embasamento: Ellyn Satter; Birch, Wardle e Cooke; Galloway e colaboradores (2006, *Appetite*); Fraker e colaboradores.
- **Nenhum contador regressivo falso.**
- **Nenhuma promessa de resultado garantido** em prazo específico.
- Os avisos de saúde do rodapé e a seção “Não é pra você se” **não são opcionais** — são o que mantém a página honesta com um público vulnerável.
