/* ==========================================================================
   0. HEADER SCROLL STATE, MOBILE NAVIGATION & SECTION PROGRESS COUNTER (01/08)
   ========================================================================== */

function initNavigationAndProgress() {
  const header = document.getElementById("header");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mainNav = document.getElementById("mainNav");
  const navLinks = document.querySelectorAll(".main-nav .nav-link");
  const sections = Array.from(document.querySelectorAll("section[data-step]"));
  const scCurrent = document.getElementById("scCurrent");
  const scArrow = document.querySelector(".sc-arrow");

  if (header) {
    header.removeAttribute("aria-hidden");
  }

  if (mobileMenuBtn && mainNav) {
    const closeMobileMenu = () => {
      mainNav.classList.remove("mobile-open");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    };

    mobileMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = mainNav.classList.toggle("mobile-open");
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("click", (e) => {
      if (mainNav.classList.contains("mobile-open") && !mainNav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        closeMobileMenu();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mainNav.classList.contains("mobile-open")) {
        closeMobileMenu();
      }
    });
  }

  let sectionOffsets = [];
  let scrollTicking = false;

  function cacheSectionOffsets() {
    sectionOffsets = sections.map((sec) => ({
      id: sec.getAttribute("id"),
      step: sec.getAttribute("data-step") || "01",
      top: sec.offsetTop
    }));
  }

  function updateScrollState() {
    scrollTicking = false;
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", scrollY > 24);
    }

    if (!sectionOffsets.length) return;
    const triggerY = scrollY + window.innerHeight * 0.36;
    let activeIdx = 0;

    for (let i = 0; i < sectionOffsets.length; i++) {
      if (triggerY >= sectionOffsets[i].top) {
        activeIdx = i;
      }
    }

    const active = sectionOffsets[activeIdx];
    if (scCurrent) {
      scCurrent.textContent = active.step;
    }

    if (scArrow) {
      const next = sectionOffsets[activeIdx + 1] || sectionOffsets[0];
      scArrow.setAttribute("href", `#${next.id}`);
      scArrow.textContent = activeIdx === sectionOffsets.length - 1 ? "↑" : "↓";
    }

    navLinks.forEach((link) => {
      const hrefId = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("active", hrefId === active.id);
    });
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollState);
    }
  }

  cacheSectionOffsets();
  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", () => {
    cacheSectionOffsets();
    requestScrollUpdate();
  }, { passive: true });
  window.addEventListener("load", () => {
    cacheSectionOffsets();
    updateScrollState();
  }, { once: true });
  updateScrollState();
}

/* ==========================================================================
   1. SMOOTH SCROLL-LINKED PARALLAX (HERO MOUNTAIN + ABOUT LAPTOP)
   ========================================================================== */

function initHeroAboutScrollAnimation() {
  const mountainLayer = document.getElementById("heroMountainLayer");
  const laptopLayer = document.getElementById("aboutLaptopLayer");

  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY;
    const isDesktop = window.innerWidth > 1080;
    const maxScroll = Math.max(window.innerHeight * 1.05, 580);
    const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

    if (mountainLayer) {
      mountainLayer.style.transform = isDesktop
        ? `translate3d(0, ${Math.min(scrollY * 0.08, 48)}px, 0)`
        : "translate3d(0, 0, 0)";
    }

    if (laptopLayer) {
      laptopLayer.style.transform = isDesktop
        ? `translate3d(0, ${(1 - progress) * 18}px, 0)`
        : "translate3d(0, 0, 0)";
    }

    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener("resize", updateParallax, { passive: true });
  updateParallax();
}

/* ==========================================================================
   2. SCROLL REVEAL FOR LOWER SECTIONS
   ========================================================================== */

function initScrollReveal() {
  const revealTargets = document.querySelectorAll(
    ".about-section, .services-section, .process-section, .portfolio-section, .testimonials-section, .why-section, .contact-section"
  );
  if (!revealTargets.length) return;

  revealTargets.forEach((el) => el.classList.add("reveal-section"));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: "0px 0px -30px 0px"
  });

  revealTargets.forEach((section) => observer.observe(section));
}

/* ==========================================================================
   3. ANIMATED METRICS COUNTER (1 -> 50+, 1 -> 30+, 1 -> 100% ON SCROLL)
   ========================================================================== */

function initMetricsCounter() {
  const metricsRow = document.getElementById("metricsRow");
  if (!metricsRow) return;

  const counters = metricsRow.querySelectorAll(".metric-value[data-target]");
  let hasAnimated = false;

  function animateValue(el, start, end, suffix, duration) {
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(start + (end - start) * eased);
      el.textContent = `${current}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${end}${suffix}`;
      }
    }

    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        counters.forEach((counter, index) => {
          const target = parseInt(counter.getAttribute("data-target"), 10) || 0;
          const suffix = counter.getAttribute("data-suffix") || "";
          setTimeout(() => {
            animateValue(counter, 1, target, suffix, 1350);
          }, index * 110);
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.25 });

  observer.observe(metricsRow);
}

/* ==========================================================================
   4. SERVICES SECTION: CENTER DECK FAN-OUT ON SCROLL + 3D CARD FLIP
   ========================================================================== */

function selectContactTopic(topicName) {
  const pillsWrap = document.getElementById("contactTopicPills");
  const hiddenInput = document.getElementById("selectedServiceInput");
  if (!pillsWrap) return;

  const buttons = pillsWrap.querySelectorAll(".contact-topic-btn");
  buttons.forEach((btn) => {
    const isMatch = btn.getAttribute("data-topic") === topicName;
    btn.classList.toggle("active", isMatch);
    btn.setAttribute("aria-pressed", String(isMatch));
  });

  if (hiddenInput && topicName) {
    hiddenInput.value = topicName;
  }
}

function prefillContactInquiry(topicText, focusArea = "") {
  const messageField = document.getElementById("contactMessageInput");
  const nameField = document.querySelector('#contactForm input[name="name"]');

  if (focusArea) {
    selectContactTopic(focusArea);
  }

  if (messageField && !messageField.value.trim()) {
    messageField.value = `Hi NEXEIO, I'm interested in ${topicText}. Let's discuss my project!`;
  }

  setTimeout(() => {
    nameField?.focus({ preventScroll: true });
  }, 550);
}

function initServicesSection() {
  const cardsGrid = document.getElementById("servicesCardsGrid");
  if (!cardsGrid) return;

  const cards = cardsGrid.querySelectorAll(".service-card");
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const fanObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        cardsGrid.classList.add("is-fanned");
      } else if (entry.boundingClientRect.top > window.innerHeight * 0.92) {
        cardsGrid.classList.remove("is-fanned");
      }
    });
  }, { threshold: 0.18 });

  fanObserver.observe(cardsGrid);

  cards.forEach((card) => {
    const frontArrow = card.querySelector(".card-circle-arrow");
    const backBtn = card.querySelector(".card-flip-back");
    const backCta = card.querySelector(".service-back-cta");
    const serviceTitle = card.querySelector(".service-face--back h4")?.textContent?.trim() || "your services";
    const serviceFocus = backCta?.getAttribute("data-service-select") || "";

    if (supportsHover) {
      card.addEventListener("mouseenter", () => {
        card.classList.add("is-flipped");
      });
      card.addEventListener("mouseleave", () => {
        card.classList.remove("is-flipped");
      });
    } else {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".service-back-cta") || e.target.closest(".card-circle-arrow") || e.target.closest(".card-flip-back")) {
          return;
        }
        const willFlip = !card.classList.contains("is-flipped");
        cards.forEach((c) => c.classList.remove("is-flipped"));
        if (willFlip) card.classList.add("is-flipped");
      });
    }

    frontArrow?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      cards.forEach((c) => {
        if (c !== card) c.classList.remove("is-flipped");
      });
      card.classList.add("is-flipped");
    });

    backBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      card.classList.remove("is-flipped");
    });

    backCta?.addEventListener("click", () => {
      prefillContactInquiry(serviceTitle, serviceFocus);
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.classList.toggle("is-flipped");
      }
    });
  });
}

/* ==========================================================================
   5. OUR PROCESS SECTION: ASCENDING GLOWING CURVE & MILESTONE REVEAL
   ========================================================================== */

