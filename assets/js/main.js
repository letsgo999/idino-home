/* ==========================================================================
   IDINO JEJU — Interactive Landing Page & Instant Quote Calculator
   ========================================================================== */

(function () {
  'use strict';

  /**
   * 추후 외부 구글 앱스 스크립트/예약 시스템 URL을 연결하고 싶을 때
   * 아래 값만 외부 URL로 교체하면 페이지 내 모든 예약 버튼이 자동 연결됩니다.
   * 비워두면 기본 내장 예약·견적 페이지(reserve.html)로 연결됩니다.
   */
  const EXTERNAL_BOOKING_URL = '';

  if (EXTERNAL_BOOKING_URL) {
    document.querySelectorAll('.js-booking-link').forEach((link) => {
      link.setAttribute('href', EXTERNAL_BOOKING_URL);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });
  }

  /* ------------------------------------------------------------------------
     Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-show');
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('siteHeader');
  if (siteHeader) {
    const updateHeader = () => {
      if (window.scrollY > 40) {
        siteHeader.classList.add('is-scrolled');
      } else {
        siteHeader.classList.remove('is-scrolled');
      }
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');
  const drawerBackdrop = document.getElementById('drawerBackdrop');

  function setDrawer(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    if (menuToggle) menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle) menuToggle.addEventListener('click', () => setDrawer(true));
  if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => setDrawer(false));
  document.querySelectorAll('.drawer-link').forEach((a) => {
    a.addEventListener('click', () => setDrawer(false));
  });

  /* ------------------------------------------------------------------------
     Room Price Mode Switch (제휴 멤버가 ↔ 멤버십 회원가)
     ------------------------------------------------------------------------ */
  const priceBtns = document.querySelectorAll('.price-switch__btn');
  priceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-price-mode');
      priceBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      document.querySelectorAll('.js-room-price').forEach((el) => {
        const val = el.getAttribute(`data-${mode}`);
        if (val) el.textContent = val;
      });

      document.querySelectorAll('.js-room-sub').forEach((el) => {
        const val = el.getAttribute(`data-${mode}`);
        if (val) el.textContent = val;
      });
    });
  });

  /* ------------------------------------------------------------------------
     One-Click Copy Buttons (Bank Account / Address)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.js-copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || '';
      try {
        await navigator.clipboard.writeText(text);
        showToast('클립보드에 복사되었습니다.');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('클립보드에 복사되었습니다.');
      }
    });
  });

  /* ------------------------------------------------------------------------
     Gallery Lightbox
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.js-lightbox-trigger').forEach((item) => {
    item.addEventListener('click', () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = item.getAttribute('data-src') || '';
      lightboxImg.alt = item.getAttribute('data-caption') || '';
      if (lightboxCaption) lightboxCaption.textContent = item.getAttribute('data-caption') || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      setDrawer(false);
    }
  });

  /* ------------------------------------------------------------------------
     Reserve / Instant Quote Calculator (reserve.html)
     ------------------------------------------------------------------------ */
  const quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    const tierSelect = document.getElementById('membershipTier');
    const checkInInput = document.getElementById('checkIn');
    const checkOutInput = document.getElementById('checkOut');
    const roomOptions = document.querySelectorAll('.room-option');
    const quoteResult = document.getElementById('quoteResult');
    const quoteMeta = document.getElementById('quoteMeta');
    const quoteLines = document.getElementById('quoteLines');
    const quoteTotal = document.getElementById('quoteTotal');
    const quoteNightsBadge = document.getElementById('quoteNightsBadge');
    const copyQuoteBtn = document.getElementById('copyQuoteBtn');

    let lastQuoteText = '';

    const formatKRW = (n) => '₩' + Number(n).toLocaleString('ko-KR');

    // Default dates: tomorrow & day after tomorrow
    const today = new Date();
    const toDateStr = (d) => d.toISOString().split('T')[0];
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const nextDay = new Date(today);
    nextDay.setDate(today.getDate() + 2);

    if (checkInInput) {
      checkInInput.min = toDateStr(today);
      checkInInput.value = toDateStr(tomorrow);
    }
    if (checkOutInput) {
      checkOutInput.min = toDateStr(tomorrow);
      checkOutInput.value = toDateStr(nextDay);
    }

    // Parse query params (?room=creo202&tier=member)
    const params = new URLSearchParams(window.location.search);
    const preTier = params.get('tier');
    const preRoom = params.get('room');
    if (preTier && tierSelect && (preTier === 'member' || preTier === 'partner')) {
      tierSelect.value = preTier;
    }

    const syncOptionUI = () => {
      const tier = tierSelect ? tierSelect.value : 'partner';
      roomOptions.forEach((opt) => {
        const cb = opt.querySelector('input[type="checkbox"]');
        const priceEl = opt.querySelector('.js-option-price');
        if (!cb || !priceEl) return;
        opt.classList.toggle('is-checked', cb.checked);
        const unitPrice = Number(cb.getAttribute(`data-${tier}`) || 0);
        const unitLabel = cb.value === 'fullvenue' ? '/일' : '/박';
        priceEl.textContent = formatKRW(unitPrice) + unitLabel;
      });
    };

    if (preRoom) {
      const targetCb = quoteForm.querySelector(`input[name="rooms"][value="${preRoom}"]`);
      if (targetCb) targetCb.checked = true;
    }

    roomOptions.forEach((opt) => {
      const cb = opt.querySelector('input[type="checkbox"]');
      if (cb) {
        cb.addEventListener('change', syncOptionUI);
      }
    });

    if (tierSelect) {
      tierSelect.addEventListener('change', syncOptionUI);
    }

    if (checkInInput && checkOutInput) {
      checkInInput.addEventListener('change', () => {
        const inDate = new Date(checkInInput.value);
        if (!isNaN(inDate.getTime())) {
          const minOut = new Date(inDate);
          minOut.setDate(inDate.getDate() + 1);
          checkOutInput.min = toDateStr(minOut);
          if (!checkOutInput.value || new Date(checkOutInput.value) <= inDate) {
            checkOutInput.value = toDateStr(minOut);
          }
        }
      });
    }

    syncOptionUI();

    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('guestName')?.value || '').trim();
      const phone = (document.getElementById('guestPhone')?.value || '').trim();
      const memo = (document.getElementById('guestMemo')?.value || '').trim();
      const tier = tierSelect ? tierSelect.value : 'partner';
      const tierLabel = tier === 'member' ? '아이디노 멤버십 정회원 (관리비 적용)' : '제휴 멤버';

      const checkedRooms = Array.from(quoteForm.querySelectorAll('input[name="rooms"]:checked'));
      if (checkedRooms.length === 0) {
        showToast('최소 1개 이상의 객실을 선택해 주세요.');
        return;
      }

      const inVal = checkInInput?.value;
      const outVal = checkOutInput?.value;
      const d1 = new Date(inVal);
      const d2 = new Date(outVal);
      const nights = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
      if (!inVal || !outVal || isNaN(nights) || nights < 1) {
        showToast('체크인·체크아웃 날짜를 올바르게 선택해 주세요.');
        return;
      }

      let total = 0;
      const lineHtml = [];
      const lineText = [];

      checkedRooms.forEach((cb) => {
        const rName = cb.getAttribute('data-name');
        const rCap = cb.getAttribute('data-cap');
        const unit = Number(cb.getAttribute(`data-${tier}`) || 0);
        const sub = unit * nights;
        total += sub;
        lineHtml.push(
          `<div class="quote-line">
            <span>${rName} (${rCap}) × ${nights}박</span>
            <strong>${formatKRW(sub)}</strong>
          </div>`
        );
        lineText.push(`- ${rName} (${rCap}) × ${nights}박: ${formatKRW(sub)}`);
      });

      if (quoteNightsBadge) quoteNightsBadge.textContent = `${nights}박 ${nights + 1}일`;
      if (quoteMeta) {
        quoteMeta.innerHTML =
          `예약자: <strong>${name || '미입력'}</strong> (${phone || '연락처 미입력'})<br />` +
          `적용 등급: <strong>${tierLabel}</strong><br />` +
          `숙박 일정: <strong>${inVal} ~ ${outVal} (${nights}박)</strong>` +
          (memo ? `<br />요청 메모: ${memo}` : '');
      }
      if (quoteLines) quoteLines.innerHTML = lineHtml.join('');
      if (quoteTotal) quoteTotal.textContent = formatKRW(total);
      if (quoteResult) {
        quoteResult.classList.add('is-visible');
        quoteResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      lastQuoteText = [
        '[제주 아이디노(IDINO) 예약 견적 문의]',
        `• 예약자: ${name || '미입력'} (${phone || '미입력'})`,
        `• 등급: ${tierLabel}`,
        `• 일정: ${inVal} ~ ${outVal} (${nights}박)`,
        '• 선택 객실:',
        ...lineText,
        `• 예상 합계: ${formatKRW(total)}`,
        memo ? `• 메모: ${memo}` : '',
        '• 문의전화: 064-738-2902'
      ].filter(Boolean).join('\n');

      showToast('예상 견적서가 생성되었습니다.');
    });

    if (copyQuoteBtn) {
      copyQuoteBtn.addEventListener('click', async () => {
        if (!lastQuoteText) return;
        try {
          await navigator.clipboard.writeText(lastQuoteText);
          showToast('견적 내용이 복사되었습니다. 문자·카톡으로 전달해 보세요.');
        } catch {
          showToast('복사에 실패했습니다. 화면을 직접 선택해 복사해 주세요.');
        }
      });
    }
  }
})();
