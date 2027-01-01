/* Bashademy Assistant: a free, self-contained chat widget.
   No external service, no API key, no usage limits.
   It answers common questions from the knowledge base below and
   hands anything else over to WhatsApp with the question pre-filled.
   To change an answer, edit the INTENTS list. */
(function () {
  'use strict';

  var WA_NUMBER = '94701421951';
  var script = document.currentScript;
  var BASE = script ? script.src.replace(/chatbot\.js(\?.*)?$/, '') : '/';
  function page(p) { return BASE + p; }
  function wa(text) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text); }

  var WA_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.02 3.2A12.7 12.7 0 0 0 5.1 22.37L3.4 28.6l6.38-1.67A12.8 12.8 0 1 0 16.02 3.2Zm0 23.3c-1.95 0-3.86-.52-5.53-1.5l-.4-.23-3.78.99 1.01-3.68-.26-.42a10.52 10.52 0 1 1 8.96 4.84Zm5.77-7.88c-.32-.16-1.9-.94-2.2-1.05-.3-.1-.52-.16-.74.16-.22.32-.84 1.05-1.03 1.27-.19.21-.38.24-.7.08-.32-.16-1.35-.5-2.58-1.59-.95-.84-1.59-1.88-1.78-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.56-.08-.16-.73-1.75-1-2.4-.27-.63-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.4-.3.32-1.14 1.11-1.14 2.7s1.17 3.13 1.33 3.35c.16.21 2.3 3.5 5.58 4.91.78.34 1.39.54 1.87.69.79.25 1.5.21 2.06.13.63-.1 1.9-.78 2.17-1.54.27-.75.27-1.4.19-1.54-.08-.13-.3-.21-.62-.37Z"/></svg>';
  function waButton(label, text) {
    return '<a class="bchat-cta" href="' + wa(text) + '" target="_blank" rel="noopener">' + WA_ICON + label + '</a>';
  }
  var BOOK = function () { return waButton('Book a free consultation', "Hello Bashademy, I'd like to book a free consultation about my business."); };

  /* ---------------- Knowledge base ---------------- */
  var INTENTS = [
    { id: 'greet', keys: ['hi', 'hello', 'hey', 'hiya', 'good morning', 'good afternoon', 'good evening', 'ayubowan', 'vanakkam', 'howdy'],
      answer: function () { return '<p>Hi there! 👋 How can I help today? You can ask about websites, SEO, social media, design or booking a free consultation.</p>'; },
      chips: ['Our services', 'Pricing', 'Book a free consultation'] },

    { id: 'services', keys: ['service', 'services', 'what do you do', 'what you do', 'offer', 'help with', 'what can you', 'provide', 'bashademy do'],
      answer: function () { return '<p>Bashademy is a creative digital company. We offer:</p><ul>' +
        '<li><a href="' + page('web-development.html') + '">Websites &amp; web apps</a>: fast, mobile-friendly sites</li>' +
        '<li><a href="' + page('seo-services.html') + '">SEO &amp; AI visibility</a>: get found on Google, Maps and AI assistants</li>' +
        '<li><a href="' + page('social-media-marketing.html') + '">Social media marketing</a>: content planned, created and managed</li>' +
        '<li><a href="' + page('services.html#brand') + '">Brand identity &amp; design</a>: logos, posters and product design</li>' +
        '<li><a href="' + page('services.html#photo-video') + '">Photo &amp; video</a>: photography, videos and reels</li>' +
        '<li><a href="' + page('services.html#strategy') + '">Digital strategy</a>: clear advice and next steps</li>' +
        '</ul>' +
        '<p>Which one would you like to know more about?</p>'; },
      chips: ['Websites', 'SEO & AI visibility', 'Social media', 'Brand & design', 'Photo & video'] },

    { id: 'website', keys: ['website', 'web site', 'web design', 'web development', 'landing page', 'redesign', 'new site', 'web app', 'webapp', 'ecommerce', 'e-commerce', 'online store', 'shop'],
      answer: function () { return '<p>We design and build fast, mobile-friendly websites and web apps that explain what you do clearly and make it easy for customers to contact you.</p>' +
        '<p>Every site is built with SEO in mind, and we can connect your forms, bookings and WhatsApp so every enquiry is captured. We also improve existing websites.</p>' +
        '<p><a href="' + page('web-development.html') + '">See our website service →</a></p>'; },
      chips: ['How much does a website cost?', 'How long does it take?', 'Book a free consultation'] },

    { id: 'seo', keys: ['seo', 'search engine', 'google', 'rank', 'ranking', 'first page', 'organic', 'keywords', 'google maps', 'business profile', 'local seo', 'found online', 'visibility', 'traffic'],
      answer: function () { return '<p>Our SEO &amp; AI visibility service helps customers find you on Google, Google Maps and in AI assistants. It includes:</p><ul>' +
        '<li>Technical SEO and site audits</li><li>On-page SEO and helpful content</li><li>Local SEO and your Google Business Profile</li><li>AI visibility for ChatGPT, Gemini and Perplexity</li></ul>' +
        '<p>We never promise a guaranteed #1 ranking, as no honest SEO provider can, but we do show you clear, measurable progress.</p>' +
        '<p><a href="' + page('seo-services.html') + '">See our SEO service →</a></p>'; },
      chips: ['What is AI visibility?', 'Get a free SEO review'] },

    { id: 'aivis', keys: ['ai visibility', 'chatgpt', 'chat gpt', 'gemini', 'perplexity', 'ai overview', 'ai search', 'recommended by ai', 'geo', 'llm'],
      answer: function () { return '<p>More and more people ask AI assistants like ChatGPT, Gemini and Perplexity for recommendations. <strong>AI visibility</strong> is how often, and how accurately, they mention your business.</p>' +
        '<p>We improve it with clear website content, structured data, consistent business information and mentions on trusted sites. Nobody can guarantee an AI will recommend you, but we can make you much easier to understand and trust.</p>'; },
      chips: ['Get a free SEO review', 'Our services'] },

    { id: 'seoreview', keys: ['seo review', 'seo audit', 'free review', 'free audit', 'audit my', 'check my website', 'review my website'],
      answer: function () { return '<p>Happy to take a look! Send us your website address on WhatsApp and we\'ll get back to you with a few quick wins.</p>' +
        waButton('Request a free SEO review', "Hello Bashademy, I'd like a free SEO review of my website: "); } },

    { id: 'automation', keys: ['automation', 'automate', 'automated', 'workflow', 'zapier', 'make.com', 'n8n', 'crm', 'ai agent', 'ai consultation'],
      answer: function () { return '<p>We don\'t offer AI automation as a service any more. We now focus on creative work: websites, SEO, social media marketing, design, photo and video.</p>'; },
      chips: ['Our services', 'Talk to a person'] },

    { id: 'chatbot', keys: ['chatbot', 'chat bot', 'bot', 'assistant', 'virtual assistant', 'are you human', 'are you a robot', 'are you ai', 'who are you'],
      answer: function () { return '<p>I\'m the Bashademy Assistant, a simple automated helper. 🙂 I can answer common questions, and the team can help with anything else on WhatsApp.</p>'; },
      chips: ['Our services', 'Talk to a person'] },

    { id: 'consult', keys: ['consultation', 'consult', 'consulting', 'advice', 'advise', 'strategy', 'digital strategy', 'business development', 'where to start', 'not sure'],
      answer: function () { return '<p>Our <strong>digital strategy</strong> service looks at your website, search visibility and social pages, then gives you a clear plan with priorities, so you know what to do first.</p>' +
        '<p>The first consultation is free.</p>' +
        BOOK(); } },

    { id: 'book', keys: ['book', 'booking a call', 'free consultation', 'free call', 'schedule', 'meeting', 'call me', 'appointment with you', 'get started', 'start a project', 'hire', 'work with you', 'interested', 'quote', 'proposal'],
      answer: function () { return '<p>Great! The easiest way is to message us on WhatsApp. Tell us a little about your business and what you\'d like to improve, and we\'ll arrange a free consultation.</p>' + BOOK(); } },

    { id: 'price', keys: ['price', 'prices', 'pricing', 'cost', 'costs', 'how much', 'budget', 'rate', 'rates', 'fee', 'fees', 'package', 'packages', 'cheap', 'expensive', 'affordable', 'charge', 'payment', 'pay'],
      answer: function () { return '<p>Every business is different, so we price each project after a short free consultation. That way you only pay for what you actually need.</p>' +
        '<p>Tell us what you have in mind and we\'ll send you a clear quote with no surprises.</p>' +
        waButton('Ask for a quote', "Hello Bashademy, I'd like a quote for: "); } },

    { id: 'time', keys: ['how long', 'timeline', 'turnaround', 'when can', 'how fast', 'how quickly', 'deadline', 'weeks', 'days', 'take to build'],
      answer: function () { return '<p>It depends on the size of the project. A poster or a simple website is much quicker than a large web app or a full SEO programme.</p>' +
        '<p>We\'ll give you a clear timeline in your quote after the free consultation. SEO is ongoing, and results build up over months rather than days.</p>'; },
      chips: ['Pricing', 'Book a free consultation'] },

    { id: 'holiday', keys: ['holiday', 'christmas', 'xmas', 'offer', 'offers', 'discount', 'deal', 'promo', 'promotion', 'special', 'new year', 'season'],
      answer: function () { return '<p>🎄 We have special holiday-season offers for small businesses on websites, SEO and social media. Message us on WhatsApp for the details.</p>' +
        waButton('Ask about the holiday offer', "Hello Bashademy, I'd like to hear about your holiday season offer for small businesses."); } },

    { id: 'work', keys: ['portfolio', 'examples', 'example', 'case study', 'case studies', 'previous work', 'past work', 'clients', 'your work', 'projects', 'results', 'reviews', 'testimonials'],
      answer: function () { return '<p>We\'re preparing detailed case studies with client-approved results. In the meantime, we\'re happy to walk you through relevant examples on a call.</p>' +
        '<p><a href="' + page('our-work.html') + '">Visit our work page →</a></p>' +
        waButton('Ask for examples', "Hello Bashademy, I'd like to see examples of your work."); } },

    { id: 'social', keys: ['social media', 'social media marketing', 'facebook', 'instagram', 'tiktok', 'linkedin', 'marketing', 'content creation', 'posts', 'captions', 'page management', 'manage my page'],
      answer: function () { return '<p>Yes! We plan, create and manage social media content: graphics, captions, photos and short videos that match your brand. You approve everything before it goes out.</p>' +
        '<p><a href="' + page('social-media-marketing.html') + '">See social media marketing →</a></p>'; },
      chips: ['Photo & video', 'Pricing', 'Book a free consultation'] },

    { id: 'ads', keys: ['ad campaign', 'ad campaigns', 'ads', 'paid ads', 'facebook ads', 'google ads', 'instagram ads', 'advertising', 'boost'],
      answer: function () { return '<p>We don\'t run paid ad campaigns at the moment. We can help you get noticed with social media content, SEO and a strong website.</p>'; },
      chips: ['Social media', 'SEO & AI visibility'] },

    { id: 'brand', keys: ['brand', 'branding', 'brand identity', 'logo', 'logos', 'design', 'designer', 'graphic design', 'poster', 'posters', 'flyer', 'product design'],
      answer: function () { return '<p>We design logos, brand identities, posters, social media designs and products, so your business looks the same everywhere.</p>' +
        '<p><a href="' + page('services.html#brand') + '">See brand &amp; design →</a></p>'; },
      chips: ['Photo & video', 'Pricing', 'Book a free consultation'] },

    { id: 'photo', keys: ['photo', 'photos', 'photography', 'photographer', 'photoshoot', 'video', 'videos', 'videography', 'videographer', 'reel', 'reels', 'filming'],
      answer: function () { return '<p>Yes, we do photography, videos and reels for websites and social pages. Tell us what you\'d like to show and we\'ll plan the shoot around it.</p>' +
        '<p><a href="' + page('services.html#photo-video') + '">See photo &amp; video →</a></p>'; },
      chips: ['Social media', 'Pricing', 'Book a free consultation'] },

    { id: 'creative', keys: ['creativity', 'creative', 'support creativity', 'artist', 'artists', 'maker', 'makers', 'creators'],
      answer: function () { return '<p>In two ways. <strong>We do it:</strong> we design websites, brands and content, and build our own products. <strong>We support it:</strong> we help people who make things get found, and share what we know through Bashademy Learn.</p>' +
        '<p><a href="' + page('about.html') + '">More about Bashademy →</a></p>'; },
      chips: ['Our services', 'Free tutorials'] },

    { id: 'location', keys: ['where are you', 'location', 'located', 'based', 'country', 'sri lanka', 'colombo', 'office', 'address', 'international', 'abroad', 'remote', 'overseas'],
      answer: function () { return '<p>We\'re based in Sri Lanka and work with clients online through WhatsApp, email and video calls, so we can help wherever your business is.</p>'; },
      chips: ['Book a free consultation'] },

    { id: 'small', keys: ['small business', 'startup', 'start-up', 'small company', 'sme', 'freelancer', 'shop owner', 'restaurant', 'salon', 'clinic', 'hotel', 'real estate'],
      answer: function () { return '<p>Yes, small and growing businesses are exactly who we work with. We keep things practical and affordable, and start with the changes that make the biggest difference for you.</p>'; },
      chips: ['Our services', 'Pricing'] },

    { id: 'human', keys: ['human', 'person', 'real person', 'agent', 'talk to someone', 'speak to', 'contact', 'phone', 'number', 'call', 'email', 'whatsapp', 'reach you', 'get in touch'],
      answer: function () { return '<p>Of course! You can reach the Bashademy team directly on WhatsApp at <strong>+94 70 142 1951</strong>.</p>' +
        waButton('Chat with the team', 'Hello Bashademy, '); } },

    { id: 'learn', keys: ['learn', 'learning', 'tutorial', 'tutorials', 'course', 'courses', 'lesson', 'lessons', 'youtube', 'video lessons', 'video tutorials', 'teach', 'education', 'study', 'class', 'classes', 'training'],
      answer: function () { return '<p>📚 <strong>Bashademy Learn</strong> has free video tutorials from our YouTube channel, with courses and interactive learning tools on the way.</p>' +
        '<p><a href="' + page('learn/index.html') + '">Go to Bashademy Learn →</a></p>' +
        '<p><a href="https://www.youtube.com/@Bashademy?sub_confirmation=1" target="_blank" rel="noopener">Subscribe on YouTube ↗</a></p>'; },
      chips: ['Our services', 'Talk to a person'] },

    { id: 'thanks', keys: ['thanks', 'thank you', 'thx', 'cheers', 'great', 'awesome', 'perfect', 'nice', 'ok', 'okay', 'cool'],
      answer: function () { return '<p>You\'re welcome! Is there anything else I can help with?</p>'; },
      chips: ['Our services', 'Book a free consultation'] },

    { id: 'bye', keys: ['bye', 'goodbye', 'see you', 'later', 'that is all', "that's all", 'nothing else'],
      answer: function () { return '<p>Thanks for stopping by! Have a great day. 👋</p>'; } }
  ];

  // Quick-reply chips map straight to an intent.
  var CHIP_MAP = {
    'Our services': 'services', 'Websites': 'website', 'SEO & AI visibility': 'seo', 'Social media': 'social',
    'Brand & design': 'brand', 'Photo & video': 'photo', 'Digital strategy': 'consult', 'Pricing': 'price', 'How much does a website cost?': 'price',
    'How long does it take?': 'time', 'What is AI visibility?': 'aivis', 'Get a free SEO review': 'seoreview',
    'Book a free consultation': 'book', 'Talk to a person': 'human', 'Holiday offer': 'holiday', 'Free tutorials': 'learn'
  };
  var START_CHIPS = ['Our services', 'Websites', 'SEO & AI visibility', 'Social media', 'Brand & design', 'Pricing', 'Talk to a person'];

  function norm(t) { return ' ' + t.toLowerCase().replace(/[^a-z0-9\s'.-]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function match(text) {
    var t = norm(text), best = null, bestScore = 0;
    INTENTS.forEach(function (intent, idx) {
      var score = 0;
      intent.keys.forEach(function (k) {
        if (t.indexOf(' ' + k + ' ') > -1 || (k.length > 4 && t.indexOf(k) > -1)) score += k.split(' ').length + (k.length > 6 ? 1 : 0);
      });
      // small-talk intents only win when nothing more specific matched
      if (/^(greet|thanks|bye)$/.test(intent.id)) score *= 0.6;
      if (score > bestScore) { bestScore = score; best = intent; }
    });
    return best;
  }
  function fallback(q) {
    return '<p>Good question! I\'m not sure I can answer that one properly, but the team can. Send it to us on WhatsApp and we\'ll reply personally.</p>' +
      waButton('Ask the team', 'Hello Bashademy, I have a question: ' + q);
  }

  /* ---------------- Widget ---------------- */
  var root = document.documentElement;
  var CHAT_ICON = '<svg class="bchat-open-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.48 3 2 6.92 2 11.75c0 2.47 1.18 4.7 3.08 6.29-.17 1.38-.78 2.6-1.75 3.48a.5.5 0 0 0 .37.86c2.13-.07 3.9-.86 5.12-1.84.99.24 2.05.36 3.18.36 5.52 0 10-3.92 10-8.75S17.52 3 12 3Zm-4.5 10a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Zm4.5 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Zm4.5 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5Z"/></svg>' +
    '<svg class="bchat-close-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12 5.7 16.89a1 1 0 1 0 1.41 1.41L12 13.41l4.89 4.89a1 1 0 0 0 1.41-1.41L13.41 12l4.89-4.89a1 1 0 0 0 0-1.4Z"/></svg>';

  var launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'bchat-launcher';
  launcher.setAttribute('aria-label', 'Open chat with Bashademy Assistant');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-controls', 'bchat-panel');
  launcher.innerHTML = CHAT_ICON + '<span class="bchat-badge" aria-hidden="true">1</span>';

  var teaser = document.createElement('div');
  teaser.className = 'bchat-teaser';
  teaser.textContent = 'Hi 👋 Questions about websites, SEO or social media? Ask me!';

  var panel = document.createElement('section');
  panel.className = 'bchat-panel';
  panel.id = 'bchat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Bashademy Assistant chat');
  panel.innerHTML =
    '<div class="bchat-head"><span class="bchat-avatar"><img src="' + page('assets/bashademy-logo.png') + '" alt=""></span>' +
    '<div class="bchat-title"><strong>Bashademy Assistant</strong><small>Replies instantly · Team on WhatsApp</small></div>' +
    '<button type="button" class="bchat-x" aria-label="Close chat">&times;</button></div>' +
    '<div class="bchat-log" role="log" aria-live="polite"></div>' +
    '<div class="bchat-chips"></div>' +
    '<form class="bchat-form" autocomplete="off"><label class="sr-only" for="bchat-input" style="position:absolute;left:-9999px">Type your message</label>' +
    '<input class="bchat-input" id="bchat-input" type="text" maxlength="300" placeholder="Type your question…">' +
    '<button class="bchat-send" type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.39 10.1 15.5 12 3.39 13.9z"/></svg></button></form>' +
    '<div class="bchat-foot">Automated assistant. For anything specific, our team replies on WhatsApp.</div>';

  document.body.appendChild(teaser);
  document.body.appendChild(panel);
  document.body.appendChild(launcher);

  var log = panel.querySelector('.bchat-log');
  var chipsBox = panel.querySelector('.bchat-chips');
  var form = panel.querySelector('.bchat-form');
  var input = panel.querySelector('.bchat-input');
  var history = [];
  var started = false;

  function save() { try { sessionStorage.setItem('bchatHistory', JSON.stringify(history.slice(-40))); } catch (e) {} }
  function load() { try { return JSON.parse(sessionStorage.getItem('bchatHistory') || '[]'); } catch (e) { return []; } }

  function addMsg(who, html, persist) {
    var div = document.createElement('div');
    div.className = 'bchat-msg ' + (who === 'user' ? 'bchat-user' : 'bchat-bot');
    if (who === 'user') div.textContent = html; else div.innerHTML = html;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    if (persist !== false) { history.push([who, html]); save(); }
  }
  function setChips(list) {
    chipsBox.innerHTML = '';
    (list || []).forEach(function (label) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'bchat-chip'; b.textContent = label;
      b.addEventListener('click', function () { ask(label, CHIP_MAP[label]); });
      chipsBox.appendChild(b);
    });
  }
  function reply(html, chips) {
    var typing = document.createElement('div');
    typing.className = 'bchat-typing'; typing.innerHTML = '<i></i><i></i><i></i>';
    typing.setAttribute('aria-label', 'Assistant is typing');
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    setChips([]);
    setTimeout(function () {
      typing.remove();
      addMsg('bot', html);
      setChips(chips || ['Our services', 'Book a free consultation', 'Talk to a person']);
    }, 550 + Math.min(html.length, 600));
  }
  function ask(text, intentId) {
    text = (text || '').trim();
    if (!text) return;
    addMsg('user', text);
    var intent = null;
    if (intentId) INTENTS.forEach(function (i) { if (i.id === intentId) intent = i; });
    if (!intent) intent = match(text);
    reply(intent ? intent.answer() : fallback(text), intent && intent.chips);
  }
  function start() {
    if (started) return; started = true;
    var past = load();
    if (past.length) {
      past.forEach(function (m) { addMsg(m[0], m[1], false); });
      history = past;
      setChips(START_CHIPS);
    } else {
      addMsg('bot', '<p>Hi, I\'m the Bashademy Assistant! 👋</p><p>I can tell you about our website, SEO, social media, design, photo and video services, or help you book a free consultation. What would you like to know?</p>');
      setChips(START_CHIPS);
    }
  }

  function open() {
    start();
    root.classList.add('bchat-is-open');
    launcher.setAttribute('aria-expanded', 'true');
    launcher.setAttribute('aria-label', 'Close chat');
    var badge = launcher.querySelector('.bchat-badge'); if (badge) badge.remove();
    teaser.classList.remove('show');
    try { sessionStorage.setItem('bchatOpened', '1'); } catch (e) {}
    setTimeout(function () { if (window.innerWidth > 680) input.focus(); }, 250);
  }
  function close() {
    root.classList.remove('bchat-is-open');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-label', 'Open chat with Bashademy Assistant');
    launcher.focus();
  }
  launcher.addEventListener('click', function () { root.classList.contains('bchat-is-open') ? close() : open(); });
  panel.querySelector('.bchat-x').addEventListener('click', close);
  teaser.addEventListener('click', open);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('bchat-is-open')) close(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; ask(v); });

  // Gentle teaser after 12 seconds, once per visit, not while the holiday popup is open.
  var openedBefore = false;
  try { openedBefore = sessionStorage.getItem('bchatOpened') === '1'; } catch (e) {}
  if (openedBefore) { var b = launcher.querySelector('.bchat-badge'); if (b) b.remove(); }
  else setTimeout(function () {
    if (!root.classList.contains('bchat-is-open') && !root.classList.contains('holiday-open')) {
      teaser.classList.add('show');
      setTimeout(function () { teaser.classList.remove('show'); }, 9000);
    }
  }, 12000);

  // Let other parts of the site open the chat: any element with data-open-chat.
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-open-chat]');
    if (t) { e.preventDefault(); open(); }
  });
})();