function initProcessSection() {
  const processCard = document.getElementById("processGlassCard");
  if (!processCard) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        processCard.classList.add("is-visible");
      } else if (entry.boundingClientRect.top > window.innerHeight * 0.95) {
        processCard.classList.remove("is-visible");
      }
    });
  }, { threshold: 0.2 });

  observer.observe(processCard);
}

/* ==========================================================================
   6. MODERN TRANSLUCENT iOS GLASS AI ASSISTANT CHAT WIDGET (EN / AR)
   ========================================================================== */

function initAIAssistant() {
  const launcher = document.getElementById("aiLauncherBtn");
  const widget = document.getElementById("aiChatWidget");
  const closeBtn = document.getElementById("aiCloseBtn");
  const messagesBox = document.getElementById("aiChatMessages");
  const chipsBox = document.getElementById("aiQuickChips");
  const chatForm = document.getElementById("aiChatForm");
  const chatInput = document.getElementById("aiChatInput");
  const aiTitle = document.getElementById("aiTitle");
  const aiStatus = document.getElementById("aiStatus");
  const autoLanguage = document.getElementById("aiAutoLanguage");

  if (!launcher || !widget || !messagesBox || !chatForm || !chatInput) return;

  let currentLanguage = "en";
  const conversation = [];

  // Optional secure server-side AI endpoint.
  // Configure window.NEXEIO_AI_ENDPOINT in a separate config script.
  // Never place a private API key in this browser file.
  const AI_ENDPOINT = window.NEXEIO_AI_ENDPOINT || "";

  const languagePack = {
    en: {
      status: "Concierge • Online",
      placeholder: "Message NEXEIO AI...",
      auto: "Auto language",
      welcome: "Hi! Welcome to <strong>NEXEIO.</strong> I’m here to understand what you’re trying to achieve and help you find the right digital solution.",
      greeting: "Hi! Great to meet you. Welcome to NEXEIO. What are you looking to build or improve in your business?",
      thanks: "You’re very welcome! If you tell me a little about your goal, I can point you toward the most useful next step.",
      web: "Absolutely. We can help plan and build a website that looks premium, loads quickly, and turns visitors into enquiries. What kind of business is it for, and what should the website help you achieve?",
      ai: "That’s a great use case for automation. We can map the repetitive tasks, connect the tools you already use, and design a workflow that saves time without making the customer experience feel robotic. Which process would you like to improve first?",
      brand: "We can help make your brand more distinctive and consistent, then connect that identity to a clear growth strategy. Are you looking to refresh an existing brand or launch something new?",
      price: "Pricing depends on the scope, features, and level of support. I’d rather understand what you need first than give you an unrealistic number. What result would make this project worthwhile for your business?",
      project: "Sounds interesting. Let’s make it practical: what are you trying to achieve, when would you like to launch, and do you already have a website or brand assets?",
      default: "Thanks for sharing that. I want to make sure I understand you correctly. What is the main result you want NEXEIO to help you achieve?",
      chips: [
        ["web", "⚡ Website & Platforms"],
        ["ai", "🤖 AI Automation"],
        ["brand", "✦ Brand & Growth"],
        ["project", "↗ Start a Project"]
      ]
    },
    ar: {
      status: "مستشار NEXEIO • متصل",
      placeholder: "اكتب رسالتك هنا...",
      auto: "اكتشاف اللغة تلقائياً",
      welcome: "مرحباً بك في <strong>NEXEIO.</strong> يسعدني فهم هدفك ومساعدتك في اختيار الحل الرقمي الأنسب لنمو أعمالك.",
      greeting: "أهلاً وسهلاً بك! سعيد بتواصلك مع NEXEIO. ما الذي ترغب في بنائه أو تطويره في مشروعك؟",
      thanks: "على الرحب والسعة! أخبرني قليلاً عن هدفك، وسأساعدك في تحديد الخطوة الأنسب.",
      web: "بكل سرور. يمكننا تخطيط وتطوير موقع احترافي سريع يساعدك على تحويل الزوار إلى عملاء محتملين. ما طبيعة نشاطك؟ وما النتيجة التي تريد أن يحققها الموقع؟",
      ai: "هذا مجال ممتاز للأتمتة. نبدأ بتحديد المهام المتكررة، ثم نربط الأدوات التي تستخدمها ونبني سير عمل يوفر الوقت ويحافظ على تجربة إنسانية للعملاء. ما العملية التي تريد تحسينها أولاً؟",
      brand: "يمكننا بناء هوية مميزة ومتناسقة وربطها باستراتيجية نمو واضحة. هل تريد تطوير علامة تجارية موجودة أم إطلاق علامة جديدة؟",
      price: "تختلف التكلفة حسب نطاق العمل والخصائص والدعم المطلوب. أفضل أن أفهم احتياجك أولاً حتى لا أعطيك سعراً غير واقعي. ما النتيجة التي تريد الوصول إليها من المشروع؟",
      project: "رائع، لنتحدث عن التفاصيل العملية: ما الهدف الذي تريد تحقيقه؟ ومتى ترغب في الإطلاق؟ وهل لديك موقع أو هوية بصرية حالياً؟",
      default: "شكراً لتوضيح ذلك. أريد أن أفهم احتياجك بدقة حتى أقترح عليك الحل المناسب. ما أهم نتيجة تريد من NEXEIO مساعدتك على تحقيقها؟",
      chips: [
        ["web", "⚡ المواقع والمنصات"],
        ["ai", "🤖 أتمتة الذكاء الاصطناعي"],
        ["brand", "✦ العلامة التجارية والنمو"],
        ["project", "↗ ابدأ مشروعك"]
      ]
    },
    fr: {
      status: "Conseiller NEXEIO • En ligne",
      placeholder: "Écrivez votre message...",
      auto: "Langue automatique",
      welcome: "Bonjour et bienvenue chez <strong>NEXEIO.</strong> Je suis là pour comprendre vos objectifs et vous orienter vers la bonne solution digitale.",
      greeting: "Bonjour ! Ravi de vous accueillir chez NEXEIO. Que souhaitez-vous créer ou améliorer dans votre activité ?",
      thanks: "Avec plaisir ! Parlez-moi un peu de votre objectif et je vous guiderai vers la prochaine étape.",
      web: "Bien sûr. Nous pouvons concevoir un site professionnel, rapide et pensé pour transformer les visiteurs en prospects. Quel est votre secteur et quel résultat attendez-vous du site ?",
      ai: "C’est un excellent cas d’usage pour l’automatisation. Nous pouvons connecter vos outils et simplifier les tâches répétitives tout en gardant une expérience client humaine. Quel processus souhaitez-vous améliorer ?",
      brand: "Nous pouvons renforcer votre identité de marque et la relier à une stratégie de croissance claire. Souhaitez-vous moderniser une marque existante ou en lancer une nouvelle ?",
      price: "Le tarif dépend du périmètre, des fonctionnalités et de l’accompagnement. Je préfère comprendre votre besoin avant de vous donner une estimation réaliste. Quel résultat attendez-vous de ce projet ?",
      project: "Très intéressant. Pour bien vous orienter : quel est votre objectif, quelle est votre échéance et disposez-vous déjà d’un site ou d’une identité visuelle ?",
      default: "Merci pour ces précisions. Quel est le résultat le plus important que vous souhaitez obtenir avec NEXEIO ?",
      chips: [
        ["web", "⚡ Sites & plateformes"],
        ["ai", "🤖 Automatisation IA"],
        ["brand", "✦ Marque & croissance"],
        ["project", "↗ Démarrer un projet"]
      ]
    },
    es: {
      status: "Asesor NEXEIO • En línea",
      placeholder: "Escribe tu mensaje...",
      auto: "Idioma automático",
      welcome: "¡Hola! Bienvenido a <strong>NEXEIO.</strong> Estoy aquí para entender tus objetivos y ayudarte a encontrar la solución digital adecuada.",
      greeting: "¡Hola! Encantado de conocerte. ¿Qué te gustaría crear o mejorar en tu negocio?",
      thanks: "¡Con mucho gusto! Cuéntame un poco sobre tu objetivo y te ayudaré con el siguiente paso.",
      web: "Podemos diseñar y desarrollar un sitio web profesional, rápido y enfocado en convertir visitantes en clientes potenciales. ¿A qué se dedica tu negocio?",
      ai: "La automatización puede ahorrar mucho tiempo. Podemos conectar tus herramientas y simplificar tareas repetitivas sin perder el trato humano. ¿Qué proceso quieres mejorar primero?",
      brand: "Podemos fortalecer tu identidad de marca y conectarla con una estrategia de crecimiento clara. ¿Quieres renovar una marca existente o lanzar una nueva?",
      price: "El precio depende del alcance y las funcionalidades. Primero quiero entender tus necesidades para darte una estimación realista. ¿Qué resultado esperas del proyecto?",
      project: "¡Perfecto! ¿Cuál es tu objetivo, cuándo te gustaría lanzar y ya tienes un sitio web o identidad visual?",
      default: "Gracias por compartirlo. ¿Cuál es el resultado más importante que quieres conseguir con NEXEIO?",
      chips: [
        ["web", "⚡ Web y plataformas"],
        ["ai", "🤖 Automatización IA"],
        ["brand", "✦ Marca y crecimiento"],
        ["project", "↗ Iniciar proyecto"]
      ]
    },
    de: {
      status: "NEXEIO Beratung • Online",
      placeholder: "Nachricht schreiben...",
      auto: "Automatische Sprache",
      welcome: "Hallo und willkommen bei <strong>NEXEIO.</strong> Ich möchte Ihre Ziele verstehen und Sie zur passenden digitalen Lösung führen.",
      greeting: "Hallo! Schön, dass Sie da sind. Was möchten Sie in Ihrem Unternehmen aufbauen oder verbessern?",
      thanks: "Sehr gerne! Erzählen Sie mir etwas über Ihr Ziel, dann zeige ich Ihnen den sinnvollsten nächsten Schritt.",
      web: "Wir können eine professionelle, schnelle Website entwickeln, die Besucher in Anfragen verwandelt. In welcher Branche sind Sie tätig und was soll die Website erreichen?",
      ai: "Automatisierung kann wiederkehrende Aufgaben vereinfachen. Welche Abläufe möchten Sie zuerst verbessern?",
      brand: "Wir helfen dabei, eine klare Markenidentität mit einer passenden Wachstumsstrategie zu verbinden. Möchten Sie eine bestehende Marke weiterentwickeln oder eine neue starten?",
      price: "Die Kosten hängen vom Umfang und den Funktionen ab. Ich würde zuerst Ihren Bedarf verstehen, um eine realistische Einschätzung zu geben. Welches Ergebnis erwarten Sie?",
      project: "Spannend! Was ist Ihr Ziel, wann möchten Sie starten und haben Sie bereits eine Website oder Markenmaterialien?",
      default: "Danke für die Information. Welches wichtigste Ergebnis möchten Sie mit NEXEIO erreichen?",
      chips: [
        ["web", "⚡ Websites & Plattformen"],
        ["ai", "🤖 KI-Automatisierung"],
        ["brand", "✦ Marke & Wachstum"],
        ["project", "↗ Projekt starten"]
      ]
    }
  };

  function detectLanguage(text) {
    const value = String(text || "").trim();
    if (!value) return currentLanguage;

    if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value)) return "ar";

    const lower = value.toLowerCase();
    if (/\b(bonjour|salut|merci|site web|devis|prix|entreprise|projet|besoin)\b/.test(lower) ||
        /[àâçéèêëîïôùûüÿœ]/i.test(value)) return "fr";
    if (/\b(hola|buenos|gracias|precio|sitio web|proyecto|empresa)\b/.test(lower) ||
        /[¿¡ñ]/i.test(value)) return "es";
    if (/\b(hallo|guten|danke|preis|website|projekt|unternehmen)\b/.test(lower) ||
        /[äöüß]/i.test(value)) return "de";
    return "en";
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function toggleChat(forceState) {
    const isOpen = typeof forceState === "boolean" ? forceState : !widget.classList.contains("open");
    widget.classList.toggle("open", isOpen);
    widget.setAttribute("aria-hidden", String(!isOpen));
    launcher.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) window.setTimeout(() => chatInput.focus(), 180);
  }

  function appendMessage(content, sender = "bot", allowMarkup = false) {
    const wrap = document.createElement("div");
    wrap.className = `ai-msg-wrap ai-msg-wrap--${sender}`;
    const bubble = document.createElement("div");
    bubble.className = `ai-msg ai-msg--${sender}`;
    if (allowMarkup) bubble.innerHTML = content;
    else bubble.textContent = content;
    const time = document.createElement("span");
    time.className = "ai-msg-time";
    time.textContent = new Intl.DateTimeFormat(currentLanguage, { hour: "2-digit", minute: "2-digit" }).format(new Date());
    wrap.append(bubble, time);
    messagesBox.appendChild(wrap);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  function setLanguage(language, resetWelcome = false) {
    currentLanguage = languagePack[language] ? language : "en";
    const pack = languagePack[currentLanguage];
    widget.setAttribute("dir", currentLanguage === "ar" ? "rtl" : "ltr");
    widget.setAttribute("lang", currentLanguage);
    aiTitle.textContent = "NEXEIO AI";
    aiStatus.textContent = pack.status;
    autoLanguage.textContent = pack.auto;
    chatInput.placeholder = pack.placeholder;
    if (resetWelcome) {
      messagesBox.innerHTML = "";
      const welcome = document.createElement("div");
      welcome.className = "ai-welcome-card";
      const eyebrow = document.createElement("div");
      eyebrow.className = "ai-welcome-eyebrow";
      eyebrow.textContent = "NEXEIO • STUDIO CONCIERGE";
      const paragraph = document.createElement("p");
      paragraph.innerHTML = pack.welcome;
      welcome.append(eyebrow, paragraph);
      messagesBox.appendChild(welcome);
      renderChips();
    }
  }

  function renderChips() {
    if (!chipsBox) return;
    chipsBox.innerHTML = "";
    languagePack[currentLanguage].chips.forEach(([topic, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ai-chip";
      button.textContent = label;
      button.addEventListener("click", () => handleUserMessage(label, topic));
      chipsBox.appendChild(button);
    });
  }

  function classifyIntent(text) {
    const value = String(text).toLowerCase();
    if (/^(hi|hello|hey|yo|مرحبا|سلام|السلام عليكم|أهلا|اهلا|bonjour|salut|hola|hallo)[\s!.؟]*$/i.test(value)) return "greeting";
    if (/\b(thanks|thank you|merci|gracias|danke)\b|شكرا|شكرًا/.test(value)) return "thanks";
    if (/price|pricing|cost|budget|quote|devis|prix|precio|preis|سعر|تكلفة|ميزانية/.test(value)) return "price";
    if (/website|web site|site|landing page|e-commerce|shopify|موقع|متجر|منصة|تطوير/.test(value)) return "web";
    if (/automation|workflow|agent|chatbot|crm|automatisation|automatisierung|أتمتة|الذكاء الاصطناعي|ذكاء اصطناعي|بوت/.test(value)) return "ai";
    if (/brand|branding|marketing|ads|advertising|identité|marque|marca|marketing|هوية|تسويق|إعلانات/.test(value)) return "brand";
    if (/project|start|launch|business|entreprise|projet|proyecto|geschäft|مشروع|أبدأ|ابدأ|أريد/.test(value)) return "project";
    return "default";
  }

  function localSalesReply(text, language, intent) {
    const pack = languagePack[language] || languagePack.en;
    if (pack[intent]) return pack[intent];
    return pack.default;
  }

  async function requestAssistantReply(text, language, intent) {
    if (!AI_ENDPOINT) return localSalesReply(text, language, intent);

    const response = await fetch(AI_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        language,
        conversation: conversation.slice(-12),
        system: "You are NEXEIO's warm, consultative sales concierge. Reply in the user's language. Be natural, concise, helpful and honest. Never pressure the visitor. Ask one useful discovery question at a time. Explain NEXEIO services only when relevant. Never invent prices, clients, results, guarantees or delivery dates. Your goal is to understand the visitor's needs and help them take a suitable next step."
      })
    });
    if (!response.ok) throw new Error(`Assistant endpoint returned ${response.status}`);
    const data = await response.json();
    const reply = data.reply || data.message || data.output_text;
    if (typeof reply !== "string" || !reply.trim()) throw new Error("Assistant endpoint returned no reply.");
    return escapeHTML(reply.trim());
  }

  async function handleUserMessage(rawText, forcedIntent = null) {
    const text = String(rawText || "").trim();
    if (!text) return;

    const language = detectLanguage(text);
    setLanguage(language);
    appendMessage(text, "user");
    chatInput.value = "";

    const intent = forcedIntent || classifyIntent(text);
    conversation.push({ role: "user", content: text, language });

    const typing = document.createElement("div");
    typing.className = "ai-msg-wrap ai-msg-wrap--bot";
    typing.innerHTML = '<div class="ai-msg ai-msg--bot"><div class="ai-typing-dots"><span></span><span></span><span></span></div></div>';
    messagesBox.appendChild(typing);
    messagesBox.scrollTop = messagesBox.scrollHeight;

    try {
      const reply = await requestAssistantReply(text, language, intent);
      typing.remove();
      appendMessage(reply, "bot", true);
      conversation.push({ role: "assistant", content: reply, language });
    } catch (error) {
      typing.remove();
      appendMessage(localSalesReply(text, language, "default"), "bot", true);
      console.error("NEXEIO AI assistant fallback:", error);
    }
  }

  launcher.addEventListener("click", () => toggleChat());
  closeBtn?.addEventListener("click", () => toggleChat(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && widget.classList.contains("open")) {
      toggleChat(false);
    }
  });
  chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    handleUserMessage(chatInput.value);
  });

  setLanguage("en", true);
}

