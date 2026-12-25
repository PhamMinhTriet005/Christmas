import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import type { WinterAudio } from '../audio/winterAudio';
import type { SnowEngine } from '../canvas/snowEngine';
import {
  STAMPS,
  createWaxSealSvg,
  renderStampSvg,
  type StampId,
} from '../scenes/stampsAndSealsSvg';

gsap.registerPlugin(DrawSVGPlugin);

interface CardPayload {
  readonly to: string;
  readonly msg: string;
  readonly stamp: StampId;
}

const MAX_RECIPIENT_LEN = 48;
const MAX_MESSAGE_LEN = 260;
const HASH_PREFIX = '#card=';

function isStampId(value: unknown): value is StampId {
  return value === 'polar-star' || value === 'alpine-stag' || value === 'spruce-bough';
}

function encodeCardHash(payload: CardPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return HASH_PREFIX + btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeCardHash(hash: string): CardPayload | null {
  if (!hash.startsWith(HASH_PREFIX)) {
    return null;
  }
  try {
    const raw = hash.slice(HASH_PREFIX.length).replace(/-/g, '+').replace(/_/g, '/');
    const padded = raw.padEnd(Math.ceil(raw.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }
    const candidate = parsed as Record<string, unknown>;
    const to = typeof candidate.to === 'string' ? candidate.to.slice(0, MAX_RECIPIENT_LEN) : '';
    const msg = typeof candidate.msg === 'string' ? candidate.msg.slice(0, MAX_MESSAGE_LEN) : '';
    const stamp: StampId = isStampId(candidate.stamp) ? candidate.stamp : 'polar-star';
    if (!msg.trim()) {
      return null;
    }
    return { to, msg, stamp };
  } catch {
    return null;
  }
}

/**
 * Renders and wires Act VI's North Pole Postcard & Oxblood Wax Seal Studio.
 * Encodes sealed notes safely into `#card=<base64url>` with zero XSS (`textContent` only).
 */
export function initPostcardStudio(
  container: HTMLElement,
  snowEngine: SnowEngine,
  winterAudio: WinterAudio,
): boolean {
  const incoming = decodeCardHash(window.location.hash);

  const stampOptionsMarkup = STAMPS.map(
    (s) =>
      `<button type="button" class="stamp-option" data-stamp-id="${s.id}" aria-pressed="${s.id === (incoming?.stamp ?? 'polar-star')}"><span>${s.label}</span></button>`,
  ).join('');

  container.innerHTML = `
    <div id="dispatch-banner" class="dispatch-banner mono-meta" ${incoming ? '' : 'hidden'}>
      A sealed North Pole dispatch awaits you below.
    </div>

    <article class="postcard" id="postcard" data-sealed="${Boolean(incoming)}">
      <div class="postcard__grid">
        <div class="postcard__left">
          <p class="postcard__script">Joyeux Noël</p>

          <div id="compose-fields" ${incoming ? 'hidden' : ''}>
            <label class="postcard__label" for="postcard-to">To</label>
            <input
              id="postcard-to"
              class="postcard__input"
              type="text"
              maxlength="${MAX_RECIPIENT_LEN}"
              placeholder="A dear friend across the snow"
            />

            <label class="postcard__label" for="postcard-msg" style="margin-top: 1.1rem">Your Winter Note</label>
            <textarea
              id="postcard-msg"
              class="postcard__textarea"
              maxlength="${MAX_MESSAGE_LEN}"
              placeholder="May your hearth stay warm, your sky clear, and the new year arrive gently..."
            ></textarea>

            <span class="postcard__label" style="margin-top: 1rem">Choose Postage Stamp</span>
            <div class="stamp-picker" role="group" aria-label="Select postage stamp">
              ${stampOptionsMarkup}
            </div>
          </div>

          <div id="sealed-fields" ${incoming ? '' : 'hidden'}>
            <p class="postcard__label">Sealed Dispatch</p>
            <p class="postcard__sealed-message" id="sealed-message-text"></p>
          </div>
        </div>

        <div class="postcard__right">
          <div class="postcard__post-header">
            <div class="postcard__postmark" aria-hidden="true">
              <span>North Pole</span>
              <strong>25 Dec</strong>
              <span>66°33′N</span>
            </div>
            <div class="postcard__stamp-preview" id="stamp-preview"></div>
          </div>

          <div class="postcard__address">
            <div class="postcard__address-line">
              <span class="mono-meta">To: </span><strong id="address-recipient">A dear friend</strong>
            </div>
            <div class="postcard__address-line">Via Polar Express · First Snow Post</div>
            <div class="postcard__address-line">Rovaniemi, Lapland</div>
          </div>

          <div class="postcard__seal-slot">
            <div class="wax-seal-mount" id="wax-seal-mount"></div>
          </div>
        </div>
      </div>

      <div class="postcard__actions">
        <span class="postcard__status" id="postcard-status" aria-live="polite">
          ${incoming ? 'Sealed & Postmarked · North Pole' : 'Ready to seal with oxblood wax'}
        </span>
        <div style="display: flex; flex-wrap: wrap; gap: 0.65rem">
          <button type="button" class="btn-almanac btn-almanac--oxblood" id="seal-card-btn" ${incoming ? 'hidden' : ''}>
            Seal &amp; Postmark
          </button>
          <button type="button" class="btn-almanac btn-almanac--light" id="copy-link-btn" ${incoming ? '' : 'hidden'}>
            Copy Keepsake Link
          </button>
          <button type="button" class="btn-almanac btn-almanac--light" id="new-card-btn" ${incoming ? '' : 'hidden'}>
            Write Another
          </button>
        </div>
      </div>
    </article>
  `;

  const postcard = container.querySelector<HTMLElement>('#postcard');
  const banner = container.querySelector<HTMLElement>('#dispatch-banner');
  const composeFields = container.querySelector<HTMLElement>('#compose-fields');
  const sealedFields = container.querySelector<HTMLElement>('#sealed-fields');
  const toInput = container.querySelector<HTMLInputElement>('#postcard-to');
  const msgInput = container.querySelector<HTMLTextAreaElement>('#postcard-msg');
  const sealedMsgText = container.querySelector<HTMLElement>('#sealed-message-text');
  const addressRecipient = container.querySelector<HTMLElement>('#address-recipient');
  const stampPreview = container.querySelector<HTMLElement>('#stamp-preview');
  const sealMount = container.querySelector<HTMLElement>('#wax-seal-mount');
  const statusEl = container.querySelector<HTMLElement>('#postcard-status');
  const sealBtn = container.querySelector<HTMLButtonElement>('#seal-card-btn');
  const copyBtn = container.querySelector<HTMLButtonElement>('#copy-link-btn');
  const newBtn = container.querySelector<HTMLButtonElement>('#new-card-btn');
  const stampButtons = Array.from(container.querySelectorAll<HTMLButtonElement>('.stamp-option'));

  if (
    !postcard ||
    !composeFields ||
    !sealedFields ||
    !toInput ||
    !msgInput ||
    !sealedMsgText ||
    !addressRecipient ||
    !stampPreview ||
    !sealMount ||
    !statusEl ||
    !sealBtn ||
    !copyBtn ||
    !newBtn
  ) {
    return false;
  }

  let selectedStamp: StampId = incoming?.stamp ?? 'polar-star';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const updateStampVisual = (stampId: StampId): void => {
    selectedStamp = stampId;
    const def = STAMPS.find((s) => s.id === stampId) ?? STAMPS[0];
    stampPreview.innerHTML = renderStampSvg(def);
    stampButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.stampId === stampId));
    });
  };

  updateStampVisual(selectedStamp);

  if (incoming) {
    sealedMsgText.textContent = incoming.msg;
    addressRecipient.textContent = incoming.to || 'A dear friend';
    sealMount.innerHTML = createWaxSealSvg(incoming.stamp);
    sealMount.style.opacity = '1';
    sealMount.style.transform = 'scale(1)';
  }

  toInput.addEventListener('input', () => {
    addressRecipient.textContent = toInput.value.trim() || 'A dear friend';
  });

  stampButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.stampId;
      if (isStampId(id)) {
        updateStampVisual(id);
        winterAudio.playChime(2);
      }
    });
  });

  sealBtn.addEventListener('click', () => {
    const to = toInput.value.trim().slice(0, MAX_RECIPIENT_LEN) || 'A dear friend';
    const msg =
      msgInput.value.trim().slice(0, MAX_MESSAGE_LEN) ||
      'Thinking of you beneath the first winter snow—may your season be warm, bright, and wonderfully still.';

    const payload: CardPayload = { to, msg, stamp: selectedStamp };
    const encodedHash = encodeCardHash(payload);
    window.history.replaceState(null, '', encodedHash);

    // Strictly use textContent (zero XSS)
    sealedMsgText.textContent = payload.msg;
    addressRecipient.textContent = payload.to;
    sealMount.innerHTML = createWaxSealSvg(payload.stamp);

    composeFields.hidden = true;
    sealedFields.hidden = false;
    sealBtn.hidden = true;
    copyBtn.hidden = false;
    newBtn.hidden = false;
    postcard.dataset.sealed = 'true';
    statusEl.textContent = 'Sealed & Postmarked · North Pole';

    if (reducedMotion) {
      sealMount.style.opacity = '1';
      sealMount.style.transform = 'scale(1)';
    } else {
      const emblemPaths = sealMount.querySelectorAll('.seal-emblem');
      const tl = gsap.timeline();
      tl.fromTo(
        sealMount,
        { scale: 1.55, opacity: 0, rotation: -16 },
        { scale: 1, opacity: 1, rotation: -6, duration: 0.48, ease: 'back.out(1.7)' },
      );
      if (emblemPaths.length > 0) {
        tl.from(emblemPaths, { drawSVG: '0%', duration: 0.65, ease: 'power2.out' }, '-=0.18');
      }
    }

    const rect = sealMount.getBoundingClientRect();
    snowEngine.emitStardust(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    winterAudio.playArpeggio();
  });

  copyBtn.addEventListener('click', () => {
    const shareUrl = window.location.href;
    const onCopied = (): void => {
      statusEl.textContent = 'Keepsake link copied to clipboard';
      copyBtn.textContent = 'Link Copied';
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy Keepsake Link';
      }, 2200);
    };

    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(shareUrl).then(onCopied, () => {
        statusEl.textContent = 'Copy the address bar URL to share your card';
      });
    } else {
      statusEl.textContent = 'Copy the address bar URL to share your card';
    }
  });

  newBtn.addEventListener('click', () => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    if (banner) {
      banner.hidden = true;
    }
    postcard.dataset.sealed = 'false';
    composeFields.hidden = false;
    sealedFields.hidden = true;
    sealBtn.hidden = false;
    copyBtn.hidden = true;
    newBtn.hidden = true;
    sealMount.innerHTML = '';
    sealMount.style.opacity = '0';
    toInput.value = '';
    msgInput.value = '';
    addressRecipient.textContent = 'A dear friend';
    statusEl.textContent = 'Ready to seal with oxblood wax';
    toInput.focus();
  });

  return Boolean(incoming);
}
