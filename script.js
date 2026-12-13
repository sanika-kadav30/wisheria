/**
 * ============================================================
 * sanika.02 — WISHERIA
 * Main Application Logic (Firebase Auth + Firestore + Local Preview)
 * ============================================================
 */

// ------------------------------------------------------------
// 1. CONSTANTS & ORNAMENT CATALOGUE
// ------------------------------------------------------------
const ORNAMENT_TYPES = [
  { id: "red-bauble", label: "Red Bauble" },
  { id: "gold-bauble", label: "Golden Bauble" },
  { id: "silver-bauble", label: "Silver Bauble" },
  { id: "star", label: "Christmas Star" },
  { id: "snowflake", label: "Snowflake" },
  { id: "bell", label: "Christmas Bell" },
  { id: "gift", label: "Small Gift Box" }
];

/**
 * Curated non-overlapping ornament positions (in % of .tree-stage)
 * mapped across the layered pine tiers of the Christmas tree.
 */
const TREE_ORNAMENT_SLOTS = [
  { x: 50, y: 23 },
  { x: 38, y: 34 },
  { x: 62, y: 34 },
  { x: 32, y: 43 },
  { x: 50, y: 41 },
  { x: 68, y: 43 },
  { x: 26, y: 52 },
  { x: 42, y: 50 },
  { x: 58, y: 50 },
  { x: 74, y: 52 },
  { x: 22, y: 60 },
  { x: 36, y: 58 },
  { x: 50, y: 59 },
  { x: 64, y: 58 },
  { x: 78, y: 60 },
  { x: 18, y: 68 },
  { x: 32, y: 67 },
  { x: 45, y: 68 },
  { x: 57, y: 67 },
  { x: 70, y: 67 },
  { x: 82, y: 68 },
  { x: 26, y: 74 },
  { x: 40, y: 75 },
  { x: 52, y: 74 },
  { x: 64, y: 75 },
  { x: 76, y: 74 },
  { x: 46, y: 29 },
  { x: 54, y: 46 }
];

// ------------------------------------------------------------
// 2. APPLICATION STATE
// ------------------------------------------------------------
const state = {
  backendMode: "local", // "firebase" or "local"
  firebase: null,       // Holds initialized Firebase app/auth/db helpers
  currentUser: null,    // { uid, email } or null
  currentTree: null,    // { treeId, treeName, ownerName, ownerUid, createdAt }
  ornaments: [],        // Public ornaments array (never contains wish text)
  selectedOrnamentType: "red-bauble",
  activeOrnamentForModal: null,
  newestOrnamentId: null,
  isMusicOn: false
};

// ------------------------------------------------------------
// 3. DOM REFERENCES
// ------------------------------------------------------------
const dom = {
  loadingScreen: document.getElementById("loading-screen"),
  modeIndicator: document.getElementById("mode-indicator"),
  brandHomeLink: document.getElementById("brand-home-link"),
  musicToggle: document.getElementById("music-toggle"),
  musicLabel: document.getElementById("music-label"),
  navMyTreeBtn: document.getElementById("nav-my-tree-btn"),
  navLoginBtn: document.getElementById("nav-login-btn"),
  navLogoutBtn: document.getElementById("nav-logout-btn"),

  // Views
  viewHome: document.getElementById("view-home"),
  viewTree: document.getElementById("view-tree"),
  heroTreeArtwork: document.getElementById("hero-tree-artwork"),
  interactiveTreeArtwork: document.getElementById("interactive-tree-artwork"),

  // Home CTAs
  btnOpenCreate: document.getElementById("btn-open-create"),
  btnOpenTreeModal: document.getElementById("btn-open-tree-modal"),

  // Tree Page
  btnBackHome: document.getElementById("btn-back-home"),
  accessBadge: document.getElementById("access-badge"),
  treeTitle: document.getElementById("tree-title"),
  treeSubtitle: document.getElementById("tree-subtitle"),
  wishCounter: document.getElementById("wish-counter"),
  ornamentsLayer: document.getElementById("ornaments-layer"),
  emptyTreeNote: document.getElementById("empty-tree-note"),
  btnHangWish: document.getElementById("btn-hang-wish"),
  treeInteractionHint: document.getElementById("tree-interaction-hint"),
  shareLinkDisplay: document.getElementById("share-link-display"),
  btnCopyLink: document.getElementById("btn-copy-link"),
  btnWhatsappShare: document.getElementById("btn-whatsapp-share"),
  copyFeedback: document.getElementById("copy-feedback"),

  // Create Tree Modal
  modalCreateTree: document.getElementById("modal-create-tree"),
  formCreateTree: document.getElementById("form-create-tree"),
  createOwnerName: document.getElementById("create-owner-name"),
  createTreeName: document.getElementById("create-tree-name"),
  createEmail: document.getElementById("create-email"),
  createPassword: document.getElementById("create-password"),
  createError: document.getElementById("create-error"),
  btnSubmitCreate: document.getElementById("btn-submit-create"),
  switchToLogin: document.getElementById("switch-to-login"),

  // Open Tree & Login Modal
  modalOpenTree: document.getElementById("modal-open-tree"),
  tabVisitTree: document.getElementById("tab-visit-tree"),
  tabOwnerLogin: document.getElementById("tab-owner-login"),
  formVisitTree: document.getElementById("form-visit-tree"),
  visitTreeInput: document.getElementById("visit-tree-input"),
  visitError: document.getElementById("visit-error"),
  btnSubmitVisit: document.getElementById("btn-submit-visit"),
  formOwnerLogin: document.getElementById("form-owner-login"),
  loginEmail: document.getElementById("login-email"),
  loginPassword: document.getElementById("login-password"),
  loginError: document.getElementById("login-error"),
  btnSubmitLogin: document.getElementById("btn-submit-login"),

  // Hang Your Wish Modal
  modalHangWish: document.getElementById("modal-hang-wish"),
  hangWishFormView: document.getElementById("hang-wish-form-view"),
  hangWishSuccessView: document.getElementById("hang-wish-success-view"),
  formHangWish: document.getElementById("form-hang-wish"),
  wishName: document.getElementById("wish-name"),
  wishSecret: document.getElementById("wish-secret"),
  wishMessage: document.getElementById("wish-message"),
  wishCharCount: document.getElementById("wish-char-count"),
  ornamentPicker: document.getElementById("ornament-picker"),
  ornamentPreviewStage: document.getElementById("ornament-preview-stage"),
  ornamentPreviewName: document.getElementById("ornament-preview-name"),
  hangError: document.getElementById("hang-error"),
  btnSubmitWish: document.getElementById("btn-submit-wish"),
  successOrnamentDisplay: document.getElementById("success-ornament-display"),
  successWisherLabel: document.getElementById("success-wisher-label"),
  btnCloseSuccess: document.getElementById("btn-close-success"),

  // View Wish Modal
  modalViewWish: document.getElementById("modal-view-wish"),
  viewWishOrnament: document.getElementById("view-wish-ornament"),
  viewWishEyebrow: document.getElementById("view-wish-eyebrow"),
  viewWishTitle: document.getElementById("view-wish-title"),
  viewWishLocked: document.getElementById("view-wish-locked"),
  viewWishOwner: document.getElementById("view-wish-owner"),
  ownerWishLoading: document.getElementById("owner-wish-loading"),
  ownerWishText: document.getElementById("owner-wish-text"),
  ownerWishDate: document.getElementById("owner-wish-date"),
  btnDeleteWish: document.getElementById("btn-delete-wish")
};

// ------------------------------------------------------------
// 4. ILLUSTRATED + SOFT-3D SVG ARTWORK GENERATORS
// ------------------------------------------------------------

/**
 * Generates an elegant illustrated + soft-3D SVG Christmas tree.
 * @param {boolean} isHero - Hero tree includes curated sample ornaments.
 */