/* ==========================================================================
   7. PORTFOLIO DATA, LIVE TOUCH/DRAG SWIPE & GLASS PROJECT CASE-STUDY MODAL
   ========================================================================== */

const portfolioItems = [
  {
    title: "Real Estate Platform",
    category: "Web Design & Development",
    group: "web",
    theme: "realestate",
    date: "Completed • Oct 2026 (3 Weeks)",
    summary: "A high-speed interactive property showcase and lead-routing platform built for luxury real estate sales teams.",
    problem: "International buyers struggled with slow property listings and delayed WhatsApp follow-ups from sales agents.",
    execution: "Engineered a responsive web platform with instant map filtering, interactive 3D tour previews, and automated CRM lead assignment.",
    tags: ["Custom UI/UX", "Interactive Map", "Lead CRM"],
    slides: [
      { label: "01 / 03 • Property Showcase", variant: 0 },
      { label: "02 / 03 • Interactive Analytics", variant: 1 },
      { label: "03 / 03 • Mobile Lead Funnel", variant: 2 }
    ]
  },
  {
    title: "Perla Création",
    category: "E-commerce & Marketing",
    group: "brand",
    theme: "jewelry",
    date: "Completed • Aug 2026 (2 Weeks)",
    summary: "Luxury jewelry storefront paired with conversion-focused Meta advertising funnels and streamlined Cash-on-Delivery checkout.",
    problem: "High ad traffic was dropping off before checkout due to slow mobile product pages and multi-step order forms.",
    execution: "Redesigned the Shopify storefront with one-screen express ordering, studio product visuals, and pixel-tracked Meta ad campaigns.",
    tags: ["Shopify Store", "Meta Ads", "Conversion CRO"],
    slides: [
      { label: "01 / 03 • Luxury Storefront", variant: 0 },
      { label: "02 / 03 • Express Checkout", variant: 1 },
      { label: "03 / 03 • Ad Campaign ROAS", variant: 2 }
    ]
  },
  {
    title: "Clinic System",
    category: "Web App & Automation",
    group: "ai",
    theme: "clinic",
    date: "Completed • Nov 2026 (4 Weeks)",
    summary: "End-to-end medical clinic management platform unifying reception queues, instant prescription autocomplete, and billing.",
    problem: "Paper patient files and manual prescription writing caused long waiting room bottlenecks and billing errors.",
    execution: "Built a role-based Django & Python web system with instant first-letter medication autocomplete, live doctor queues, and automated PDF receipts.",
    tags: ["Python & Django", "Role-Based ERP", "PDF Automation"],
    slides: [
      { label: "01 / 03 • Doctor Dashboard", variant: 0 },
      { label: "02 / 03 • Smart Rx Autocomplete", variant: 1 },
      { label: "03 / 03 • Queue & Billing Flow", variant: 2 }
    ]
  },
  {
    title: "NEXEIO AI Suite",
    category: "AI Automation & CRM",
    group: "ai",
    theme: "ai",
    date: "Completed • Nov 2026 (3 Weeks)",
    summary: "24/7 multi-channel AI concierge and workflow automation engine connecting websites, WhatsApp, and sales pipelines.",
    problem: "Service businesses were losing over 45% of inbound leads outside working hours due to slow manual replies.",
    execution: "Architected automated n8n + LLM workflows that qualify prospects in Arabic and English, book calls, and sync directly with CRM.",
    tags: ["AI Agents", "n8n Workflows", "WhatsApp API"],
    slides: [
      { label: "01 / 03 • Neural Workflow Core", variant: 0 },
      { label: "02 / 03 • 24/7 Lead Qualification", variant: 1 },
      { label: "03 / 03 • Live Pipeline Sync", variant: 2 }
    ]
  },
  {
    title: "Halan Mobility App",
    category: "Brand Identity & UI/UX",
    group: "brand",
    theme: "halan",
    date: "Completed • Sep 2026 (2 Weeks)",
    summary: "Complete visual identity, app interface design, and launch system for an on-demand roadside assistance & towing app.",
    problem: "Drivers in urgent roadside situations needed a trustworthy, high-contrast interface capable of requesting help in under 15 seconds.",
    execution: "Crafted a bold obsidian-and-orange brand system with live GPS dispatch screens and one-tap emergency request UX.",
    tags: ["Brand Identity", "Mobile UI/UX", "Design System"],
    slides: [
      { label: "01 / 03 • Live Dispatch Screen", variant: 0 },
      { label: "02 / 03 • Visual Identity Kit", variant: 1 },
      { label: "03 / 03 • Driver Tracking UX", variant: 2 }
    ]
  },
  {
    title: "Jersey Development",
    category: "Corporate Web & 3D",
    group: "web",
    theme: "corporate",
    date: "Completed • Jul 2026 (3 Weeks)",
    summary: "Executive digital company profile and interactive project showcase for a modern real-estate development group.",
    problem: "Investors and partners lacked a centralized digital presentation showcasing architectural milestones and development timelines.",
    execution: "Designed an editorial glassmorphism web experience with interactive architectural specs and downloadable investor decks.",
    tags: ["Corporate Web", "Brand Profile", "Interactive UI"],
    slides: [
      { label: "01 / 03 • Architectural Hero", variant: 0 },
      { label: "02 / 03 • Masterplan Metrics", variant: 1 },
      { label: "03 / 03 • Investor Portal", variant: 2 }
    ]
  }
];

