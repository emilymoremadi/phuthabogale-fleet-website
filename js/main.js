// Phuthabogale Fleet - Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // Mobile Navigation Toggle
  const toggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      toggle.setAttribute('aria-expanded', navLinks.classList.contains('open'));
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
      });
    });
  }

  // Header scroll effect
  const header = document.querySelector('.header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // Active nav underline only on Home page
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href');
    if ((currentPage === 'index.html' || currentPage === '') && href === 'index.html') {
      link.classList.add('active');
    }
  });

  // Contact / Quote Form handling (client-side validation + mailto fallback)
  const forms = document.querySelectorAll('.contact-form, .quote-form');
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      e.preventDefault();

      // Basic validation
      const required = form.querySelectorAll('[required]');
      let valid = true;
      required.forEach(field => {
        if (!field.value.trim()) {
          valid = false;
          field.style.borderColor = '#e74c3c';
        } else {
          field.style.borderColor = '';
        }
      });

      if (!valid) {
        alert('Please fill in all required fields.');
        return;
      }

      // Collect data
      const formData = new FormData(form);
      let body = '';
      for (let [key, value] of formData.entries()) {
        body += `${key}: ${value}\n`;
      }

      // Create mailto link as simple submission method
      const subject = form.classList.contains('quote-form')
        ? 'Quote Request - Phuthabogale Fleet'
        : 'Contact Enquiry - Phuthabogale Fleet';

      const mailto = `mailto:phuthabogalefleet@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      // Show success message
      const successMsg = document.createElement('div');
      successMsg.style.cssText = 'background:#1A7F4B;color:white;padding:1rem;border-radius:8px;margin-top:1rem;text-align:center;';
      successMsg.innerHTML = '<strong>Thank you!</strong> Your request has been prepared. Opening your email client...';
      form.appendChild(successMsg);

      // Open mail client
      window.location.href = mailto;

      // Reset form after short delay
      setTimeout(() => {
        form.reset();
        successMsg.remove();
      }, 4000);
    });
  });

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Animated counter for stats
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(ease * target);
      if (prefix) {
        el.textContent = prefix + value + suffix;
      } else {
        el.textContent = value + suffix;
      }
      if (progress < 1) requestAnimationFrame(update);
      else {
        if (prefix) el.textContent = prefix + target + suffix;
        else el.textContent = target + suffix;
      }
    }
    requestAnimationFrame(update);
  }

  const statNumbers = document.querySelectorAll('.hero-stats .number[data-count]');
  if (statNumbers.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    statNumbers.forEach(el => observer.observe(el));
  }

  // Chatbot
  initChatbot();
});

function initChatbot() {
  // Circular corner buttons — only visible when footer is in view
  const fab = document.createElement('button');
  fab.className = 'chatbot-fab footer-only-float';
  fab.setAttribute('aria-label', 'Open chat');
  fab.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;

  const panel = document.createElement('div');
  panel.className = 'chatbot-panel';
  panel.innerHTML = `
    <div class="chatbot-header">
      <div>
        <strong>Phuthabogale Fleet</strong>
        <span>Online · Usually replies instantly</span>
      </div>
      <button class="chatbot-close" aria-label="Close chat">×</button>
    </div>
    <div class="chatbot-messages" id="chatMessages"></div>
    <div class="chatbot-quick">
      <button type="button" data-q="services">Our Services</button>
      <button type="button" data-q="fleet">Fleet Capacity</button>
      <button type="button" data-q="quote">Request a Quote</button>
      <button type="button" data-q="contact">Contact Details</button>
      <button type="button" data-q="hours">Operating Hours</button>
    </div>
    <form class="chatbot-input">
      <input type="text" placeholder="Type a message..." id="chatInput" autocomplete="off">
      <button type="submit" aria-label="Send">➤</button>
    </form>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  // WhatsApp float: mark for footer-only visibility
  const wa = document.querySelector('.float-whatsapp');
  if (wa) wa.classList.add('footer-only-float');

  // Show circular buttons only when footer is visible
  const footer = document.querySelector('footer');
  function setFloatVisible(show) {
    document.querySelectorAll('.footer-only-float').forEach(el => {
      if (show) el.classList.add('is-visible');
      else el.classList.remove('is-visible');
    });
  }
  if (footer && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => setFloatVisible(entry.isIntersecting));
    }, { threshold: 0.15 });
    io.observe(footer);
  } else {
    // Fallback: show near bottom of page
    window.addEventListener('scroll', () => {
      const nearBottom = (window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 280);
      setFloatVisible(nearBottom);
    });
  }

  const messagesEl = panel.querySelector('#chatMessages');
  const input = panel.querySelector('#chatInput');
  const form = panel.querySelector('.chatbot-input');

  function addMsg(text, who) {
    const div = document.createElement('div');
    div.className = 'chat-msg ' + who;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function botReply(text) {
    setTimeout(() => addMsg(text, 'bot'), 400);
  }

  addMsg('Hello! Welcome to Phuthabogale Fleet. How can I help you today?', 'bot');

  const answers = {
    services: 'We offer three main services:\n• Truck Transport (1–34 ton)\n• Fuel Supply\n• Construction Plant & Equipment logistics\nAlso furniture, parcel and pallet delivery.',
    fleet: 'Our fleet ranges from 1 ton light vehicles up to 34 ton heavy-duty trucks. We match the right vehicle to your cargo and route.',
    quote: 'You can request a quote on our Contact page. Click “Request a Quote” in the menu, or tell me your pickup, delivery and cargo type and I can guide you.',
    contact: 'Phone / WhatsApp: +27 68 203 7786\nEmail: phuthabogalefleet@gmail.com\nAddress: 100 Rooi-stinkhout, Pretoria, 0066',
    hours: 'Monday – Friday: 8:00am – 5:00pm\nSaturday: 8:00am – 1:00pm\nSunday: Closed',
    hello: 'Hi there! How can I assist you with transport, fuel supply or plant logistics?',
    hi: 'Hi! How can I help you today?',
    price: 'Pricing depends on distance, tonnage and service type. Please request a quote with your details and we will respond quickly.',
    location: 'We are based at 100 Rooi-stinkhout, Pretoria, 0066. We serve clients across South Africa.',
    default: 'Thanks for your message. For a fast response you can call or WhatsApp +27 68 203 7786, email phuthabogalefleet@gmail.com, or use the Request a Quote form on our Contact page.'
  };

  function respond(q) {
    const lower = q.toLowerCase();
    if (lower.includes('service') || lower.includes('what do you')) return answers.services;
    if (lower.includes('fleet') || lower.includes('truck') || lower.includes('ton') || lower.includes('vehicle')) return answers.fleet;
    if (lower.includes('quote') || lower.includes('price') || lower.includes('cost') || lower.includes('how much')) return answers.quote;
    if (lower.includes('contact') || lower.includes('phone') || lower.includes('email') || lower.includes('number') || lower.includes('whatsapp')) return answers.contact;
    if (lower.includes('hour') || lower.includes('open') || lower.includes('time') || lower.includes('when')) return answers.hours;
    if (lower.includes('hello') || lower.includes('hi ') || lower === 'hi') return answers.hello;
    if (lower.includes('location') || lower.includes('address') || lower.includes('where')) return answers.location;
    return answers.default;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    addMsg(text, 'user');
    input.value = '';
    botReply(respond(text));
  });

  panel.querySelectorAll('.chatbot-quick button').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-q');
      addMsg(btn.textContent, 'user');
      botReply(answers[key] || answers.default);
    });
  });

  fab.addEventListener('click', () => {
    panel.classList.toggle('open');
    fab.classList.toggle('hidden');
  });

  panel.querySelector('.chatbot-close').addEventListener('click', () => {
    panel.classList.remove('open');
    fab.classList.remove('hidden');
  });

  document.querySelectorAll('.footer-chat-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      panel.classList.add('open');
      fab.classList.add('hidden');
    });
  });
}