function buildChristmasTreeSVG(isHero) {
  const p = isHero ? "hero" : "stage";

  // Decorative sample ornaments shown only on the homepage showcase tree
  const heroSampleOrnaments = isHero
    ? `
      <g class="hero-sample-ornaments">
        ${renderInlineOrnamentGroup("red-bauble", 250, 175, 0.72, `${p}-s1`)}
        ${renderInlineOrnamentGroup("gold-bauble", 214, 224, 0.72, `${p}-s2`)}
        ${renderInlineOrnamentGroup("silver-bauble", 288, 226, 0.72, `${p}-s3`)}
        ${renderInlineOrnamentGroup("star", 190, 294, 0.74, `${p}-s4`)}
        ${renderInlineOrnamentGroup("red-bauble", 252, 286, 0.78, `${p}-s5`)}
        ${renderInlineOrnamentGroup("snowflake", 314, 294, 0.74, `${p}-s6`)}
        ${renderInlineOrnamentGroup("bell", 162, 366, 0.76, `${p}-s7`)}
        ${renderInlineOrnamentGroup("gold-bauble", 224, 362, 0.78, `${p}-s8`)}
        ${renderInlineOrnamentGroup("silver-bauble", 284, 364, 0.76, `${p}-s9`)}
        ${renderInlineOrnamentGroup("red-bauble", 342, 370, 0.74, `${p}-s10`)}
        ${renderInlineOrnamentGroup("gift", 142, 444, 0.76, `${p}-s11`)}
        ${renderInlineOrnamentGroup("snowflake", 206, 442, 0.76, `${p}-s12`)}
        ${renderInlineOrnamentGroup("gold-bauble", 268, 438, 0.8, `${p}-s13`)}
        ${renderInlineOrnamentGroup("bell", 332, 444, 0.76, `${p}-s14`)}
      </g>
    `
    : "";

  return `
    <svg viewBox="0 0 500 640" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustrated Wisheria Christmas Tree">
      <defs>
        <!-- Soft 3D Forest Pine Gradients -->
        <linearGradient id="${p}-pineTop" x1="250" y1="85" x2="250" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2E7452" />
          <stop offset="55%" stop-color="#1B4D36" />
          <stop offset="100%" stop-color="#0E2E20" />
        </linearGradient>
        <linearGradient id="${p}-pineMid1" x1="250" y1="150" x2="250" y2="295" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2B6D4D" />
          <stop offset="60%" stop-color="#184631" />
          <stop offset="100%" stop-color="#0C291C" />
        </linearGradient>
        <linearGradient id="${p}-pineMid2" x1="250" y1="220" x2="250" y2="380" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#266446" />
          <stop offset="60%" stop-color="#16402D" />
          <stop offset="100%" stop-color="#0A2418" />
        </linearGradient>
        <linearGradient id="${p}-pineMid3" x1="250" y1="300" x2="250" y2="465" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#235C40" />
          <stop offset="65%" stop-color="#133A28" />
          <stop offset="100%" stop-color="#081E14" />
        </linearGradient>
        <linearGradient id="${p}-pineBase" x1="250" y1="380" x2="250" y2="545" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#1F533A" />
          <stop offset="65%" stop-color="#103323" />
          <stop offset="100%" stop-color="#071910" />
        </linearGradient>

        <!-- Champagne Gold Topper Star & Ribbon Gradients -->
        <radialGradient id="${p}-starHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFFDF8" stop-opacity="0.9" />
          <stop offset="40%" stop-color="#EDD39C" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#EDD39C" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="${p}-goldStar" x1="228" y1="32" x2="274" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFDF8" />
          <stop offset="45%" stop-color="#EDD39C" />
          <stop offset="100%" stop-color="#A87E38" />
        </linearGradient>
        <linearGradient id="${p}-trunkGrad" x1="226" y1="510" x2="274" y2="575" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#6A452C" />
          <stop offset="50%" stop-color="#4A2E1B" />
          <stop offset="100%" stop-color="#2F1C10" />
        </linearGradient>
        <radialGradient id="${p}-floorShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#020805" stop-opacity="0.72" />
          <stop offset="100%" stop-color="#020805" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="${p}-ribbonGold" x1="120" y1="180" x2="380" y2="490" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#EDD39C" stop-opacity="0.75" />
          <stop offset="50%" stop-color="#FFF6E2" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#B89149" stop-opacity="0.72" />
        </linearGradient>
        <linearGradient id="${p}-giftRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#B22A40" />
          <stop offset="100%" stop-color="#641220" />
        </linearGradient>
        <linearGradient id="${p}-giftCream" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFDF8" />
          <stop offset="100%" stop-color="#DFCBB0" />
        </linearGradient>
        <linearGradient id="${p}-giftGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#F0D8A4" />
          <stop offset="100%" stop-color="#9E7634" />
        </linearGradient>
        <filter id="${p}-softShadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#04100A" flood-opacity="0.45" />
        </filter>
      </defs>

      <!-- Floor Shadow & Warm Tree Skirt -->
      <ellipse cx="250" cy="586" rx="185" ry="26" fill="url(#${p}-floorShadow)" />
      <ellipse cx="250" cy="574" rx="112" ry="18" fill="#5E111E" stroke="#D4B270" stroke-width="1.5" opacity="0.9" />
      <ellipse cx="250" cy="572" rx="82" ry="11" fill="#7E192A" opacity="0.85" />

      <!-- Wooden Tree Trunk -->
      <path d="M232 510H268L274 570C274 573 263 576 250 576C237 576 226 573 226 570L232 510Z" fill="url(#${p}-trunkGrad)" />

      <!-- Tier 5 (Bottom Base Layer) -->
      <g filter="url(#${p}-softShadow)">
        <path d="M250 365C205 415 118 468 68 506C94 520 124 516 148 508C168 525 204 528 228 515C242 527 258 527 272 515C296 528 332 525 352 508C376 516 406 520 432 506C382 468 295 415 250 365Z" fill="url(#${p}-pineBase)" />
      </g>

      <!-- Tier 4 -->
      <g filter="url(#${p}-softShadow)">
        <path d="M250 288C204 334 134 385 88 424C114 436 142 433 164 426C184 442 214 444 234 433C245 443 255 443 266 433C286 444 316 442 336 426C358 433 386 436 412 424C366 385 296 334 250 288Z" fill="url(#${p}-pineMid3)" />
      </g>

      <!-- Tier 3 -->
      <g filter="url(#${p}-softShadow)">
        <path d="M250 212C212 252 152 302 114 340C138 351 162 348 182 342C200 356 224 358 240 348C247 356 253 356 260 348C276 358 300 356 318 342C338 348 362 351 386 340C348 302 288 252 250 212Z" fill="url(#${p}-pineMid2)" />
      </g>

      <!-- Tier 2 -->
      <g filter="url(#${p}-softShadow)">
        <path d="M250 144C218 178 172 222 140 256C162 266 184 263 200 257C216 269 234 271 250 262C266 271 284 269 300 257C316 263 338 266 360 256C328 222 282 178 250 144Z" fill="url(#${p}-pineMid1)" />
      </g>

      <!-- Tier 1 (Top Crown) -->
      <g filter="url(#${p}-softShadow)">
        <path d="M250 82C225 112 192 148 172 178C192 186 210 184 224 179C236 188 245 189 250 183C255 189 264 188 276 179C290 184 308 186 328 178C308 148 275 112 250 82Z" fill="url(#${p}-pineTop)" />
      </g>

      <!-- Subtle Pine Highlight Strokes for Soft 3D Depth -->
      <path d="M250 96C236 122 214 148 194 170" stroke="#4D9B73" stroke-width="1.5" stroke-linecap="round" opacity="0.45" />
      <path d="M250 156C228 190 194 222 162 248" stroke="#4D9B73" stroke-width="1.5" stroke-linecap="round" opacity="0.4" />
      <path d="M250 226C222 266 176 302 138 332" stroke="#4D9B73" stroke-width="1.5" stroke-linecap="round" opacity="0.38" />
      <path d="M250 302C216 346 160 388 112 416" stroke="#4D9B73" stroke-width="1.5" stroke-linecap="round" opacity="0.35" />
      <path d="M250 380C210 426 144 470 94 498" stroke="#4D9B73" stroke-width="1.5" stroke-linecap="round" opacity="0.32" />

      <!-- Silk Champagne Ribbons Draped Across the Tree -->
      <path d="M204 166C234 186 274 186 300 172" stroke="url(#${p}-ribbonGold)" stroke-width="4.5" stroke-linecap="round" opacity="0.72" />
      <path d="M168 244C214 274 288 276 336 250" stroke="url(#${p}-ribbonGold)" stroke-width="5" stroke-linecap="round" opacity="0.7" />
      <path d="M138 326C202 364 302 366 368 334" stroke="url(#${p}-ribbonGold)" stroke-width="5.5" stroke-linecap="round" opacity="0.68" />
      <path d="M108 412C186 456 318 456 394 418" stroke="url(#${p}-ribbonGold)" stroke-width="6" stroke-linecap="round" opacity="0.66" />

      <!-- Glowing Fairy Light Garlands -->
      <g class="fairy-lights">
        <circle class="fairy-bulb" cx="222" cy="175" r="3.8" fill="#FFF7DC" />
        <circle class="fairy-bulb fairy-bulb--alt" cx="252" cy="182" r="4.2" fill="#FFE8A8" />
        <circle class="fairy-bulb fairy-bulb--soft" cx="282" cy="177" r="3.6" fill="#FFF7DC" />

        <circle class="fairy-bulb fairy-bulb--alt" cx="182" cy="250" r="4" fill="#FFE8A8" />
        <circle class="fairy-bulb" cx="225" cy="264" r="4.3" fill="#FFF7DC" />
        <circle class="fairy-bulb fairy-bulb--soft" cx="272" cy="265" r="4.1" fill="#FFE6A3" />
        <circle class="fairy-bulb fairy-bulb--alt" cx="318" cy="254" r="3.9" fill="#FFF7DC" />

        <circle class="fairy-bulb fairy-bulb--soft" cx="152" cy="332" r="4.2" fill="#FFF7DC" />
        <circle class="fairy-bulb" cx="198" cy="348" r="4.5" fill="#FFE8A8" />
        <circle class="fairy-bulb fairy-bulb--alt" cx="250" cy="355" r="4.6" fill="#FFF7DC" />
        <circle class="fairy-bulb fairy-bulb--soft" cx="304" cy="349" r="4.3" fill="#FFE6A3" />
        <circle class="fairy-bulb" cx="352" cy="338" r="4" fill="#FFF7DC" />

        <circle class="fairy-bulb" cx="122" cy="418" r="4.3" fill="#FFE8A8" />
        <circle class="fairy-bulb fairy-bulb--alt" cx="174" cy="436" r="4.6" fill="#FFF7DC" />
        <circle class="fairy-bulb fairy-bulb--soft" cx="230" cy="445" r="4.5" fill="#FFE6A3" />
        <circle class="fairy-bulb" cx="286" cy="444" r="4.6" fill="#FFF7DC" />
        <circle class="fairy-bulb fairy-bulb--alt" cx="342" cy="435" r="4.4" fill="#FFE8A8" />
        <circle class="fairy-bulb fairy-bulb--soft" cx="382" cy="422" r="4" fill="#FFF7DC" />

        <circle class="fairy-bulb fairy-bulb--alt" cx="98" cy="498" r="4.2" fill="#FFF7DC" />
        <circle class="fairy-bulb" cx="162" cy="508" r="4.5" fill="#FFE8A8" />
        <circle class="fairy-bulb fairy-bulb--soft" cx="234" cy="512" r="4.6" fill="#FFF7DC" />
        <circle class="fairy-bulb fairy-bulb--alt" cx="308" cy="510" r="4.5" fill="#FFE6A3" />
        <circle class="fairy-bulb" cx="386" cy="500" r="4.2" fill="#FFF7DC" />
      </g>

      <!-- Delicate Snowflakes & Tiny Accents on Branches -->
      <g stroke="#FFF8EB" stroke-width="1.2" stroke-linecap="round" opacity="0.68">
        <path d="M188 216V228M182 222H194M184 218L192 226M192 218L184 226" />
        <path d="M322 294V306M316 300H328M318 296L326 304M326 296L318 304" />
        <path d="M150 470V482M144 476H156M146 472L154 480M154 472L146 480" />
      </g>

      <!-- Golden Star Topper -->
      <g class="topper-star-glow">
        <circle cx="250" cy="58" r="42" fill="url(#${p}-starHalo)" />
        <path d="M250 24L258.5 46.5L282 49L264 64.5L269 87.5L250 75L231 87.5L236 64.5L218 49L241.5 46.5Z" fill="url(#${p}-goldStar)" stroke="#FFFDF8" stroke-width="1" />
        <circle cx="250" cy="58" r="5" fill="#FFFDF8" opacity="0.85" />
      </g>

      <!-- Sample Showcase Ornaments (Homepage only) -->
      ${heroSampleOrnaments}

      <!-- Gift Boxes Underneath the Tree -->
      <g filter="url(#${p}-softShadow)">
        <!-- Left Burgundy Gift -->
        <rect x="132" y="538" width="54" height="44" rx="6" fill="url(#${p}-giftRed)" />
        <rect x="129" y="534" width="60" height="11" rx="4" fill="#9E2438" />
        <rect x="155" y="534" width="8" height="48" fill="#EDD39C" />
        <rect x="132" y="556" width="54" height="7" fill="#EDD39C" />
        <path d="M159 534C151 524 142 527 148 534M159 534C167 524 176 527 170 534" stroke="#EDD39C" stroke-width="2.6" stroke-linecap="round" />

        <!-- Center-Left Cream Gift -->
        <rect x="192" y="552" width="42" height="34" rx="5" fill="url(#${p}-giftCream)" />
        <rect x="190" y="549" width="46" height="9" rx="3" fill="#FFFDF8" />
        <rect x="210" y="549" width="6" height="37" fill="#8E1D30" />
        <path d="M213 549C206 541 200 544 205 549M213 549C220 541 226 544 221 549" stroke="#8E1D30" stroke-width="2.2" stroke-linecap="round" />

        <!-- Right Champagne Gold Gift -->
        <rect x="296" y="544" width="58" height="42" rx="6" fill="url(#${p}-giftGold)" />
        <rect x="293" y="540" width="64" height="10" rx="4" fill="#F2DBA7" />
        <rect x="321" y="540" width="8" height="46" fill="#7E192A" />
        <rect x="296" y="561" width="58" height="6" fill="#7E192A" />
        <path d="M325 540C317 530 309 533 314 540M325 540C333 530 341 533 336 540" stroke="#7E192A" stroke-width="2.5" stroke-linecap="round" />

        <!-- Far Right Small Burgundy Gift -->
        <rect x="360" y="558" width="34" height="28" rx="5" fill="url(#${p}-giftRed)" />
        <rect x="374" y="558" width="6" height="28" fill="#F2DBA7" />
        <path d="M377 558C371 551 366 553 370 558M377 558C383 551 388 553 384 558" stroke="#F2DBA7" stroke-width="2" stroke-linecap="round" />
      </g>
    </svg>
  `;
}