function drawProjectThumb(canvas, theme, variant = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  ctx.clearRect(0, 0, W, H);

  const fillFullBg = (bgStyle) => {
    ctx.fillStyle = bgStyle;
    ctx.fillRect(0, 0, W, H);
  };

  if (theme === "realestate") {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, variant === 1 ? "#2B2118" : "#26211D");
    bg.addColorStop(1, "#0F0E0D");
    fillFullBg(bg);
  } else if (theme === "jewelry") {
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 15, W * 0.5, H * 0.45, Math.max(W, H) * 0.65);
    bg.addColorStop(0, variant === 1 ? "#523116" : "#3D2614");
    bg.addColorStop(0.6, "#14100E");
    bg.addColorStop(1, "#070708");
    fillFullBg(bg);
  } else if (theme === "ai") {
    const bg = ctx.createRadialGradient(W * 0.55, H * 0.42, 10, W * 0.55, H * 0.42, Math.max(W, H) * 0.68);
    bg.addColorStop(0, variant === 2 ? "#4C220B" : "#3E1C0A");
    bg.addColorStop(0.55, "#161311");
    bg.addColorStop(1, "#0A0908");
    fillFullBg(bg);
  } else if (theme === "halan") {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#1D1A18");
    bg.addColorStop(1, "#0B0B0D");
    fillFullBg(bg);
  } else if (theme === "corporate") {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#2A211B");
    bg.addColorStop(1, "#0E0D0C");
    fillFullBg(bg);
  } else {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#241F1B");
    bg.addColorStop(1, "#0D0C0B");
    fillFullBg(bg);
  }

  // Uniformly center-scale 320x215 design space so both thumbnails and 640x360 modal slides stay sharp and centered
  const scale = Math.min(W / 320, H / 215);
  const offsetX = (W - 320 * scale) / 2;
  const offsetY = (H - 215 * scale) / 2;

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  if (theme === "realestate") {
    ctx.save();
    ctx.translate(50, 34);
    ctx.fillStyle = "#0B0C0E";
    ctx.beginPath();
    ctx.roundRect(0, 0, 220, 132, 10);
    ctx.fill();
    ctx.strokeStyle = variant === 2 ? "#FF6B00" : "#6B6660";
    ctx.lineWidth = 2;
    ctx.stroke();

    const scr = ctx.createLinearGradient(8, 8, 212, 124);
    scr.addColorStop(0, "#2D231B");
    scr.addColorStop(0.55, variant === 1 ? "#FF6B00" : "#D97B38");
    scr.addColorStop(1, "#171412");
    ctx.fillStyle = scr;
    ctx.fillRect(8, 8, 204, 116);

    ctx.fillStyle = "#181414";
    ctx.beginPath();
    ctx.moveTo(8, 124);
    ctx.lineTo(75, variant === 1 ? 44 : 58);
    ctx.lineTo(132, 92);
    ctx.lineTo(175, variant === 2 ? 36 : 48);
    ctx.lineTo(212, 124);
    ctx.closePath();
    ctx.fill();

    // Subtle glass property pill inside screen
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.roundRect(18, 18, 82, 22, 6);
    ctx.fill();
    ctx.fillStyle = "#FF8C32";
    ctx.beginPath();
    ctx.arc(28, 29, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#7A736C";
    ctx.beginPath();
    ctx.roundRect(-18, 132, 256, 9, 4);
    ctx.fill();
    ctx.restore();
  } else if (theme === "jewelry") {
    ctx.save();
    ctx.translate(160, 106);
    ctx.rotate(variant === 1 ? -0.15 : variant === 2 ? -0.48 : -0.32);
    ctx.strokeStyle = "#E7A95B";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.ellipse(0, 8, 66, 40, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#16161A";
    ctx.beginPath();
    ctx.arc(-14, -22, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#F7D399";
    ctx.lineWidth = 5;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? "#FFFFFF" : "#FFD9A0";
      ctx.beginPath();
      ctx.arc(-14 + Math.cos(a) * 28, -22 + Math.sin(a) * 28, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (theme === "ai") {
    ctx.save();
    ctx.translate(160, 106);
    ctx.strokeStyle = "rgba(255, 107, 0, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, variant === 1 ? 68 : 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.stroke();

    const angles = [0, 1.25, 2.5, 3.75, 5];
    angles.forEach((ang, idx) => {
      const r = variant === 1 ? 68 : 58;
      ctx.fillStyle = idx % 2 === 0 ? "#FF7A1A" : "#FFFFFF";
      ctx.beginPath();
      ctx.arc(Math.cos(ang + variant * 0.4) * r, Math.sin(ang + variant * 0.4) * r, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    const core = ctx.createLinearGradient(-22, -22, 22, 22);
    core.addColorStop(0, "#FF8A2B");
    core.addColorStop(1, "#FF4D00");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.roundRect(-20, -20, 40, 40, 12);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (theme === "halan") {
    ctx.save();
    ctx.translate(variant === 1 ? 92 : 108, 30);
    ctx.fillStyle = "#111216";
    ctx.beginPath();
    ctx.roundRect(0, 0, variant === 1 ? 136 : 104, 152, 18);
    ctx.fill();
    ctx.strokeStyle = "#FF6B00";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = "#FF8C2E";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, 110);
    ctx.bezierCurveTo(35, 70, 68, 82, 82, 38);
    ctx.stroke();

    ctx.fillStyle = "#FF5900";
    ctx.beginPath();
    ctx.arc(82, 38, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (theme === "corporate") {
    ctx.save();
    ctx.translate(74, 38);
    ctx.fillStyle = "#1C1917";
    ctx.fillRect(18, 28, 42, 102);
    ctx.fillStyle = "#2C2723";
    ctx.fillRect(68, 10, 52, 120);
    ctx.fillStyle = variant === 1 ? "#FF6B00" : "#D97724";
    ctx.fillRect(128, 44, 44, 86);

    ctx.fillStyle = "rgba(255,255,255,0.22)";
    for (let r = 0; r < 5; r++) {
      ctx.fillRect(78, 22 + r * 18, 32, 4);
    }
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(36, 34);
    ctx.fillStyle = "#151311";
    ctx.beginPath();
    ctx.roundRect(0, 0, 248, 146, 10);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.stroke();

    ctx.fillStyle = "#231E1A";
    ctx.fillRect(14, 16, 65, 42);
    ctx.fillRect(88, 16, 65, 42);
    ctx.fillRect(162, 16, 72, 42);

    ctx.fillStyle = "#FF8C24";
    ctx.fillRect(22, 42, 34, 6);
    ctx.fillStyle = "#FF5900";
    ctx.fillRect(96, 42, 42, 6);
    ctx.fillStyle = "#F59E0B";
    ctx.fillRect(170, 42, 38, 6);

    ctx.fillStyle = "#1C1815";
    ctx.fillRect(14, 68, 220, 62);
    ctx.strokeStyle = "#FF7A1A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(24, 114);
    ctx.lineTo(68, variant === 1 ? 82 : 96);
    ctx.lineTo(112, 104);
    ctx.lineTo(164, 82);
    ctx.lineTo(220, variant === 2 ? 74 : 88);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/* Glass Project Case-Study Modal Controller */
function initProjectCaseStudyModal() {
  const modalBackdrop = document.getElementById("projectDetailModal");
  if (!modalBackdrop) return null;

  const closeBtn = document.getElementById("closeProjectModal");
  const galleryShell = document.getElementById("pmGalleryShell");
  const galleryTrack = document.getElementById("pmGalleryTrack");
  const galleryDots = document.getElementById("pmGalleryDots");
  const prevSlideBtn = document.getElementById("pmPrevSlide");
  const nextSlideBtn = document.getElementById("pmNextSlide");
  const slideLabel = document.getElementById("pmSlideLabel");
  const categoryEl = document.getElementById("pmCategory");
  const dateEl = document.getElementById("pmDate");
  const titleEl = document.getElementById("pmTitle");
  const summaryEl = document.getElementById("pmSummary");
  const problemEl = document.getElementById("pmProblem");
  const executionEl = document.getElementById("pmExecution");
  const tagsEl = document.getElementById("pmTags");
  const startSimilarBtn = document.getElementById("pmStartSimilarBtn");

  let activeProject = null;
  let activeSlide = 0;
  let modalSlideTimer = null;

  function setModalSlide(index) {
    if (!activeProject) return;
    const totalSlides = activeProject.slides.length;
    activeSlide = ((index % totalSlides) + totalSlides) % totalSlides;

    galleryTrack.style.transform = `translate3d(-${activeSlide * 100}%, 0, 0)`;
    galleryTrack.querySelectorAll(".pm-gallery-slide").forEach((slide, idx) => {
      slide.classList.toggle("is-active", idx === activeSlide);
    });
    galleryDots?.querySelectorAll(".pm-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === activeSlide);
    });
    if (slideLabel) {
      slideLabel.textContent = activeProject.slides[activeSlide].label;
    }
  }

  function startModalGalleryAutoPlay() {
    stopModalGalleryAutoPlay();
    modalSlideTimer = setInterval(() => {
      setModalSlide(activeSlide + 1);
    }, 2600);
  }

  function stopModalGalleryAutoPlay() {
    if (modalSlideTimer) {
      clearInterval(modalSlideTimer);
      modalSlideTimer = null;
    }
  }

  function openProjectModal(project) {
    activeProject = project;
    activeSlide = 0;

    categoryEl.textContent = project.category;
    dateEl.textContent = project.date;
    titleEl.textContent = project.title;
    summaryEl.textContent = project.summary;
    problemEl.textContent = project.problem;
    executionEl.textContent = project.execution;

    tagsEl.innerHTML = project.tags.map((t) => `<span>${t}</span>`).join("");

    galleryTrack.innerHTML = "";
    project.slides.forEach((s, idx) => {
      const slideDiv = document.createElement("div");
      slideDiv.className = `pm-gallery-slide${idx === 0 ? " is-active" : ""}`;
      slideDiv.innerHTML = `<canvas width="640" height="360"></canvas>`;
      galleryTrack.appendChild(slideDiv);
      drawProjectThumb(slideDiv.querySelector("canvas"), project.theme, s.variant);
    });

    const modalBox = modalBackdrop.querySelector(".project-modal-box");
    if (modalBox) modalBox.scrollTop = 0;

    setModalSlide(0);
    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    startModalGalleryAutoPlay();
  }

  function closeProjectModal() {
    stopModalGalleryAutoPlay();
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  prevSlideBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    setModalSlide(activeSlide - 1);
    startModalGalleryAutoPlay();
  });

  nextSlideBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    setModalSlide(activeSlide + 1);
    startModalGalleryAutoPlay();
  });

  galleryDots?.querySelectorAll(".pm-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = parseInt(dot.getAttribute("data-slide"), 10) || 0;
      setModalSlide(idx);
      startModalGalleryAutoPlay();
    });
  });

  let mStartX = 0;
  let mDragging = false;
  galleryShell?.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".pm-dot") || e.target.closest(".pm-nav-btn")) return;
    mStartX = e.clientX;
    mDragging = true;
    stopModalGalleryAutoPlay();
  });
  galleryShell?.addEventListener("pointerup", (e) => {
    if (!mDragging) return;
    mDragging = false;
    const dx = e.clientX - mStartX;
    if (dx < -40) setModalSlide(activeSlide + 1);
    else if (dx > 40) setModalSlide(activeSlide - 1);
    startModalGalleryAutoPlay();
  });

  closeBtn?.addEventListener("click", closeProjectModal);
  startSimilarBtn?.addEventListener("click", () => {
    const projectTitle = activeProject?.title || "a similar project";
    const groupMap = { web: "Web & Platforms", ai: "AI Automation", brand: "Brand & Growth" };
    const mappedFocus = groupMap[activeProject?.group] || "Web & Platforms";
    closeProjectModal();
    prefillContactInquiry(`building a project like "${projectTitle}"`, mappedFocus);
  });

  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeProjectModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop.classList.contains("open")) {
      closeProjectModal();
    }
  });

  return { openProjectModal };
}

