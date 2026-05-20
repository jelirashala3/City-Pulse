'use strict';

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const loader = $('.page-loader');
const header = $('#siteHeader');
const navMenu = $('#navMenu');
const menuToggle = $('#menuToggle');
const progressBar = $('.scroll-progress span');
const backToTop = $('#backToTop');
const sections = $$('main section[id]');
const navLinks = $$('.nav-menu a');

window.addEventListener('load', () => {
  setTimeout(() => {
    loader?.classList.add('hidden');
  }, 450);
});

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function updateScrollUI() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

  if (progressBar) progressBar.style.width = `${progress}%`;
  header?.classList.toggle('scrolled', scrollTop > 24);
  backToTop?.classList.toggle('visible', scrollTop > 680);

  sections.forEach(section => {
    const rect = section.getBoundingClientRect();
    const isActive = rect.top <= window.innerHeight * 0.35 && rect.bottom >= window.innerHeight * 0.35;
    if (isActive) {
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${section.id}`);
      });
    }
  });

  updateParallax(scrollTop);
}

function updateParallax(scrollTop) {
  const heroLogo = $('.hero-logo');
  const skylineBack = $('.skyline-back');
  const skylineMid = $('.skyline-mid');
  const skylineFront = $('.skyline-front');
  const buildings = $$('.parallax-building');

  if (heroLogo) heroLogo.style.transform = `translateY(${scrollTop * 0.06}px)`;
  if (skylineBack) skylineBack.style.transform = `translateX(${scrollTop * -0.015}px)`;
  if (skylineMid) skylineMid.style.transform = `translateX(${scrollTop * 0.012}px)`;
  if (skylineFront) skylineFront.style.transform = `translateY(${scrollTop * 0.025}px)`;

  buildings.forEach((building, index) => {
    const speed = [0.06, -0.04, 0.035][index] || 0.03;
    building.style.transform = `translateY(${scrollTop * speed}px)`;
  });
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

menuToggle?.addEventListener('click', () => {
  const isOpen = menuToggle.classList.toggle('active');
  navMenu?.classList.toggle('active', isOpen);
  document.body.classList.toggle('menu-open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    menuToggle?.classList.remove('active');
    navMenu?.classList.remove('active');
    document.body.classList.remove('menu-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.16,
  rootMargin: '0px 0px -60px 0px'
});

$$('.reveal-up, .reveal-left, .reveal-right').forEach((el, index) => {
  el.style.transitionDelay = `${Math.min(index % 6, 5) * 70}ms`;
  revealObserver.observe(el);
});

const festivalDate = new Date('2026-09-18T18:00:00');
const countdownEls = {
  days: $('#days'),
  hours: $('#hours'),
  minutes: $('#minutes'),
  seconds: $('#seconds')
};

function updateCountdown() {
  const now = new Date();
  const difference = Math.max(0, festivalDate - now);
  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((difference / (1000 * 60)) % 60);
  const seconds = Math.floor((difference / 1000) % 60);

  countdownEls.days.textContent = String(days).padStart(2, '0');
  countdownEls.hours.textContent = String(hours).padStart(2, '0');
  countdownEls.minutes.textContent = String(minutes).padStart(2, '0');
  countdownEls.seconds.textContent = String(seconds).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);

const stageTabs = $$('.stage-tab');
const artistCards = $$('.artist-card');

stageTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const selectedStage = tab.dataset.stage;

    stageTabs.forEach(item => {
      const isSelected = item === tab;
      item.classList.toggle('active', isSelected);
      item.setAttribute('aria-selected', String(isSelected));
    });

    artistCards.forEach(card => {
      const shouldShow = selectedStage === 'all' || card.dataset.stage === selectedStage;
      card.classList.toggle('filtered-out', !shouldShow);
    });
  });
});

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    const counter = entry.target;
    const target = Number(counter.dataset.target || 0);
    const duration = 1300;
    const start = performance.now();

    function animateCounter(now) {
      const progress = clamp((now - start) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased);

      if (progress < 1) requestAnimationFrame(animateCounter);
      else counter.textContent = target;
    }

    requestAnimationFrame(animateCounter);
    counterObserver.unobserve(counter);
  });
}, { threshold: 0.4 });

$$('.counter').forEach(counter => counterObserver.observe(counter));

const modal = $('#ticketModal');
const ticketForm = $('#ticketForm');
const modalTitle = $('#modalTitle');
const ticketTypeInput = $('#ticketType');
const ticketPriceInput = $('#ticketPrice');
const quantityInput = $('#quantity');
const summaryTicket = $('#summaryTicket');
const summaryTotal = $('#summaryTotal');
const ticketMessage = $('#ticketMessage');
const buyerName = $('#buyerName');
const buyerEmail = $('#buyerEmail');
const buyButtons = $$('.buy-ticket');
let lastFocusedElement = null;

function openTicketModal(ticketName, ticketPrice) {
  lastFocusedElement = document.activeElement;
  modalTitle.textContent = `${ticketName} Checkout`;
  ticketTypeInput.value = ticketName;
  ticketPriceInput.value = ticketPrice;
  quantityInput.value = 1;
  buyerName.value = '';
  buyerEmail.value = '';
  ticketMessage.textContent = '';
  ticketMessage.classList.remove('error');
  updateTicketSummary();

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  setTimeout(() => buyerName.focus(), 50);
}

function closeTicketModal() {
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  lastFocusedElement?.focus?.();
}

function updateTicketSummary() {
  const price = Number(ticketPriceInput.value || 0);
  const quantity = clamp(Number(quantityInput.value || 1), 1, 8);
  quantityInput.value = quantity;
  const total = price * quantity;

  summaryTicket.textContent = `${quantity} × ${ticketTypeInput.value || 'Ticket'}`;
  summaryTotal.textContent = `$${total.toLocaleString()}`;
}

buyButtons.forEach(button => {
  button.addEventListener('click', event => {
    const card = event.target.closest('.ticket-card');
    openTicketModal(card.dataset.ticket, card.dataset.price);
  });
});

$$('[data-close-modal]').forEach(button => {
  button.addEventListener('click', closeTicketModal);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && modal?.classList.contains('active')) closeTicketModal();
});

$('#increaseQty')?.addEventListener('click', () => {
  quantityInput.value = clamp(Number(quantityInput.value || 1) + 1, 1, 8);
  updateTicketSummary();
});

$('#decreaseQty')?.addEventListener('click', () => {
  quantityInput.value = clamp(Number(quantityInput.value || 1) - 1, 1, 8);
  updateTicketSummary();
});

quantityInput?.addEventListener('input', updateTicketSummary);

ticketForm?.addEventListener('submit', event => {
  event.preventDefault();
  const nameValid = buyerName.value.trim().length >= 2;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.value.trim());
  const quantityValid = Number(quantityInput.value) >= 1 && Number(quantityInput.value) <= 8;

  ticketMessage.classList.toggle('error', !(nameValid && emailValid && quantityValid));

  if (!nameValid) {
    ticketMessage.textContent = 'Please enter your full name.';
    buyerName.focus();
    return;
  }

  if (!emailValid) {
    ticketMessage.textContent = 'Please enter a valid email address.';
    buyerEmail.focus();
    return;
  }

  if (!quantityValid) {
    ticketMessage.textContent = 'Please choose between 1 and 8 tickets.';
    quantityInput.focus();
    return;
  }

  ticketMessage.classList.remove('error');
  ticketMessage.textContent = `Confirmed! ${summaryTicket.textContent} reserved for ${buyerName.value.trim()}.`;
  ticketForm.querySelector('button[type="submit"]').textContent = 'Reserved Successfully';

  setTimeout(() => {
    ticketForm.querySelector('button[type="submit"]').textContent = 'Confirm Purchase';
  }, 2200);
});

const slides = $$('.gallery-slide');
const dotsContainer = $('#sliderDots');
const prevSlide = $('#prevSlide');
const nextSlide = $('#nextSlide');
let currentSlide = 0;
let sliderTimer = null;

function createSliderDots() {
  slides.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to gallery slide ${index + 1}`);
    dot.addEventListener('click', () => showSlide(index));
    dotsContainer?.appendChild(dot);
  });
}

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, slideIndex) => slide.classList.toggle('active', slideIndex === currentSlide));
  $$('#sliderDots button').forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === currentSlide));
  resetSliderTimer();
}

