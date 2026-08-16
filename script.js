/* ============================================================
   Mesa Sem Guerra™ — script.js

   ►►► CONFIGURAÇÃO — PREENCHA AS DUAS CONSTANTES ABAIXO ◄◄◄
   Todos os CTAs da página leem daqui. Não há URL de checkout
   nem ID de pixel espalhado no HTML.
   ============================================================ */

const CHECKOUT_URL = "[COLAR_URL_HOTMART]";
const PIXEL_ID     = "[COLAR_PIXEL_ID]";

/* ============================================================ */

(function () {
  "use strict";

  var CHECKOUT_PENDENTE = CHECKOUT_URL === "[COLAR_URL_HOTMART]";
  var PIXEL_PENDENTE    = PIXEL_ID === "[COLAR_PIXEL_ID]";

  /* ----------------------------------------------------------
     1 · PIXEL META
     PageView no carregamento. O InitiateCheckout fica no
     listener único de CTA (bloco 3) — um evento por clique.
     ---------------------------------------------------------- */
  if (!PIXEL_PENDENTE) {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){
      if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)
    }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */

    fbq("init", PIXEL_ID);
    fbq("track", "PageView");
  }

  function rastrearCheckout() {
    if (PIXEL_PENDENTE || typeof window.fbq !== "function") return;
    fbq("track", "InitiateCheckout");
  }

  /* ----------------------------------------------------------
     2 · MONTAGEM DOS LINKS DE CHECKOUT
     Cada CTA carrega um sck próprio para atribuição:
     hero · oferta · final · sticky
     ---------------------------------------------------------- */
  var ctas = document.querySelectorAll("[data-cta]");

  function urlDoCta(posicao) {
    return CHECKOUT_URL + "?sck=" + encodeURIComponent(posicao);
  }

  if (!CHECKOUT_PENDENTE) {
    Array.prototype.forEach.call(ctas, function (el) {
      el.setAttribute("href", urlDoCta(el.dataset.cta));
      el.setAttribute("rel", "noopener");
    });
  } else {
    console.warn(
      "[Mesa Sem Guerra] CHECKOUT_URL ainda é o placeholder " +
      "[COLAR_URL_HOTMART]. Os CTAs estão inertes até você preencher " +
      "a constante no topo de script.js."
    );
  }

  /* ----------------------------------------------------------
     3 · CLIQUE NOS CTAs — LISTENER ÚNICO E DELEGADO
     Um só ponto de escuta na página inteira: garante exatamente
     um InitiateCheckout por clique, sem duplicar evento.
     ---------------------------------------------------------- */
  document.addEventListener("click", function (ev) {
    var cta = ev.target.closest("[data-cta]");
    if (!cta) return;

    // Checkout ainda não configurado: não deixa navegar para uma URL quebrada.
    if (CHECKOUT_PENDENTE) {
      ev.preventDefault();
      console.warn("[Mesa Sem Guerra] Clique ignorado: CHECKOUT_URL não configurado.");
      return;
    }

    // Respeita ctrl/cmd/meio-clique (abrir em nova aba) sem interferir.
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) {
      rastrearCheckout();
      return;
    }

    ev.preventDefault();
    rastrearCheckout();

    // Pequeno atraso para o pixel sair antes do redirect.
    var destino = urlDoCta(cta.dataset.cta);
    window.setTimeout(function () {
      window.location.href = destino;
    }, 180);
  });

  /* ----------------------------------------------------------
     4 · BARRA FIXA (mobile) — aparece após 60% de scroll
     ---------------------------------------------------------- */
  var sticky = document.getElementById("sticky");

  if (sticky) {
    var mobile = window.matchMedia("(max-width: 768px)");
    var tickando = false;
    var ativa = false;

    function avaliar() {
      tickando = false;

      if (!mobile.matches) {
        if (ativa) esconder();
        return;
      }

      var doc = document.documentElement;
      var rolavel = doc.scrollHeight - window.innerHeight;
      if (rolavel <= 0) return;

      var progresso = window.pageYOffset / rolavel;

      if (progresso >= 0.6 && !ativa) mostrar();
      else if (progresso < 0.55 && ativa) esconder();   // histerese, evita piscar
    }

    function mostrar() {
      ativa = true;
      sticky.hidden = false;
      // força reflow para a transição rodar a partir do estado escondido
      void sticky.offsetHeight;
      sticky.classList.add("is-visivel");
      document.body.classList.add("tem-sticky");
    }

    function esconder() {
      ativa = false;
      sticky.classList.remove("is-visivel");
      document.body.classList.remove("tem-sticky");
      window.setTimeout(function () {
        if (!ativa) sticky.hidden = true;
      }, 260);
    }

    function agendar() {
      if (tickando) return;
      tickando = true;
      window.requestAnimationFrame(avaliar);
    }

    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar, { passive: true });
    avaliar();
  }
})();