function initPortfolioSection() {
  const layout = document.getElementById("portfolioLayout");
  const track = document.getElementById("portfolioTrack");
  const viewport = document.getElementById("portfolioViewport");
  const dotsWrap = document.getElementById("portfolioDots");
  const fullBtn = document.getElementById("viewFullPortfolioBtn");
  const fullBtnText = document.getElementById("viewFullPortfolioText");
  const fullBtnArrow = document.getElementById("viewFullPortfolioArrow");
  const filtersBox = document.getElementById("portfolioFilters");

  if (!track || !layout || !viewport) return;

  const modalController = initProjectCaseStudyModal();
  const total = portfolioItems.length;
  let currentIndex = 0;
  let isFullMode = false;
  let activeFilter = "all";
  let isAnimating = false;
  let autoSlideTimer = null;
  let suppressClick = false;

  function createProjectCard(item, delayIndex = 0) {
    const card = document.createElement("article");
    card.className = "project-card";
    card.style.animationDelay = `${delayIndex * 0.06}s`;
    card.innerHTML = `
      <canvas width="320" height="215"></canvas>
      <div class="project-overlay">
        <div class="project-meta">
          <h3>${item.title}</h3>
          <span>${item.category}</span>
        </div>
        <button type="button" class="project-link-btn" aria-label="Open ${item.title} details">↗</button>
      </div>
    `;
    drawProjectThumb(card.querySelector("canvas"), item.theme, 0);

    const openBtn = card.querySelector(".project-link-btn");
    openBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      stopAutoSlide();
      modalController?.openProjectModal(item);
    });

    card.addEventListener("click", (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      stopAutoSlide();
      modalController?.openProjectModal(item);
    });

    return card;
  }

  function updateDots() {
    if (!dotsWrap) return;
    const normalized = ((currentIndex % total) + total) % total;
    const activeDotIndex = Math.floor(normalized / 2);
    dotsWrap.querySelectorAll(".port-dot").forEach((dot, idx) => {
      dot.classList.toggle("active", idx === activeDotIndex);
    });
  }

  function getStepWidth() {
    const firstCard = track.querySelector(".project-card");
    if (!firstCard) return 0;
    return firstCard.getBoundingClientRect().width + 18;
  }

  function applyTrackPosition(animate = true, extraDragPx = 0) {
    if (isFullMode) {
      track.style.transition = "none";
      track.style.transform = "none";
      return;
    }
    const step = getStepWidth();
    const offsetPx = currentIndex * step - extraDragPx;
    track.style.transition = animate
      ? "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)"
      : "none";
    track.style.transform = `translate3d(${-offsetPx}px, 0, 0)`;
    updateDots();
  }

  function renderCarouselMode() {
    track.innerHTML = "";
    const loopItems = [...portfolioItems, ...portfolioItems.slice(0, 3)];
    loopItems.forEach((item) => {
      track.appendChild(createProjectCard(item));
    });
    currentIndex = 0;
    applyTrackPosition(false);
  }

  function renderFullGridMode() {
    track.innerHTML = "";
    const filtered = activeFilter === "all"
      ? portfolioItems
      : portfolioItems.filter((item) => item.group === activeFilter);

    filtered.forEach((item, idx) => {
      track.appendChild(createProjectCard(item, idx));
    });
    track.style.transition = "none";
    track.style.transform = "none";
  }

  function slideNext() {
    if (isFullMode || isAnimating) return;
    isAnimating = true;
    currentIndex += 1;
    applyTrackPosition(true);
  }

  function slidePrev() {
    if (isFullMode || isAnimating) return;
    isAnimating = true;
    if (currentIndex <= 0) {
      currentIndex = total;
      applyTrackPosition(false);
      void track.offsetWidth;
    }
    currentIndex -= 1;
    applyTrackPosition(true);
  }

  track.addEventListener("transitionend", () => {
    isAnimating = false;
    if (!isFullMode && currentIndex >= total) {
      currentIndex = 0;
      applyTrackPosition(false);
    }
  });

  function startAutoSlide() {
    stopAutoSlide();
    if (isFullMode || document.hidden) return;
    autoSlideTimer = setInterval(() => {
      if (!document.hidden) slideNext();
    }, 3000);
  }

  function stopAutoSlide() {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  }

  let isPointerDown = false;
  let dragStartX = 0;
  let dragDeltaX = 0;

  viewport.addEventListener("pointerdown", (e) => {
    if (isFullMode || e.target.closest(".project-link-btn")) return;
    isPointerDown = true;
    suppressClick = false;
    dragStartX = e.clientX;
    dragDeltaX = 0;
    isAnimating = false;

    if (currentIndex >= total) {
      currentIndex = 0;
      applyTrackPosition(false);
    }

    viewport.classList.add("is-dragging");
    stopAutoSlide();
  });

  window.addEventListener("pointermove", (e) => {
    if (!isPointerDown || isFullMode) return;
    dragDeltaX = e.clientX - dragStartX;
    if (Math.abs(dragDeltaX) > 18) {
      suppressClick = true;
    }
    if (currentIndex === 0 && dragDeltaX > 0) {
      currentIndex = total;
    }
    applyTrackPosition(false, dragDeltaX);
  }, { passive: true });

  function finishPointerDrag() {
    if (!isPointerDown) return;
    isPointerDown = false;
    viewport.classList.remove("is-dragging");

    if (isFullMode) return;

    if (dragDeltaX < -45) {
      slideNext();
    } else if (dragDeltaX > 45) {
      slidePrev();
    } else {
      applyTrackPosition(true, 0);
    }

    setTimeout(() => {
      suppressClick = false;
    }, 80);
    startAutoSlide();
  }

  window.addEventListener("pointerup", finishPointerDrag);
  window.addEventListener("pointercancel", finishPointerDrag);

  let wheelLock = false;
  viewport.addEventListener("wheel", (e) => {
    if (isFullMode) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) {
      e.preventDefault();
      if (wheelLock) return;
      wheelLock = true;
      stopAutoSlide();
      if (e.deltaX > 0) slideNext();
      else slidePrev();
      setTimeout(() => {
        wheelLock = false;
        startAutoSlide();
      }, 450);
    }
  }, { passive: false });

  viewport.addEventListener("mouseenter", stopAutoSlide);
  viewport.addEventListener("mouseleave", () => {
    if (!isPointerDown) startAutoSlide();
  });

  dotsWrap?.querySelectorAll(".port-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      if (isFullMode) return;
      const dotIdx = parseInt(dot.getAttribute("data-dot"), 10) || 0;
      isAnimating = false;
      currentIndex = dotIdx * 2;
      applyTrackPosition(true);
      startAutoSlide();
    });
  });

  fullBtn?.addEventListener("click", () => {
    isFullMode = !isFullMode;
    layout.classList.toggle("is-full-portfolio", isFullMode);
    fullBtn.setAttribute("aria-expanded", String(isFullMode));

    if (isFullMode) {
      stopAutoSlide();
      filtersBox.hidden = false;
      fullBtnText.textContent = "Back to Slider";
      fullBtnArrow.textContent = "↑";
      renderFullGridMode();
    } else {
      filtersBox.hidden = true;
      fullBtnText.textContent = "View Full Portfolio";
      fullBtnArrow.textContent = "↗";
      renderCarouselMode();
      startAutoSlide();
    }
    window.dispatchEvent(new Event("resize"));
  });

  filtersBox?.querySelectorAll(".port-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      filtersBox.querySelectorAll(".port-filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter") || "all";
      renderFullGridMode();
    });
  });

  window.addEventListener("resize", () => {
    if (!isFullMode) {
      applyTrackPosition(false);
    }
  }, { passive: true });

  renderCarouselMode();
  const portfolioVisibilityObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !isFullMode) startAutoSlide();
      else stopAutoSlide();
    });
  }, { threshold: 0.15 });
  portfolioVisibilityObserver.observe(viewport);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAutoSlide();
    else if (!isFullMode) startAutoSlide();
  });
}

