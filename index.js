document.addEventListener('DOMContentLoaded', () => {
  // участники
  const participantsTrack = document.querySelector('.participants__track');
  const participantsCards = Array.from(
    document.querySelectorAll('.participant-card'),
  );
  const participantsPrev = document.querySelector('.participants__arrow--prev');
  const participantsNext = document.querySelector('.participants__arrow--next');
  const participantsCurrent = document.querySelector('.participants__current');
  const participantsTotal = document.querySelector('.participants__total');
  let participantsIndex = 0;

  function getParticipantsPerView() {
    if (window.innerWidth < 620) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  }

  function updateParticipantsSlider() {
    if (!participantsTrack || !participantsCards.length) return;
    const perView = getParticipantsPerView();
    const cardWidth = participantsCards[0].offsetWidth;
    const gap = parseFloat(getComputedStyle(participantsTrack).gap) || 24;
    const maxIndex = Math.max(0, participantsCards.length - perView);
    participantsIndex = Math.min(participantsIndex, maxIndex);
    const offset = participantsIndex * (cardWidth + gap);
    participantsTrack.style.transform = `translateX(-${offset}px)`;
    participantsCurrent.textContent = Math.min(
      participantsIndex + perView,
      participantsCards.length,
    );
    participantsTotal.textContent = participantsCards.length;
  }

  let participantsAutoTimer = null;
  const AUTO_INTERVAL = 4000;

  function startParticipantsAuto() {
    stopParticipantsAuto();
    participantsAutoTimer = setInterval(() => {
      const perView = getParticipantsPerView();
      const maxIndex = Math.max(0, participantsCards.length - perView);
      participantsIndex =
        participantsIndex >= maxIndex ? 0 : participantsIndex + 1;
      updateParticipantsSlider();
    }, AUTO_INTERVAL);
  }

  function stopParticipantsAuto() {
    if (participantsAutoTimer) {
      clearInterval(participantsAutoTimer);
      participantsAutoTimer = null;
    }
  }

  participantsPrev?.addEventListener('click', () => {
    const perView = getParticipantsPerView();
    const maxIndex = Math.max(0, participantsCards.length - perView);
    participantsIndex =
      participantsIndex <= 0 ? maxIndex : participantsIndex - 1;
    updateParticipantsSlider();
    startParticipantsAuto();
  });

  participantsNext?.addEventListener('click', () => {
    const perView = getParticipantsPerView();
    const maxIndex = Math.max(0, participantsCards.length - perView);
    participantsIndex =
      participantsIndex >= maxIndex ? 0 : participantsIndex + 1;
    updateParticipantsSlider();
    startParticipantsAuto();
  });

  const participantsContainer =
    document.querySelector('.participants__slider') || participantsTrack;
  participantsContainer?.addEventListener('mouseenter', stopParticipantsAuto);
  participantsContainer?.addEventListener('mouseleave', startParticipantsAuto);
  participantsContainer?.addEventListener('focusin', stopParticipantsAuto);
  participantsContainer?.addEventListener('focusout', startParticipantsAuto);

  startParticipantsAuto();

  // этапы
  const stagesTrack = document.querySelector('.stages__grid');
  const stageSlides = Array.from(document.querySelectorAll('.stage-slide'));
  const stagesPrev = document.querySelector('.stages__arrow--prev');
  const stagesNext = document.querySelector('.stages__arrow--next');
  const stagesPager = document.querySelector('.stages__pagination');
  let stagesIndex = 0;

  function renderStagesPagination() {
    if (!stagesPager || !stageSlides.length) return;
    stagesPager.innerHTML = '';
    stageSlides.forEach((_, index) => {
      const bullet = document.createElement('button');
      bullet.type = 'button';
      bullet.className = 'stages__bullet';
      bullet.setAttribute('aria-label', `Страница ${index + 1}`);
      bullet.addEventListener('click', () => {
        stagesIndex = index;
        updateStagesSlider();
      });
      stagesPager.appendChild(bullet);
    });
  }

  function updateStagesPagination() {
    if (!stagesPager || !stageSlides.length) return;
    const bullets = Array.from(stagesPager.children);
    bullets.forEach((bullet, index) => {
      bullet.classList.toggle('active', index === stagesIndex);
    });
  }

  function updateStagesSlider() {
    if (!stagesTrack || !stageSlides.length) return;
    const isSlider = window.innerWidth <= 1013;
    if (!isSlider) {
      stagesTrack.style.transform = '';
      stagesPrev?.setAttribute('disabled', '');
      stagesNext?.setAttribute('disabled', '');
      return;
    }

    const currentSlide = stageSlides[stagesIndex];
    const offset = currentSlide.offsetLeft;
    stagesTrack.style.transform = `translateX(-${offset}px)`;
    stagesPrev.disabled = stagesIndex <= 0;
    stagesNext.disabled = stagesIndex >= stageSlides.length - 1;
    updateStagesPagination();
  }

  stagesPrev?.addEventListener('click', () => {
    stagesIndex = Math.max(0, stagesIndex - 1);
    updateStagesSlider();
  });
  stagesNext?.addEventListener('click', () => {
    stagesIndex = Math.min(stageSlides.length - 1, stagesIndex + 1);
    updateStagesSlider();
  });

  renderStagesPagination();

  // якоря
  function centerAnchorOnScreen(event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    const rect = target.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const targetCenter = top - window.innerHeight / 2 + rect.height / 2;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: Math.max(0, Math.min(targetCenter, maxScroll)),
      behavior: 'smooth',
    });
    window.history.pushState(null, '', hash);
  }
  document.body.addEventListener('click', centerAnchorOnScreen);

  // обновление слайдеров при ресайзе
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      updateParticipantsSlider();
      updateStagesSlider();
    }, 120);
  });

  // инициализация слайдеров
  window.addEventListener('load', () => {
    setTimeout(() => {
      updateParticipantsSlider();
      updateStagesSlider();
    }, 30);
  });
});