function resetSliderTimer() {
  clearInterval(sliderTimer);
  sliderTimer = setInterval(() => showSlide(currentSlide + 1), 5200);
}

createSliderDots();
showSlide(0);
prevSlide?.addEventListener('click', () => showSlide(currentSlide - 1));
nextSlide?.addEventListener('click', () => showSlide(currentSlide + 1));

let startX = 0;
const gallerySlider = $('#gallerySlider');
gallerySlider?.addEventListener('pointerdown', event => {
  startX = event.clientX;
});

gallerySlider?.addEventListener('pointerup', event => {
  const delta = event.clientX - startX;
  if (Math.abs(delta) > 50) showSlide(delta > 0 ? currentSlide - 1 : currentSlide + 1);
});

const faqItems = $$('.faq-item');

faqItems.forEach(item => {
  const question = $('.faq-question', item);
  const answer = $('.faq-answer', item);

  if (item.classList.contains('active')) {
    answer.style.maxHeight = `${answer.scrollHeight}px`;
  }

  question.addEventListener('click', () => {
    const isOpen = item.classList.contains('active');

    faqItems.forEach(otherItem => {
      otherItem.classList.remove('active');
      $('.faq-question', otherItem).setAttribute('aria-expanded', 'false');
      $('.faq-answer', otherItem).style.maxHeight = null;
    });

    if (!isOpen) {
      item.classList.add('active');
      question.setAttribute('aria-expanded', 'true');
      answer.style.maxHeight = `${answer.scrollHeight}px`;
    }
  });
});

const newsletterForm = $('#newsletterForm');
const newsletterEmail = $('#email');
const newsletterMessage = $('#newsletterMessage');

newsletterForm?.addEventListener('submit', event => {
  event.preventDefault();
  const email = newsletterEmail.value.trim();
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  newsletterMessage.classList.toggle('error', !isValid);

  if (!isValid) {
    newsletterMessage.textContent = 'Enter a valid email to join the pulse list.';
    newsletterEmail.focus();
    return;
  }

  newsletterMessage.classList.remove('error');
  newsletterMessage.textContent = 'You are on the pulse list. Watch for the next signal.';
  newsletterForm.reset();
});

$$('.magnetic').forEach(button => {
  button.addEventListener('pointermove', event => {
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    button.style.transform = `translate(${x * 0.12}px, ${y * 0.16}px)`;
  });

  button.addEventListener('pointerleave', () => {
    button.style.transform = '';
  });
});
