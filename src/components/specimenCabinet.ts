interface SpecimenRecord {
  readonly id: string;
  readonly roman: string;
  readonly label: string;
  readonly src: string;
  readonly alt: string;
  readonly plate: string;
  readonly date: string;
  readonly habit: string;
  readonly note: string;
  readonly mode: 'screen' | 'framed';
}

const SPECIMENS: readonly SpecimenRecord[] = [
  {
    id: 'broad-78',
    roman: 'Plate I',
    label: 'Broad Branches No. 78',
    src: './assets/images/bentley-78.jpg',
    alt: 'Photomicrograph of snow crystal with broad branches No. 78 from the Wilson A. Bentley Collection',
    plate: 'Specimen I · No. 78',
    date: 'Jericho, VT · c. 1902',
    habit: 'Broad Hexagonal Plate',
    note: 'Between 1885 and 1931, Vermont farmer Wilson A. Bentley caught single falling snowflakes on black velvet and photographed over 5,000 hexagonal crystals through a bellows camera fitted to a microscope—proving that winter writes each storm once.',
    mode: 'screen',
  },
  {
    id: 'sector-419',
    roman: 'Plate II',
    label: 'Sectorlike No. 419',
    src: './assets/images/bentley-419.jpg',
    alt: 'Photomicrograph of snow crystal with sectorlike branches No. 419 from the Wilson A. Bentley Collection',
    plate: 'Specimen II · No. 419',
    date: 'Jericho, VT · c. 1902',
    habit: 'Sectorlike Dendrite',
    note: 'As a crystal drifts downward through alternating pockets of cold vapor, its six corners grow in lockstep—recording temperature and humidity shifts as delicate symmetrical ridges carved across translucent ice.',
    mode: 'screen',
  },
  {
    id: 'met-card',
    roman: 'Plate III',
    label: 'The Met Specimen Card',
    src: './assets/images/bentley-met.jpg',
    alt: 'Original mounted Wilson Bentley snow crystal photomicrograph print in the collection of The Metropolitan Museum of Art',
    plate: 'Specimen III · Met DP351879',
    date: 'c. 1890–1931',
    habit: 'Capped Hexagonal Plate',
    note: 'An original trimmed archival mount preserved by The Metropolitan Museum of Art. Bentley worked in an unheated wooden shed with a turkey feather and a steady breath held back behind the shutter.',
    mode: 'framed',
  },
  {
    id: 'plate-1902',
    roman: 'Plate IV',
    label: '1902 Review Plate XIX',
    src: './assets/images/bentley-plate-1902.jpg',
    alt: 'Twelve snow crystals reproduced as Plate XIX in the Monthly Weather Review, 1902, by Wilson A. Bentley',
    plate: 'Specimen IV · Plate XIX',
    date: 'Monthly Weather Review · 1902',
    habit: 'Comparative Folio (889–900)',
    note: 'Published alongside Bentley’s 1902 meteorological essay, this twelve-crystal plate introduced thousands of readers to the astonishing geometry hiding inside a single handful of December snow.',
    mode: 'framed',
  },
];

/**
 * Initializes the interactive Wilson Bentley Snow Crystal Cabinet inside Act IV-A.
 */
export function initSpecimenCabinet(): () => void {
  const stage = document.getElementById('specimen-stage');
  const image = document.getElementById('specimen-image') as HTMLImageElement | null;
  const noteEl = document.getElementById('specimen-note');
  const plateEl = document.getElementById('specimen-plate');
  const dateEl = document.getElementById('specimen-date');
  const habitEl = document.getElementById('specimen-habit');
  const tabsEl = document.getElementById('specimen-tabs');

  if (!stage || !image || !noteEl || !plateEl || !dateEl || !habitEl || !tabsEl) {
    return () => undefined;
  }

  let activeIndex = 0;

  const buttons = SPECIMENS.map((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cabinet__tab';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(idx === 0));

    const num = document.createElement('span');
    num.className = 'cabinet__tab-num';
    num.textContent = item.roman;

    const name = document.createElement('span');
    name.className = 'cabinet__tab-name';
    name.textContent = item.label;

    btn.append(num, name);
    btn.addEventListener('click', () => selectSpecimen(idx));
    tabsEl.appendChild(btn);
    return btn;
  });

  const selectSpecimen = (index: number): void => {
    if (index === activeIndex || index < 0 || index >= SPECIMENS.length) {
      return;
    }
    activeIndex = index;
    const item = SPECIMENS[index];

    buttons.forEach((btn, idx) => {
      btn.setAttribute('aria-selected', String(idx === index));
    });

    image.style.opacity = '0';
    image.style.transform = 'scale(0.96)';

    window.setTimeout(() => {
      image.src = item.src;
      image.alt = item.alt;
      image.classList.toggle('cabinet__image--screen', item.mode === 'screen');
      image.classList.toggle('cabinet__image--framed', item.mode === 'framed');
      noteEl.textContent = item.note;
      plateEl.textContent = item.plate;
      dateEl.textContent = item.date;
      habitEl.textContent = item.habit;
      image.style.opacity = '1';
      image.style.transform = 'scale(1)';
    }, 180);
  };

  // Keyboard arrow navigation for accessible tablist
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (activeIndex + 1) % SPECIMENS.length;
      selectSpecimen(next);
      buttons[next]?.focus();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = (activeIndex - 1 + SPECIMENS.length) % SPECIMENS.length;
      selectSpecimen(prev);
      buttons[prev]?.focus();
    }
  };
  tabsEl.addEventListener('keydown', onKeyDown);

  // Subtle pointer tilt inspection on desktop
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onPointerMove = (event: PointerEvent): void => {
    if (reducedMotion || event.pointerType !== 'mouse') {
      return;
    }
    const rect = stage.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    stage.style.transform = `perspective(900px) rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 5).toFixed(2)}deg)`;
  };
  const onPointerLeave = (): void => {
    stage.style.transform = '';
  };

  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerleave', onPointerLeave);

  return () => {
    tabsEl.removeEventListener('keydown', onKeyDown);
    stage.removeEventListener('pointermove', onPointerMove);
    stage.removeEventListener('pointerleave', onPointerLeave);
  };
}