/* ==========================================================================
   8. CLIENT TESTIMONIALS GRID + PREVIOUS / NEXT CONTROLS
   ========================================================================== */

function buildClientAvatarSVG(type, bg1, bg2) {
  if (type === "man1") {
    return `
      <svg viewBox="0 0 64 64" fill="none">
        <defs><linearGradient id="avM1" x1="0" y1="0" x2="64" y2="64"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
        <rect width="64" height="64" fill="url(#avM1)"/>
        <circle cx="32" cy="24" r="11" fill="#F2C6A0"/>
        <path d="M21 22c0-7 5-12 11-12s11 5 11 12c-2-3-5-4-11-4s-9 1-11 4z" fill="#1B1B22"/>
        <path d="M24 27c2 4 14 4 16 0v3c0 4-4 7-8 7s-8-3-8-7v-3z" fill="#2A262B"/>
        <path d="M14 60c2-11 9-16 18-16s16 5 18 16H14z" fill="#181A20"/>
        <path d="M28 44l4 8 4-8" fill="#FFFFFF"/>
      </svg>
    `;
  }
  if (type === "woman1") {
    return `
      <svg viewBox="0 0 64 64" fill="none">
        <defs><linearGradient id="avW1" x1="0" y1="0" x2="64" y2="64"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
        <rect width="64" height="64" fill="url(#avW1)"/>
        <path d="M18 28c0-10 6-17 14-17s14 7 14 17v13H18V28z" fill="#231B18"/>
        <circle cx="32" cy="25" r="10.5" fill="#F5CFB0"/>
        <path d="M14 60c2-11 9-16 18-16s16 5 18 16H14z" fill="#27242C"/>
        <circle cx="32" cy="48" r="2.2" fill="#FF8C32"/>
      </svg>
    `;
  }
  if (type === "man2") {
    return `
      <svg viewBox="0 0 64 64" fill="none">
        <defs><linearGradient id="avM2" x1="0" y1="0" x2="64" y2="64"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
        <rect width="64" height="64" fill="url(#avM2)"/>
        <circle cx="32" cy="24" r="11" fill="#E8B892"/>
        <path d="M21 21c1-6 5-10 11-10s10 4 11 10c-3-2-7-3-11-3s-8 1-11 3z" fill="#15151A"/>
        <path d="M14 60c2-11 9-16 18-16s16 5 18 16H14z" fill="#211D1A"/>
        <path d="M29 44h6v10h-6z" fill="#FF6B00"/>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 64 64" fill="none">
      <defs><linearGradient id="avLogo" x1="0" y1="0" x2="64" y2="64"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
      <rect width="64" height="64" fill="url(#avLogo)"/>
      <polygon points="32,14 48,32 32,50 16,32" stroke="#FF7A1A" stroke-width="3" fill="rgba(255,255,255,0.08)"/>
      <circle cx="32" cy="32" r="5" fill="#FFFFFF"/>
    </svg>
  `;
}

const testimonialItems = [
  {
    quote: "“Professional, creative, and results-driven. NEXEIO helped us grow our brand and reach new markets.”",
    name: "Dubai Realty",
    role: "Real Estate",
    avatarSVG: buildClientAvatarSVG("man1", "#3B2D25", "#141418")
  },
  {
    quote: "“A reliable partner for web, marketing, and automation. The quality and support are outstanding.”",
    name: "Perla Création",
    role: "E-commerce",
    avatarSVG: buildClientAvatarSVG("woman1", "#3D291C", "#16161B")
  },
  {
    quote: "“They delivered more than we expected. A real team that understands business growth.”",
    name: "Clinic Project",
    role: "Healthcare",
    avatarSVG: buildClientAvatarSVG("man2", "#35281F", "#141210")
  },
  {
    quote: "“Our new brand identity and mobile dispatch UX elevated customer trust from day one.”",
    name: "Halan Mobility",
    role: "Tech & Mobility",
    avatarSVG: buildClientAvatarSVG("logo", "#3A2315", "#121216")
  },
  {
    quote: "“Clean architecture, fast delivery, and crystal-clear communication throughout the entire build.”",
    name: "Jersey Development",
    role: "Corporate Group",
    avatarSVG: buildClientAvatarSVG("man1", "#332924", "#141210")
  },
  {
    quote: "“Their AI workflows cut our manual operations by 70% while doubling qualified inbound leads.”",
    name: "Apex Logistics",
    role: "Enterprise Automation",
    avatarSVG: buildClientAvatarSVG("logo", "#2D231D", "#121216")
  }
];

function initTestimonialsSection() {
  const grid = document.getElementById("testimonialsGrid");
  const dots = document.getElementById("testimonialsDots");

  if (!grid) return;

  let startIndex = 0;
  let autoTimer = null;
  let lastCount = 0;

  function getVisibleCount() {
    if (window.innerWidth <= 767) return 1;
    if (window.innerWidth <= 1080) return 2;
    return 3;
  }

  function renderTestimonials() {
    const count = getVisibleCount();
    lastCount = count;
    const total = testimonialItems.length;
    grid.innerHTML = "";

    if (dots) {
      const dotCount = dots.children.length;
      const activeDot = Math.floor(startIndex / (count === 1 ? 1 : 2)) % dotCount;
      [...dots.children].forEach((dot, index) => {
        dot.classList.toggle("is-active", index === activeDot);
      });
    }

    for (let i = 0; i < count; i++) {
      const item = testimonialItems[(startIndex + i) % total];
      const card = document.createElement("article");
      card.className = "testimonial-card";
      card.style.animationDelay = `${i * 0.06}s`;
      card.innerHTML = `
        <div>
          <div class="quote-mark">“</div>
          <p class="testimonial-text">${item.quote}</p>
        </div>
        <div class="testimonial-author">
          <div class="author-avatar">${item.avatarSVG}</div>
          <div class="author-info">
            <h4>${item.name}</h4>
            <span>${item.role}</span>
          </div>
        </div>
      `;
      grid.appendChild(card);
    }
  }

  function nextTestimonials() {
    startIndex = (startIndex + 1) % testimonialItems.length;
    renderTestimonials();
  }

  function prevTestimonials() {
    startIndex = (startIndex - 1 + testimonialItems.length) % testimonialItems.length;
    renderTestimonials();
  }

  function startAuto() {
    stopAuto();
    if (document.hidden) return;
    autoTimer = setInterval(() => {
      if (!document.hidden) nextTestimonials();
    }, 4500);
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  if (dots) {
    [...dots.children].forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        const step = getVisibleCount() === 1 ? 1 : 2;
        startIndex = (idx * step) % testimonialItems.length;
        renderTestimonials();
        startAuto();
      });
    });
  }

  let touchStartX = 0;
  let isSwipingTestimonials = false;
  grid.addEventListener("pointerdown", (e) => {
    touchStartX = e.clientX;
    isSwipingTestimonials = true;
    stopAuto();
  });
  grid.addEventListener("pointerup", (e) => {
    if (!isSwipingTestimonials) return;
    isSwipingTestimonials = false;
    const dx = e.clientX - touchStartX;
    if (dx < -40) nextTestimonials();
    else if (dx > 40) prevTestimonials();
    startAuto();
  });
  grid.addEventListener("pointercancel", () => {
    isSwipingTestimonials = false;
  });

  grid.addEventListener("mouseenter", stopAuto);
  grid.addEventListener("mouseleave", startAuto);
  window.addEventListener("resize", () => {
    if (getVisibleCount() !== lastCount) {
      renderTestimonials();
    }
  }, { passive: true });

  renderTestimonials();
  const testimonialsObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) startAuto();
      else stopAuto();
    });
  }, { threshold: 0.15 });
  testimonialsObserver.observe(grid);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAuto();
    else startAuto();
  });
}