/**
 * Helper to place inline ornaments onto the homepage showcase tree SVG.
 */
function renderInlineOrnamentGroup(type, cx, cy, scale, key) {
  const inner = getOrnamentInnerPaths(type, key);
  return `<g transform="translate(${cx - 32 * scale}, ${cy - 32 * scale}) scale(${scale})">${inner}</g>`;
}

/**
 * Returns standalone SVG markup for any of the 7 ornament decorations.
 */
function getOrnamentSVG(type, uniqueKey = "orn") {
  return `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${getOrnamentInnerPaths(type, uniqueKey)}
    </svg>
  `;
}

function getOrnamentInnerPaths(type, key) {
  const id = String(key).replace(/[^a-zA-Z0-9_-]/g, "");

  switch (type) {
    case "red-bauble":
      return `
        <defs>
          <radialGradient id="rb-${id}" cx="35%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#FF9AA8" />
            <stop offset="28%" stop-color="#B8293E" />
            <stop offset="72%" stop-color="#7B1525" />
            <stop offset="100%" stop-color="#4A0A14" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="10" r="3.5" stroke="#EDD39C" stroke-width="2" />
        <rect x="26" y="12" width="12" height="6" rx="2" fill="#D4B270" />
        <circle cx="32" cy="36" r="20" fill="url(#rb-${id})" />
        <ellipse cx="25" cy="28" rx="6" ry="3.5" transform="rotate(-28 25 28)" fill="#FFFDF8" opacity="0.45" />
        <path d="M14 38C22 43 42 43 50 38" stroke="#EDD39C" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.7" />
      `;

    case "gold-bauble":
      return `
        <defs>
          <radialGradient id="gb-${id}" cx="34%" cy="30%" r="68%">
            <stop offset="0%" stop-color="#FFFDF8" />
            <stop offset="32%" stop-color="#F2D79B" />
            <stop offset="74%" stop-color="#C29648" />
            <stop offset="100%" stop-color="#7D5C22" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="10" r="3.5" stroke="#FFFDF8" stroke-width="2" />
        <rect x="26" y="12" width="12" height="6" rx="2" fill="#9E7634" />
        <circle cx="32" cy="36" r="20" fill="url(#gb-${id})" />
        <ellipse cx="25" cy="28" rx="6" ry="3.5" transform="rotate(-28 25 28)" fill="#FFFDF8" opacity="0.55" />
        <path d="M15 35C24 41 40 41 49 35" stroke="#7E192A" stroke-width="1.8" opacity="0.65" />
      `;

    case "silver-bauble":
      return `
        <defs>
          <radialGradient id="sb-${id}" cx="35%" cy="30%" r="68%">
            <stop offset="0%" stop-color="#FFFFFF" />
            <stop offset="38%" stop-color="#E6EBF0" />
            <stop offset="75%" stop-color="#A6B3C2" />
            <stop offset="100%" stop-color="#647282" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="10" r="3.5" stroke="#E6EBF0" stroke-width="2" />
        <rect x="26" y="12" width="12" height="6" rx="2" fill="#C4CED9" />
        <circle cx="32" cy="36" r="20" fill="url(#sb-${id})" />
        <ellipse cx="25" cy="28" rx="6" ry="3.5" transform="rotate(-28 25 28)" fill="#FFFFFF" opacity="0.65" />
        <circle cx="32" cy="38" r="2.2" fill="#FFFFFF" opacity="0.85" />
        <circle cx="24" cy="35" r="1.4" fill="#FFFFFF" opacity="0.7" />
        <circle cx="40" cy="35" r="1.4" fill="#FFFFFF" opacity="0.7" />
      `;

    case "star":
      return `
        <defs>
          <linearGradient id="st-${id}" x1="16" y1="12" x2="50" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFFDF8" />
            <stop offset="48%" stop-color="#EDD39C" />
            <stop offset="100%" stop-color="#A77C34" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="9" r="3" stroke="#EDD39C" stroke-width="1.8" />
        <path d="M32 12L38.4 25.5L53 27.6L42.5 37.8L45 52.3L32 45.4L19 52.3L21.5 37.8L11 27.6L25.6 25.5Z" fill="url(#st-${id})" stroke="#FFFDF8" stroke-width="1.2" stroke-linejoin="round" />
        <path d="M32 16L32 34L48 29" stroke="#FFFDF8" stroke-width="1.1" opacity="0.6" stroke-linecap="round" />
      `;

    case "snowflake":
      return `
        <defs>
          <linearGradient id="sf-${id}" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFFDF8" />
            <stop offset="100%" stop-color="#CFE0EE" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="9" r="2.8" stroke="#EDD39C" stroke-width="1.6" />
        <g stroke="url(#sf-${id})" stroke-width="2.6" stroke-linecap="round">
          <line x1="32" y1="14" x2="32" y2="54" />
          <line x1="14" y1="24" x2="50" y2="44" />
          <line x1="50" y1="24" x2="14" y2="44" />
          <path d="M27 19L32 23L37 19" fill="none" stroke-width="2" />
          <path d="M27 49L32 45L37 49" fill="none" stroke-width="2" />
          <path d="M17 29L22 28L21 22" fill="none" stroke-width="2" />
          <path d="M47 39L42 40L43 46" fill="none" stroke-width="2" />
          <path d="M43 22L42 28L47 29" fill="none" stroke-width="2" />
          <path d="M21 46L22 40L17 39" fill="none" stroke-width="2" />
        </g>
        <circle cx="32" cy="34" r="3.5" fill="#EDD39C" />
      `;

    case "bell":
      return `
        <defs>
          <linearGradient id="bl-${id}" x1="18" y1="16" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFFDF8" />
            <stop offset="40%" stop-color="#EBD094" />
            <stop offset="100%" stop-color="#9A7230" />
          </linearGradient>
        </defs>
        <path d="M26 16C22 10 15 14 20 19M38 16C42 10 49 14 44 19" stroke="#A62639" stroke-width="3.2" stroke-linecap="round" />
        <circle cx="32" cy="17" r="3.5" fill="#9E2438" />
        <path d="M32 19C23 19 19 26 18 35L14 45H50L46 35C45 26 41 19 32 19Z" fill="url(#bl-${id})" />
        <path d="M25 24C23 28 22 33 21 38" stroke="#FFFDF8" stroke-width="2" stroke-linecap="round" opacity="0.6" />
        <circle cx="32" cy="48" r="4" fill="#B68B43" />
      `;

    case "gift":
    default:
      return `
        <defs>
          <linearGradient id="gf-${id}" x1="14" y1="18" x2="50" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#B0293E" />
            <stop offset="100%" stop-color="#641220" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="10" r="3" stroke="#EDD39C" stroke-width="1.8" />
        <rect x="14" y="24" width="36" height="30" rx="5" fill="url(#gf-${id})" />
        <rect x="12" y="19" width="40" height="8" rx="3" fill="#9E2438" />
        <rect x="29" y="19" width="6" height="35" fill="#EDD39C" />
        <rect x="14" y="36" width="36" height="5" fill="#EDD39C" />
        <path d="M32 19C26 12 19 14 24 19M32 19C38 12 45 14 40 19" stroke="#EDD39C" stroke-width="2.4" stroke-linecap="round" />
      `;
  }
}