/* ==========================================================================
   9. CONTACT FORM TOPIC SELECTOR & WEB3FORMS AJAX SUBMISSION
   ========================================================================== */

function initContactForm() {
  const form = document.getElementById("contactForm");
  const pillsWrap = document.getElementById("contactTopicPills");
  const submitBtn = document.getElementById("contactSubmitBtn");
  const submitText = document.getElementById("submitBtnText");
  const feedback = document.getElementById("contactFormFeedback");
  const selectedServiceInput = document.getElementById("selectedServiceInput");

  // Production contact configuration (Web3Forms public form access key)
  const CONTACT_RECEIVER_EMAIL = window.NEXEIO_CONTACT_EMAIL || "sadekiyounes@gmail.com";
  const WHATSAPP_URL = "https://wa.me/213699060399";
  const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
  const WEB3FORMS_ACCESS_KEY = window.NEXEIO_WEB3FORMS_KEY || "5f257eda-902a-473e-8107-5748e2d3f57c";
  // Optional n8n CRM automation webhook (configure window.NEXEIO_N8N_WEBHOOK to enable)
  const N8N_WEBHOOK_URL = window.NEXEIO_N8N_WEBHOOK || "";

  function showFeedback(message, isError = false, allowHtml = false) {
    if (!feedback) return;
    feedback.classList.toggle("contact-form-feedback--error", isError);
    if (allowHtml) feedback.innerHTML = message;
    else feedback.textContent = message;
    feedback.hidden = false;
  }

  if (pillsWrap) {
    pillsWrap.querySelectorAll(".contact-topic-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const topic = btn.getAttribute("data-topic") || "";
        selectContactTopic(topic);
      });
    });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (feedback) feedback.hidden = true;

      const honey = form.querySelector('input[name="_honey"]')?.value?.trim() || "";
      if (honey) return; // Silently drop bot submissions

      const selectedService = selectedServiceInput?.value?.trim() || "Web & Platforms";
      const name = form.querySelector('input[name="name"]')?.value?.trim() || "";
      const email = form.querySelector('input[name="email"]')?.value?.trim() || "";
      const phone = form.querySelector('input[name="phone"]')?.value?.trim() || "";
      const message = form.querySelector('textarea[name="message"]')?.value?.trim() || "";

      if (!name || !email || !phone || !message) {
        showFeedback("Please complete your name, email, phone/WhatsApp, and project details.", true);
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFeedback("Please enter a valid email address so we can reply to you.", true);
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitText) submitText.textContent = "Sending...";

      const payload = {
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `New NEXEIO Inquiry — ${selectedService}`,
        from_name: "NEXEIO Website",
        replyto: email,
        selected_service: selectedService,
        name,
        email,
        phone,
        message,
        botcheck: ""
      };

      try {
        const response = await fetch(WEB3FORMS_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(payload)
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === false) {
          throw new Error(result.message || `Web3Forms returned HTTP ${response.status}`);
        }

        // Optional non-blocking n8n CRM webhook forward
        if (N8N_WEBHOOK_URL) {
          fetch(N8N_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              event: "lead.contact_submitted",
              version: "1.0",
              timestamp: new Date().toISOString(),
              source: { site: window.location.hostname, page: window.location.pathname, lang: "en" },
              contact: { name, email, phone },
              payload: { selected_service: selectedService, message }
            })
          }).catch(() => {});
        }

        showFeedback("✓ Thank you! Your project brief has been sent. We’ll get back to you within 24 hours.", false);
        form.reset();
        selectContactTopic("Web & Platforms");
      } catch (err) {
        console.error("Contact submission error:", err);
        showFeedback(
          `We couldn’t send your message right now. Reach us directly via <a href="${WHATSAPP_URL}" target="_blank" rel="noopener noreferrer">WhatsApp</a> or <a href="mailto:${CONTACT_RECEIVER_EMAIL}">${CONTACT_RECEIVER_EMAIL}</a>.`,
          true,
          true
        );
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitText) submitText.textContent = "Send Message";
      }
    });
  }
}

/* ==========================================================================
   10. SHOWREEL MODAL
   ========================================================================== */

function initShowreelModal() {
  const openBtn = document.getElementById("openShowreel");
  const closeBtn = document.getElementById("closeShowreel");
  const modal = document.getElementById("showreelModal");

  if (!openBtn || !modal) return;

  function openModal() {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  openBtn.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });
}

/* ==========================================================================
   10A. LOAD THE DECORATIVE HERO IMAGE ON DESKTOP ONLY
   ========================================================================== */

function initResponsiveHeroArtwork() {
  const heroImage = document.querySelector(".hero-real-img[data-desktop-src]");
  if (!heroImage) return;

  const desktopQuery = window.matchMedia("(min-width: 768px)");

  function syncHeroImage() {
    if (desktopQuery.matches) {
      const desktopSrc = heroImage.getAttribute("data-desktop-src");
      if (desktopSrc && heroImage.getAttribute("src") !== desktopSrc) {
        heroImage.setAttribute("src", desktopSrc);
      }
    } else {
      // No src on phones: the large decorative image is not downloaded.
      heroImage.removeAttribute("src");
    }
  }

  syncHeroImage();

  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", syncHeroImage);
  } else {
    desktopQuery.addListener(syncHeroImage);
  }
}


/* ==========================================================================
   10B. NEXEIO INITIAL LOADER
   ========================================================================== */

function initNexeioPageLoader() {
  const loader = document.getElementById("nexeioPageLoader");

  const revealHero = () => {
    window.requestAnimationFrame(() => {
      document.body.classList.add("nexeio-hero-ready");
    });
  };

  if (!loader) {
    revealHero();
    return;
  }

  let completed = false;
  const finish = () => {
    if (completed) return;
    completed = true;
    window.setTimeout(() => {
      loader.classList.add("is-hidden");
      document.body.classList.remove("nexeio-loading");
      revealHero();
      window.setTimeout(() => loader.remove(), 450);
    }, 120);
  };

  finish();
}

/* ==========================================================================
   11. INITIALIZE EVERYTHING ON DOM READY
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initNexeioPageLoader();
  initResponsiveHeroArtwork();
  initNavigationAndProgress();
  initHeroAboutScrollAnimation();
  initScrollReveal();
  initMetricsCounter();
  initServicesSection();
  initProcessSection();
  initPortfolioSection();
  initTestimonialsSection();
  initContactForm();
  initShowreelModal();
  initAIAssistant();
});


/* NEXEIO footer year */
document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("footerYear");
  if (year) year.textContent = String(new Date().getFullYear());
});