// ------------------------------------------------------------
// 5. SNOWFALL & OPTIONAL CHRISTMAS MUSIC (OFF BY DEFAULT)
// ------------------------------------------------------------

function initSnowfall() {
  const canvas = document.getElementById("snow-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const flakeCount = prefersReducedMotion ? 16 : 54;
  const flakes = Array.from({ length: flakeCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1.1 + Math.random() * 2.5,
    speedY: 0.35 + Math.random() * 0.75,
    drift: (Math.random() - 0.5) * 0.4,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.28 + Math.random() * 0.5
  }));

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  function renderSnow() {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 253, 248, ${f.alpha})`;
      ctx.fill();

      if (!prefersReducedMotion) {
        f.phase += 0.012;
        f.y += f.speedY;
        f.x += f.drift + Math.sin(f.phase) * 0.35;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;
      }
    }
    if (!prefersReducedMotion) {
      requestAnimationFrame(renderSnow);
    }
  }

  renderSnow();
}

/**
 * Gentle synthesized music-box melody ("Silent Night" inspired soft notes)
 * using Web Audio API — no external MP3 needed, OFF by default.
 */
const musicPlayer = (() => {
  let audioCtx = null;
  let stepTimer = null;
  let noteIndex = 0;

  // Soft celesta notes (Hz) & durations (ms)
  const melody = [
    [392.0, 620], [440.0, 300], [392.0, 520], [329.63, 980],
    [392.0, 620], [440.0, 300], [392.0, 520], [329.63, 980],
    [587.33, 720], [587.33, 380], [493.88, 980],
    [523.25, 720], [523.25, 380], [392.0, 980],
    [440.0, 680], [440.0, 360], [523.25, 580], [493.88, 340], [440.0, 500],
    [392.0, 620], [440.0, 300], [392.0, 520], [329.63, 1100]
  ];

  function playNote(freq, durationMs) {
    if (!audioCtx || !state.isMusicOn) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.05);
  }

  function scheduleNext() {
    if (!state.isMusicOn) return;
    const [freq, dur] = melody[noteIndex % melody.length];
    playNote(freq, dur + 220);
    noteIndex += 1;
    stepTimer = setTimeout(scheduleNext, dur);
  }

  return {
    start() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      state.isMusicOn = true;
      scheduleNext();
    },
    stop() {
      state.isMusicOn = false;
      if (stepTimer) {
        clearTimeout(stepTimer);
        stepTimer = null;
      }
    }
  };
})();

// ------------------------------------------------------------
// 6. BACKEND ABSTRACTION (FIREBASE + LOCAL PREVIEW FALLBACK)
// ------------------------------------------------------------

function isFirebaseConfigured() {
  const cfg = window.WISHERIA_FIREBASE_CONFIG;
  return Boolean(
    cfg &&
      cfg.apiKey &&
      cfg.apiKey !== "YOUR_API_KEY" &&
      cfg.projectId &&
      cfg.projectId !== "YOUR_PROJECT_ID"
  );
}

/**
 * Generates a clean readable unique tree ID like "sanika-7k4m"
 */
function generateTreeId(treeName) {
  const slug = (treeName || "wisheria")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 18) || "wisheria";
  const rand = Math.random().toString(36).slice(2, 6);
  return `${slug}-${rand}`;
}

function generateOrnamentId() {
  return `orn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

// ---------- Local Preview Storage (strictly mirrors Firestore separation) ----------
const LOCAL_KEYS = {
  users: "wisheria_local_users",
  session: "wisheria_local_session",
  trees: "wisheria_local_trees",
  ornaments: "wisheria_local_ornaments",
  privateWishes: "wisheria_local_private_wishes"
};

function readLocalJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

async function hashText(text) {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return text;
}

const localBackend = {
  async init() {
    const session = readLocalJson(LOCAL_KEYS.session, null);
    state.currentUser = session;
  },

  async createOwnerAndTree({ ownerName, treeName, email, password }) {
    const users = readLocalJson(LOCAL_KEYS.users, {});
    const normalizedEmail = email.trim().toLowerCase();
    if (users[normalizedEmail]) {
      throw new Error("An account with this email already exists. Please log in instead.");
    }

    const uid = `user_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const passwordHash = await hashText(password);
    users[normalizedEmail] = { uid, email: normalizedEmail, ownerName, passwordHash };
    writeLocalJson(LOCAL_KEYS.users, users);

    const session = { uid, email: normalizedEmail };
    writeLocalJson(LOCAL_KEYS.session, session);
    state.currentUser = session;

    const treeId = generateTreeId(treeName);
    const tree = {
      treeId,
      treeName,
      ownerName,
      ownerUid: uid,
      createdAt: new Date().toISOString()
    };

    const trees = readLocalJson(LOCAL_KEYS.trees, {});
    trees[treeId] = tree;
    writeLocalJson(LOCAL_KEYS.trees, trees);
    return tree;
  },

  async loginOwner({ email, password }) {
    const users = readLocalJson(LOCAL_KEYS.users, {});
    const normalizedEmail = email.trim().toLowerCase();
    const user = users[normalizedEmail];
    if (!user) {
      throw new Error("No owner account found for that email address.");
    }
    const passwordHash = await hashText(password);
    if (user.passwordHash !== passwordHash) {
      throw new Error("Incorrect password. Please try again.");
    }

    const session = { uid: user.uid, email: user.email };
    writeLocalJson(LOCAL_KEYS.session, session);
    state.currentUser = session;

    const tree = await this.getTreeByOwner(user.uid);
    if (!tree) {
      throw new Error("Could not find a Christmas tree for this account.");
    }
    return tree;
  },

  async logoutOwner() {
    localStorage.removeItem(LOCAL_KEYS.session);
    state.currentUser = null;
  },

  async getTreeByOwner(uid) {
    const trees = readLocalJson(LOCAL_KEYS.trees, {});
    return Object.values(trees).find((t) => t.ownerUid === uid) || null;
  },

  async getTreeAndOrnaments(treeId) {
    const trees = readLocalJson(LOCAL_KEYS.trees, {});
    const tree = trees[treeId] || null;
    if (!tree) return { tree: null, ornaments: [] };

    const allOrnaments = readLocalJson(LOCAL_KEYS.ornaments, {});
    const list = (allOrnaments[treeId] || []).slice().sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );
    return { tree, ornaments: list };
  },

  async addWish({ treeId, ornamentType, displayName, wishText, slotIndex }) {
    const ornamentId = generateOrnamentId();
    const createdAt = new Date().toISOString();

    // 1. Public ornament record (NO wishText!)
    const publicOrnament = {
      ornamentId,
      treeId,
      ornamentType,
      displayName,
      slotIndex,
      createdAt
    };

    const allOrnaments = readLocalJson(LOCAL_KEYS.ornaments, {});
    if (!allOrnaments[treeId]) allOrnaments[treeId] = [];
    allOrnaments[treeId].push(publicOrnament);
    writeLocalJson(LOCAL_KEYS.ornaments, allOrnaments);

    // 2. Private wish record (stored separately)
    const privateWishes = readLocalJson(LOCAL_KEYS.privateWishes, {});
    if (!privateWishes[treeId]) privateWishes[treeId] = {};
    privateWishes[treeId][ornamentId] = {
      ornamentId,
      treeId,
      ornamentType,
      displayName,
      wishText,
      createdAt
    };
    writeLocalJson(LOCAL_KEYS.privateWishes, privateWishes);

    return publicOrnament;
  },

  async getPrivateWish(treeId, ornamentId) {
    const trees = readLocalJson(LOCAL_KEYS.trees, {});
    const tree = trees[treeId];
    if (!tree || !state.currentUser || state.currentUser.uid !== tree.ownerUid) {
      throw new Error("Permission denied: only the tree owner can read private wishes.");
    }
    const privateWishes = readLocalJson(LOCAL_KEYS.privateWishes, {});
    return (privateWishes[treeId] && privateWishes[treeId][ornamentId]) || null;
  },

  async deleteWish(treeId, ornamentId) {
    const trees = readLocalJson(LOCAL_KEYS.trees, {});
    const tree = trees[treeId];
    if (!tree || !state.currentUser || state.currentUser.uid !== tree.ownerUid) {
      throw new Error("Permission denied: only the tree owner can delete wishes.");
    }

    const allOrnaments = readLocalJson(LOCAL_KEYS.ornaments, {});
    allOrnaments[treeId] = (allOrnaments[treeId] || []).filter((o) => o.ornamentId !== ornamentId);
    writeLocalJson(LOCAL_KEYS.ornaments, allOrnaments);

    const privateWishes = readLocalJson(LOCAL_KEYS.privateWishes, {});
    if (privateWishes[treeId]) {
      delete privateWishes[treeId][ornamentId];
      writeLocalJson(LOCAL_KEYS.privateWishes, privateWishes);
    }
  }
};

// ---------- Live Firebase Modular SDK Backend ----------
const firebaseBackend = {
  sdk: null,
  auth: null,
  db: null,

  async init() {
    const [appMod, authMod, fsMod] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
    ]);

    const app = appMod.initializeApp(window.WISHERIA_FIREBASE_CONFIG);
    this.auth = authMod.getAuth(app);
    this.db = fsMod.getFirestore(app);
    this.sdk = { ...authMod, ...fsMod };

    await new Promise((resolve) => {
      let settled = false;
      this.sdk.onAuthStateChanged(this.auth, (user) => {
        state.currentUser = user ? { uid: user.uid, email: user.email } : null;
        updateHeaderAuthUI();
        if (state.currentTree) {
          updateTreeAccessUI();
        }
        if (!settled) {
          settled = true;
          resolve();
        }
      });
    });
  },

  async createOwnerAndTree({ ownerName, treeName, email, password }) {
    const { createUserWithEmailAndPassword, doc, setDoc, serverTimestamp } = this.sdk;
    const cred = await createUserWithEmailAndPassword(this.auth, email.trim(), password);
    const uid = cred.user.uid;
    state.currentUser = { uid, email: cred.user.email };

    const treeId = generateTreeId(treeName);
    const treeData = {
      treeId,
      treeName,
      ownerName,
      ownerUid: uid,
      createdAt: serverTimestamp()
    };

    await setDoc(doc(this.db, "trees", treeId), treeData);
    return { ...treeData, createdAt: new Date().toISOString() };
  },

  async loginOwner({ email, password }) {
    const { signInWithEmailAndPassword } = this.sdk;
    const cred = await signInWithEmailAndPassword(this.auth, email.trim(), password);
    state.currentUser = { uid: cred.user.uid, email: cred.user.email };
    const tree = await this.getTreeByOwner(cred.user.uid);
    if (!tree) {
      throw new Error("Signed in, but no Christmas tree was found for this account.");
    }
    return tree;
  },

  async logoutOwner() {
    await this.sdk.signOut(this.auth);
    state.currentUser = null;
  },

  async getTreeByOwner(uid) {
    const { collection, query, where, limit, getDocs } = this.sdk;
    const q = query(collection(this.db, "trees"), where("ownerUid", "==", uid), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs[0].data();
  },

  async getTreeAndOrnaments(treeId) {
    const { doc, getDoc, collection, query, orderBy, getDocs } = this.sdk;
    const treeSnap = await getDoc(doc(this.db, "trees", treeId));
    if (!treeSnap.exists()) return { tree: null, ornaments: [] };

    const tree = treeSnap.data();
    const ornamentsQ = query(
      collection(this.db, "trees", treeId, "ornaments"),
      orderBy("createdAt", "asc")
    );
    const ornSnap = await getDocs(ornamentsQ);
    const ornaments = ornSnap.docs.map((d) => d.data());
    return { tree, ornaments };
  },

  async addWish({ treeId, ornamentType, displayName, wishText, slotIndex }) {
    const { doc, writeBatch, serverTimestamp } = this.sdk;
    const ornamentId = generateOrnamentId();
    const batch = writeBatch(this.db);

    const publicRef = doc(this.db, "trees", treeId, "ornaments", ornamentId);
    const privateRef = doc(this.db, "trees", treeId, "privateWishes", ornamentId);

    const publicOrnament = {
      ornamentId,
      treeId,
      ornamentType,
      displayName,
      slotIndex,
      createdAt: serverTimestamp()
    };

    const privateWish = {
      ornamentId,
      treeId,
      ornamentType,
      displayName,
      wishText,
      createdAt: serverTimestamp()
    };

    batch.set(publicRef, publicOrnament);
    batch.set(privateRef, privateWish);
    await batch.commit();

    return { ...publicOrnament, createdAt: new Date().toISOString() };
  },

  async getPrivateWish(treeId, ornamentId) {
    const { doc, getDoc } = this.sdk;
    const wishSnap = await getDoc(doc(this.db, "trees", treeId, "privateWishes", ornamentId));
    if (!wishSnap.exists()) return null;
    return wishSnap.data();
  },

  async deleteWish(treeId, ornamentId) {
    const { doc, writeBatch } = this.sdk;
    const batch = writeBatch(this.db);
    batch.delete(doc(this.db, "trees", treeId, "ornaments", ornamentId));
    batch.delete(doc(this.db, "trees", treeId, "privateWishes", ornamentId));
    await batch.commit();
  }
};

function getBackend() {
  return state.backendMode === "firebase" ? firebaseBackend : localBackend;
}

// ------------------------------------------------------------
// 7. ROUTING & SHARE URL HELPERS
// ------------------------------------------------------------

function getTreeIdFromLocation() {
  // 1. Path route: /tree/<tree-id>
  const pathMatch = window.location.pathname.match(/\/tree\/([^/?#]+)/i);
  if (pathMatch && pathMatch[1]) {
    return decodeURIComponent(pathMatch[1]);
  }
  // 2. Hash route: #/tree/<tree-id>
  const hashMatch = window.location.hash.match(/^#\/?tree\/([^/?#]+)/i);
  if (hashMatch && hashMatch[1]) {
    return decodeURIComponent(hashMatch[1]);
  }
  // 3. Query parameter: ?tree=<tree-id>
  const params = new URLSearchParams(window.location.search);
  if (params.get("tree")) {
    return params.get("tree").trim();
  }
  return null;
}

function extractTreeIdFromInput(raw) {
  const value = (raw || "").trim();
  if (!value) return "";

  const pathMatch = value.match(/\/tree\/([^/?#\s]+)/i);
  if (pathMatch && pathMatch[1]) return decodeURIComponent(pathMatch[1]);

  const queryMatch = value.match(/[?&]tree=([^&#\s]+)/i);
  if (queryMatch && queryMatch[1]) return decodeURIComponent(queryMatch[1]);

  return value.replace(/^#\/?/, "");
}

function buildShareLink(treeId) {
  if (window.location.protocol === "file:") {
    return `${window.location.href.split("#")[0]}#/tree/${encodeURIComponent(treeId)}`;
  }
  // Using hash route guarantees opening the link works on every static host AND Firebase Hosting
  const base = `${window.location.origin}${window.location.pathname.replace(/\/tree\/.*$/, "/")}`;
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  return `${cleanBase}#/tree/${encodeURIComponent(treeId)}`;
}

function navigateToHome() {
  state.currentTree = null;
  state.ornaments = [];
  if (window.location.hash !== "#/") {
    window.location.hash = "#/";
  }
  showView("home");
}

async function navigateToTree(treeId) {
  if (!treeId) {
    navigateToHome();
    return;
  }

  const targetHash = `#/tree/${encodeURIComponent(treeId)}`;
  if (window.location.hash !== targetHash) {
    window.location.hash = targetHash;
  }

  await loadAndRenderTree(treeId);
}

// ------------------------------------------------------------
// 8. UI RENDERING & MODALS
// ------------------------------------------------------------

function showView(viewName) {
  if (viewName === "tree") {
    dom.viewHome.classList.remove("view--active");
    dom.viewTree.classList.add("view--active");
  } else {
    dom.viewTree.classList.remove("view--active");
    dom.viewHome.classList.add("view--active");
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(modalEl) {
  modalEl.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal(modalEl) {
  modalEl.classList.add("hidden");
  const anyOpen = document.querySelector(".modal-backdrop:not(.hidden)");
  if (!anyOpen) {
    document.body.style.overflow = "";
  }
}

function clearFormError(errorEl) {
  errorEl.textContent = "";
  errorEl.classList.add("hidden");
}

function showFormError(errorEl, message) {
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
}

function isCurrentUserTreeOwner() {
  return Boolean(
    state.currentTree &&
      state.currentUser &&
      state.currentUser.uid === state.currentTree.ownerUid
  );
}

function updateHeaderAuthUI() {
  if (state.currentUser) {
    dom.navMyTreeBtn.classList.remove("hidden");
    dom.navLoginBtn.classList.add("hidden");
    dom.navLogoutBtn.classList.remove("hidden");
  } else {
    dom.navMyTreeBtn.classList.add("hidden");
    dom.navLoginBtn.classList.remove("hidden");
    dom.navLogoutBtn.classList.add("hidden");
  }
}

function updateTreeAccessUI() {
  if (!state.currentTree) return;
  const isOwner = isCurrentUserTreeOwner();

  if (isOwner) {
    dom.accessBadge.textContent = "Owner View • Click any ornament to read your wishes";
    dom.accessBadge.classList.remove("access-badge--visitor");
    dom.accessBadge.classList.add("access-badge--owner");
    dom.treeInteractionHint.textContent = "Click any ornament on your tree to read the full wish.";
  } else {
    dom.accessBadge.textContent = "Visitor View • Wishes are private to the owner";
    dom.accessBadge.classList.remove("access-badge--owner");
    dom.accessBadge.classList.add("access-badge--visitor");
    dom.treeInteractionHint.textContent = "Click any ornament to see who sent it, or hang your own wish!";
  }
}

function pickNextSlotIndex(existingOrnaments) {
  const usedSlots = new Set(
    existingOrnaments.map((o) => Number(o.slotIndex)).filter((n) => !Number.isNaN(n))
  );
  for (let i = 0; i < TREE_ORNAMENT_SLOTS.length; i += 1) {
    if (!usedSlots.has(i)) return i;
  }
  return existingOrnaments.length;
}

function getSlotCoordinates(slotIndex) {
  if (slotIndex >= 0 && slotIndex < TREE_ORNAMENT_SLOTS.length) {
    return TREE_ORNAMENT_SLOTS[slotIndex];
  }
  // Overflow placement neatly distributed within pine triangle
  const overflowIdx = slotIndex - TREE_ORNAMENT_SLOTS.length;
  const rowProgress = ((overflowIdx * 7) % 10) / 10; // 0.0 to 0.9
  const y = 30 + rowProgress * 42;
  const halfWidth = 10 + rowProgress * 26;
  const offset = (((overflowIdx * 13) % 11) - 5) / 5;
  const x = 50 + offset * halfWidth;
  return { x, y };
}

function formatDate(rawDate) {
  if (!rawDate) return "";
  let dateObj;
  if (typeof rawDate.toDate === "function") {
    dateObj = rawDate.toDate();
  } else {
    dateObj = new Date(rawDate);
  }
  if (Number.isNaN(dateObj.getTime())) return "";
  return dateObj.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

async function loadAndRenderTree(treeId) {
  try {
    const { tree, ornaments } = await getBackend().getTreeAndOrnaments(treeId);
    if (!tree) {
      showView("home");
      openModal(dom.modalOpenTree);
      switchOpenTreeTab("visit");
      showFormError(dom.visitError, "We could not find a Christmas tree with that link or ID.");
      return;
    }

    state.currentTree = tree;
    state.ornaments = ornaments;

    dom.treeTitle.textContent = tree.treeName;
    dom.treeSubtitle.textContent = `A Wisheria tree created by ${tree.ownerName}`;

    const shareUrl = buildShareLink(tree.treeId);
    dom.shareLinkDisplay.textContent = shareUrl;
    dom.copyFeedback.textContent = "";

    updateTreeAccessUI();
    renderOrnamentsOnTree();
    showView("tree");
  } catch (err) {
    console.error("Error loading tree:", err);
    showView("home");
    openModal(dom.modalOpenTree);
    switchOpenTreeTab("visit");
    showFormError(dom.visitError, friendlyErrorMessage(err));
  }
}

function renderOrnamentsOnTree() {
  const ornaments = state.ornaments;
  const count = ornaments.length;

  dom.wishCounter.textContent =
    count === 1 ? "1 Wish Hanging on This Tree" : `${count} Wishes Hanging on This Tree`;

  if (count === 0) {
    dom.emptyTreeNote.classList.remove("hidden");
  } else {
    dom.emptyTreeNote.classList.add("hidden");
  }

  dom.ornamentsLayer.innerHTML = "";

  ornaments.forEach((orn, index) => {
    const slotIdx = typeof orn.slotIndex === "number" ? orn.slotIndex : index;
    const coords = getSlotCoordinates(slotIdx);
    const isSecret = orn.displayName === "Secret Wisher";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tree-ornament";
    if (orn.ornamentId === state.newestOrnamentId) {
      btn.classList.add("tree-ornament--new");
    }
    btn.style.left = `${coords.x}%`;
    btn.style.top = `${coords.y}%`;
    btn.style.animationDelay = `${(index % 6) * 0.45}s`;
    btn.setAttribute("aria-label", `Christmas wish ornament from ${orn.displayName}`);

    btn.innerHTML = `
      <span class="ornament-thread" aria-hidden="true"></span>
      <span class="ornament-visual">${getOrnamentSVG(orn.ornamentType, orn.ornamentId)}</span>
      <span class="ornament-tag ${isSecret ? "ornament-tag--secret" : ""}"></span>
    `;
    btn.querySelector(".ornament-tag").textContent = orn.displayName;

    btn.addEventListener("click", () => handleOrnamentClick(orn));
    dom.ornamentsLayer.appendChild(btn);
  });

  state.newestOrnamentId = null;
}

// ------------------------------------------------------------
// 9. ORNAMENT PICKER & LIVE PREVIEW
// ------------------------------------------------------------

function renderOrnamentPicker() {
  dom.ornamentPicker.innerHTML = "";
  for (const item of ORNAMENT_TYPES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ornament-option";
    if (item.id === state.selectedOrnamentType) {
      btn.classList.add("ornament-option--selected");
    }
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", item.id === state.selectedOrnamentType ? "true" : "false");
    btn.innerHTML = `
      <span class="ornament-option-icon">${getOrnamentSVG(item.id, `pick-${item.id}`)}</span>
      <span>${item.label}</span>
    `;
    btn.addEventListener("click", () => {
      state.selectedOrnamentType = item.id;
      renderOrnamentPicker();
      updateOrnamentPreview();
    });
    dom.ornamentPicker.appendChild(btn);
  }
}

function updateOrnamentPreview() {
  dom.ornamentPreviewStage.innerHTML = getOrnamentSVG(state.selectedOrnamentType, "preview");

  if (dom.wishSecret.checked) {
    dom.ornamentPreviewName.textContent = "Secret Wisher";
    dom.ornamentPreviewName.classList.add("ornament-preview-tag--secret");
  } else {
    const typedName = dom.wishName.value.trim();
    dom.ornamentPreviewName.textContent = typedName || "Your Name";
    dom.ornamentPreviewName.classList.remove("ornament-preview-tag--secret");
  }
}

// ------------------------------------------------------------
// 10. EVENT HANDLERS
// ------------------------------------------------------------

function switchOpenTreeTab(tab) {
  if (tab === "login") {
    dom.tabOwnerLogin.classList.add("modal-tab--active");
    dom.tabOwnerLogin.setAttribute("aria-selected", "true");
    dom.tabVisitTree.classList.remove("modal-tab--active");
    dom.tabVisitTree.setAttribute("aria-selected", "false");
    dom.formOwnerLogin.classList.remove("hidden");
    dom.formVisitTree.classList.add("hidden");
  } else {
    dom.tabVisitTree.classList.add("modal-tab--active");
    dom.tabVisitTree.setAttribute("aria-selected", "true");
    dom.tabOwnerLogin.classList.remove("modal-tab--active");
    dom.tabOwnerLogin.setAttribute("aria-selected", "false");
    dom.formVisitTree.classList.remove("hidden");
    dom.formOwnerLogin.classList.add("hidden");
  }
  clearFormError(dom.visitError);
  clearFormError(dom.loginError);
}

async function handleOrnamentClick(ornament) {
  state.activeOrnamentForModal = ornament;
  dom.viewWishOrnament.innerHTML = getOrnamentSVG(ornament.ornamentType, `modal-${ornament.ornamentId}`);
  dom.viewWishEyebrow.textContent =
    ornament.displayName === "Secret Wisher" ? "Secret Christmas Ornament" : "Christmas Wish Ornament";
  dom.viewWishTitle.textContent = `From ${ornament.displayName}`;

  if (!isCurrentUserTreeOwner()) {
    // Visitor: strictly show sealed message (never request privateWishes)
    dom.viewWishLocked.classList.remove("hidden");
    dom.viewWishOwner.classList.add("hidden");
    openModal(dom.modalViewWish);
    return;
  }

  // Authenticated Tree Owner: fetch private wish from protected collection
  dom.viewWishLocked.classList.add("hidden");
  dom.viewWishOwner.classList.remove("hidden");
  dom.ownerWishLoading.classList.remove("hidden");
  dom.ownerWishText.classList.add("hidden");
  dom.ownerWishDate.textContent = "";
  dom.btnDeleteWish.disabled = false;
  dom.btnDeleteWish.dataset.confirming = "false";
  dom.btnDeleteWish.textContent = "Delete Wish";
  openModal(dom.modalViewWish);

  try {
    const wishDoc = await getBackend().getPrivateWish(state.currentTree.treeId, ornament.ornamentId);
    dom.ownerWishLoading.classList.add("hidden");
    dom.ownerWishText.classList.remove("hidden");
    dom.ownerWishText.textContent = wishDoc
      ? wishDoc.wishText
      : "This wish message could not be loaded.";
    const formatted = formatDate(wishDoc ? wishDoc.createdAt : ornament.createdAt);
    dom.ownerWishDate.textContent = formatted ? `Received on ${formatted}` : "";
  } catch (err) {
    dom.ownerWishLoading.classList.add("hidden");
    dom.ownerWishText.classList.remove("hidden");
    dom.ownerWishText.textContent = friendlyErrorMessage(err);
  }
}

function friendlyErrorMessage(err) {
  const code = err && err.code ? String(err.code) : "";
  if (code.includes("email-already-in-use")) {
    return "This email is already registered. Please log in instead.";
  }
  if (code.includes("invalid-email")) {
    return "Please enter a valid email address.";
  }
  if (code.includes("weak-password")) {
    return "Please choose a password with at least 6 characters.";
  }
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) {
    return "Incorrect email or password. Please check and try again.";
  }
  if (code.includes("permission-denied")) {
    return "Permission denied by security rules. Make sure only the tree owner is reading private wishes.";
  }
  return (err && err.message) || "Something went wrong. Please try again.";
}

function bindEvents() {
  // Navigation & Top Header
  dom.brandHomeLink.addEventListener("click", (e) => {
    e.preventDefault();
    navigateToHome();
  });

  dom.btnBackHome.addEventListener("click", () => {
    navigateToHome();
  });

  dom.musicToggle.addEventListener("click", () => {
    if (state.isMusicOn) {
      musicPlayer.stop();
      dom.musicLabel.textContent = "Music: Off";
      dom.musicToggle.setAttribute("aria-pressed", "false");
      dom.musicToggle.classList.remove("is-active");
    } else {
      musicPlayer.start();
      dom.musicLabel.textContent = "Music: On";
      dom.musicToggle.setAttribute("aria-pressed", "true");
      dom.musicToggle.classList.add("is-active");
    }
  });

  dom.navLoginBtn.addEventListener("click", () => {
    switchOpenTreeTab("login");
    openModal(dom.modalOpenTree);
  });

  dom.navMyTreeBtn.addEventListener("click", async () => {
    if (!state.currentUser) return;
    const myTree = await getBackend().getTreeByOwner(state.currentUser.uid);
    if (myTree) {
      await navigateToTree(myTree.treeId);
    } else {
      openModal(dom.modalCreateTree);
    }
  });

  dom.navLogoutBtn.addEventListener("click", async () => {
    await getBackend().logoutOwner();
    updateHeaderAuthUI();
    if (state.currentTree) {
      updateTreeAccessUI();
    }
  });

  // Homepage Buttons
  dom.btnOpenCreate.addEventListener("click", () => {
    clearFormError(dom.createError);
    openModal(dom.modalCreateTree);
  });

  dom.btnOpenTreeModal.addEventListener("click", () => {
    switchOpenTreeTab("visit");
    openModal(dom.modalOpenTree);
  });

  dom.switchToLogin.addEventListener("click", () => {
    closeModal(dom.modalCreateTree);
    switchOpenTreeTab("login");
    openModal(dom.modalOpenTree);
  });

  // Tabs inside Open Tree Modal
  dom.tabVisitTree.addEventListener("click", () => switchOpenTreeTab("visit"));
  dom.tabOwnerLogin.addEventListener("click", () => switchOpenTreeTab("login"));

  // Close Modals via X button, backdrop click, or Escape key
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.getAttribute("data-close-modal"));
      if (target) closeModal(target);
    });
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-backdrop:not(.hidden)").forEach((m) => closeModal(m));
    }
  });

  // Create Tree Submit
  dom.formCreateTree.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFormError(dom.createError);

    const ownerName = dom.createOwnerName.value.trim();
    const treeName = dom.createTreeName.value.trim();
    const email = dom.createEmail.value.trim();
    const password = dom.createPassword.value;

    if (!ownerName || !treeName || !email || !password) {
      showFormError(dom.createError, "Please fill in all fields to create your Christmas tree.");
      return;
    }
    if (password.length < 6) {
      showFormError(dom.createError, "Password must be at least 6 characters long.");
      return;
    }

    dom.btnSubmitCreate.disabled = true;
    dom.btnSubmitCreate.textContent = "CREATING YOUR TREE…";

    try {
      const tree = await getBackend().createOwnerAndTree({ ownerName, treeName, email, password });
      updateHeaderAuthUI();
      dom.formCreateTree.reset();
      closeModal(dom.modalCreateTree);
      await navigateToTree(tree.treeId);
    } catch (err) {
      showFormError(dom.createError, friendlyErrorMessage(err));
    } finally {
      dom.btnSubmitCreate.disabled = false;
      dom.btnSubmitCreate.textContent = "CREATE MY TREE";
    }
  });

  // Visit Tree Submit
  dom.formVisitTree.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFormError(dom.visitError);

    const treeId = extractTreeIdFromInput(dom.visitTreeInput.value);
    if (!treeId) {
      showFormError(dom.visitError, "Please paste a valid Wisheria tree link or Tree ID.");
      return;
    }

    dom.btnSubmitVisit.disabled = true;
    dom.btnSubmitVisit.textContent = "OPENING TREE…";

    try {
      const { tree } = await getBackend().getTreeAndOrnaments(treeId);
      if (!tree) {
        showFormError(dom.visitError, "No Christmas tree found for that link or ID. Please double-check it.");
        return;
      }
      dom.formVisitTree.reset();
      closeModal(dom.modalOpenTree);
      await navigateToTree(tree.treeId);
    } catch (err) {
      showFormError(dom.visitError, friendlyErrorMessage(err));
    } finally {
      dom.btnSubmitVisit.disabled = false;
      dom.btnSubmitVisit.textContent = "OPEN CHRISTMAS TREE";
    }
  });

  // Owner Login Submit
  dom.formOwnerLogin.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFormError(dom.loginError);

    const email = dom.loginEmail.value.trim();
    const password = dom.loginPassword.value;
    if (!email || !password) {
      showFormError(dom.loginError, "Please enter your registered email and password.");
      return;
    }

    dom.btnSubmitLogin.disabled = true;
    dom.btnSubmitLogin.textContent = "LOGGING IN…";

    try {
      const tree = await getBackend().loginOwner({ email, password });
      updateHeaderAuthUI();
      dom.formOwnerLogin.reset();
      closeModal(dom.modalOpenTree);
      await navigateToTree(tree.treeId);
    } catch (err) {
      showFormError(dom.loginError, friendlyErrorMessage(err));
    } finally {
      dom.btnSubmitLogin.disabled = false;
      dom.btnSubmitLogin.textContent = "LOG IN TO MY TREE";
    }
  });

  // Open Hang Your Wish Modal
  dom.btnHangWish.addEventListener("click", () => {
    clearFormError(dom.hangError);
    dom.formHangWish.reset();
    dom.wishCharCount.textContent = "0 / 600";
    state.selectedOrnamentType = "red-bauble";
    dom.hangWishFormView.classList.remove("hidden");
    dom.hangWishSuccessView.classList.add("hidden");
    renderOrnamentPicker();
    updateOrnamentPreview();
    openModal(dom.modalHangWish);
  });

  dom.wishName.addEventListener("input", updateOrnamentPreview);
  dom.wishSecret.addEventListener("change", updateOrnamentPreview);
  dom.wishMessage.addEventListener("input", () => {
    dom.wishCharCount.textContent = `${dom.wishMessage.value.length} / 600`;
  });

  // Submit Christmas Wish
  dom.formHangWish.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFormError(dom.hangError);
    if (!state.currentTree) return;

    const rawName = dom.wishName.value.trim();
    const isSecret = dom.wishSecret.checked;
    const wishText = dom.wishMessage.value.trim();

    if (!isSecret && !rawName) {
      showFormError(dom.hangError, "Please enter your name or choose 'Send as Secret Wisher'.");
      return;
    }
    if (!wishText) {
      showFormError(dom.hangError, "Please write a Christmas wish before sending.");
      return;
    }

    const displayName = isSecret ? "Secret Wisher" : rawName.slice(0, 40);
    const slotIndex = pickNextSlotIndex(state.ornaments);

    dom.btnSubmitWish.disabled = true;
    dom.btnSubmitWish.textContent = "HANGING ON TREE…";

    try {
      const addedOrnament = await getBackend().addWish({
        treeId: state.currentTree.treeId,
        ornamentType: state.selectedOrnamentType,
        displayName,
        wishText,
        slotIndex
      });

      state.newestOrnamentId = addedOrnament.ornamentId;
      state.ornaments.push(addedOrnament);
      renderOrnamentsOnTree();

      dom.successOrnamentDisplay.innerHTML = getOrnamentSVG(state.selectedOrnamentType, "success");
      dom.successWisherLabel.textContent = displayName;
      dom.hangWishFormView.classList.add("hidden");
      dom.hangWishSuccessView.classList.remove("hidden");
    } catch (err) {
      showFormError(dom.hangError, friendlyErrorMessage(err));
    } finally {
      dom.btnSubmitWish.disabled = false;
      dom.btnSubmitWish.textContent = "SEND MY WISH";
    }
  });

  dom.btnCloseSuccess.addEventListener("click", () => {
    closeModal(dom.modalHangWish);
  });

  // Delete Wish (Owner only, two-click confirmation)
  dom.btnDeleteWish.addEventListener("click", async () => {
    if (!state.currentTree || !state.activeOrnamentForModal || !isCurrentUserTreeOwner()) return;

    if (dom.btnDeleteWish.dataset.confirming !== "true") {
      dom.btnDeleteWish.dataset.confirming = "true";
      dom.btnDeleteWish.textContent = "Click again to confirm delete";
      return;
    }

    dom.btnDeleteWish.disabled = true;
    dom.btnDeleteWish.textContent = "Deleting…";

    try {
      const ornamentId = state.activeOrnamentForModal.ornamentId;
      await getBackend().deleteWish(state.currentTree.treeId, ornamentId);
      state.ornaments = state.ornaments.filter((o) => o.ornamentId !== ornamentId);
      renderOrnamentsOnTree();
      closeModal(dom.modalViewWish);
    } catch (err) {
      dom.ownerWishDate.textContent = friendlyErrorMessage(err);
      dom.btnDeleteWish.disabled = false;
      dom.btnDeleteWish.dataset.confirming = "false";
      dom.btnDeleteWish.textContent = "Delete Wish";
    }
  });

  // Share Buttons
  dom.btnCopyLink.addEventListener("click", async () => {
    if (!state.currentTree) return;
    const shareUrl = buildShareLink(state.currentTree.treeId);
    try {
      await navigator.clipboard.writeText(shareUrl);
      dom.copyFeedback.textContent = "Tree link copied! Share it with your friends and family.";
      dom.btnCopyLink.textContent = "COPIED!";
      setTimeout(() => {
        dom.btnCopyLink.textContent = "COPY LINK";
      }, 2200);
    } catch {
      dom.copyFeedback.textContent = "Copy the link shown above to share your tree.";
    }
  });

  dom.btnWhatsappShare.addEventListener("click", () => {
    if (!state.currentTree) return;
    const shareUrl = buildShareLink(state.currentTree.treeId);
    const text = `Hang a Christmas wish ornament on "${state.currentTree.treeName}" on sanika.02 — WISHERIA! ${shareUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  // Browser Back / Forward Hash Routing
  window.addEventListener("hashchange", () => {
    const treeId = getTreeIdFromLocation();
    if (treeId) {
      loadAndRenderTree(treeId);
    } else {
      state.currentTree = null;
      showView("home");
    }
  });
}

// ------------------------------------------------------------
// 11. APP INITIALIZATION
// ------------------------------------------------------------

async function initApp() {
  initSnowfall();
  dom.heroTreeArtwork.innerHTML = buildChristmasTreeSVG(true);
  dom.interactiveTreeArtwork.innerHTML = buildChristmasTreeSVG(false);
  renderOrnamentPicker();
  bindEvents();

  if (isFirebaseConfigured()) {
    try {
      await firebaseBackend.init();
      state.backendMode = "firebase";
      dom.modeIndicator.classList.add("hidden");
    } catch (err) {
      console.warn("Firebase failed to initialize, falling back to Local Preview mode:", err);
      state.backendMode = "local";
      await localBackend.init();
      dom.modeIndicator.classList.remove("hidden");
    }
  } else {
    state.backendMode = "local";
    await localBackend.init();
    dom.modeIndicator.classList.remove("hidden");
  }

  updateHeaderAuthUI();

  const initialTreeId = getTreeIdFromLocation();
  if (initialTreeId) {
    await loadAndRenderTree(initialTreeId);
  } else {
    showView("home");
  }

  setTimeout(() => {
    dom.loadingScreen.classList.add("is-done");
  }, 380);
}

initApp();
