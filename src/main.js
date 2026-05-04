import {
  createApp,
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch,
} from "https://unpkg.com/vue@3/dist/vue.esm-browser.prod.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateAuthProfile,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js";
import {
  deleteObject,
  getDownloadURL,
  getStorage,
  ref as storageRef,
  uploadBytes,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-storage.js";
import { firebaseConfig, firebaseProjectConfigured } from "./config.js";

const FIREBASE_SDK_READY = firebaseProjectConfigured;
const REACTION_OPTIONS = ["\u{1F44D}", "\u{2764}\u{FE0F}", "\u{1F602}", "\u{1F62E}", "\u{1F389}"];
const STICKER_COLORS = ["#111827", "#ef4444", "#0ea5e9", "#22c55e", "#f59e0b", "#a855f7"];
const BRUSH_SIZES = [4, 8, 14, 22];
const STICKER_TOOLS = [
  { id: "brush", label: "Brush" },
  { id: "eraser", label: "Eraser" },
];
const STICKER_BRUSH_CURSOR = `url("data:image/svg+xml;utf8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <g transform="translate(2 1) rotate(22 14 14)">
      <path d="M19.5 3.5 24 8l-12 12-4.5 1 1-4.5L19.5 3.5z" fill="#111827"/>
      <path d="M18 5 22.5 9.5" stroke="#fbbf24" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M8.2 17.8 10.4 20" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M7.6 20.8 12 19.9 9 16.9z" fill="#f8fafc"/>
    </g>
  </svg>
`)}") 10 23, crosshair`;
const STICKER_ERASER_CURSOR = `url("data:image/svg+xml;utf8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <g transform="translate(4 4) rotate(45 12 12)">
      <path d="M7 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v9H7z" fill="#fb7185"/>
      <path d="M7 14h10v5a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="#f8fafc"/>
      <rect x="7" y="3" width="10" height="18" rx="2" fill="none" stroke="#111827" stroke-width="1.7" stroke-linejoin="round"/>
      <line x1="7" y1="14" x2="17" y2="14" stroke="#111827" stroke-width="1.7"/>
    </g>
  </svg>
`)}") 10 22, crosshair`;
const GIPHY_DEFAULTS = {
  apiKey: "GPqrvh93DjBr66igYYso3y1GrtZ9Zhed",
  rating: "pg",
  limit: 12,
};
const HERO_SLICE_COUNT = 5;
const HERO_FEATURES = [
  {
    id: "auth",
    eyebrow: "Feature 01",
    title: "Auth + profile",
    body: "Email sign up/sign in, Google sign in, editable profile fields, and photo upload.",
    detail: "Identity and account setup flow",
    accent: "Sign in fast",
    background: [
      "radial-gradient(circle at 16% 20%, rgba(255, 250, 242, 0.88), transparent 30%)",
      "linear-gradient(135deg, #0f6f6e 0%, #4cb6ad 36%, #f6c36d 100%)",
    ].join(", "),
  },
  {
    id: "rooms",
    eyebrow: "Feature 02",
    title: "Realtime chatrooms",
    body: "Full room history, DM creation, group invites, unread indicators, and search.",
    detail: "Live room switching and discovery",
    accent: "Stay synced",
    background: [
      "radial-gradient(circle at 82% 18%, rgba(255, 255, 255, 0.76), transparent 24%)",
      "linear-gradient(135deg, #133b6c 0%, #3478b8 42%, #d7eef9 100%)",
    ].join(", "),
  },
  {
    id: "messaging",
    eyebrow: "Feature 03",
    title: "Advanced messaging",
    body: "Edit, unsend, safe text rendering, replies, emoji reactions, image sending, and block logic.",
    detail: "Conversation controls with safer rendering",
    accent: "Message with control",
    background: [
      "radial-gradient(circle at 46% 14%, rgba(255, 248, 235, 0.82), transparent 28%)",
      "linear-gradient(135deg, #4a2f64 0%, #8e5bd0 38%, #f6a6a0 100%)",
    ].join(", "),
  },
  {
    id: "bonus",
    eyebrow: "Feature 04",
    title: "Bonus features",
    body: "Browser notifications and a sticker canvas with colors and brush sizes.",
    detail: "Unread alerts and playful drawing tools",
    accent: "Extra polish",
    background: [
      "radial-gradient(circle at 24% 74%, rgba(255, 255, 255, 0.78), transparent 24%)",
      "linear-gradient(135deg, #72431a 0%, #d17f32 40%, #f0e3b1 100%)",
    ].join(", "),
  },
];

const DEFAULT_AVATAR = `data:image/svg+xml;utf8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0b7a75"/>
        <stop offset="100%" stop-color="#d17f32"/>
      </linearGradient>
    </defs>
    <rect width="128" height="128" rx="28" fill="url(#g)"/>
    <circle cx="64" cy="48" r="24" fill="#fff" opacity="0.94"/>
    <path d="M24 110c8-22 27-34 40-34s32 12 40 34" fill="#fff" opacity="0.94"/>
  </svg>
`)}`;

function buildKeywords(...values) {
  const keywords = new Set();
  values
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .filter(Boolean)
    .forEach((part) => {
      for (let index = 1; index <= part.length; index += 1) {
        keywords.add(part.slice(0, index));
      }
    });
  return Array.from(keywords);
}

function sortUniqueIds(ids) {
  return Array.from(new Set(ids.filter(Boolean))).sort();
}

function buildDmKey(memberIds) {
  return sortUniqueIds(memberIds).join("__");
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatError(error) {
  if (!error) {
    return "Unknown error.";
  }

  const raw = error.code || error.message || String(error);
  return raw
    .replace("Firebase: ", "")
    .replaceAll("auth/", "")
    .replaceAll("storage/", "")
    .replaceAll("firestore/", "")
    .replace(/[()]/g, "")
    .replaceAll("-", " ");
}

function toDate(input) {
  if (!input) {
    return null;
  }

  if (typeof input.toDate === "function") {
    return input.toDate();
  }

  if (input instanceof Date) {
    return input;
  }

  return new Date(input);
}

function formatDateTime(input) {
  const date = toDate(input);
  if (!date || Number.isNaN(date.getTime())) {
    return "Pending sync";
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function initialsFor(name = "") {
  const trimmed = name.trim();
  if (!trimmed) {
    return "?";
  }
  return trimmed[0];
}

function profileDisplayName(profile, fallbackEmail = "") {
  return profile?.username?.trim() || fallbackEmail || "Unnamed member";
}

function messagePreview(message) {
  if (!message) {
    return "";
  }

  if (message.unsent) {
    return "Message unsent";
  }

  if (message.type === "image") {
    return message.text?.trim()
      ? `Image: ${message.text.trim()}`
      : "Sent an image";
  }

  if (message.type === "gif") {
    return message.gifTitle?.trim()
      ? `GIF: ${message.gifTitle.trim()}`
      : "Sent a GIF";
  }

  if (message.type === "sticker") {
    return "Sent a custom sticker";
  }

  if (message.type === "system") {
    return message.text || "System update";
  }

  return message.text || "";
}

function createEmptyStickerDraft() {
  return {
    active: false,
    width: 720,
    height: 280,
    color: STICKER_COLORS[0],
    size: BRUSH_SIZES[1],
    tool: STICKER_TOOLS[0].id,
    strokes: [],
    currentStroke: null,
    drawing: false,
  };
}

function safeProfile(profile) {
  return {
    uid: profile.uid,
    email: profile.email || "",
    username: profile.username || "",
    photoURL: profile.photoURL || "",
    phone: profile.phone || "",
    address: profile.address || "",
  };
}

function makeToast(message, tone = "info") {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    tone,
    message,
  };
}

function normalizeGiphyGif(gif) {
  const fallback = gif.images?.downsized?.url || gif.images?.original?.url || "";
  return {
    id: gif.id,
    title: gif.title || "GIPHY GIF",
    pageUrl: gif.url || "",
    previewUrl: gif.images?.fixed_height_small?.url || gif.images?.fixed_width_small?.url || fallback,
    imageUrl: gif.images?.downsized_medium?.url || gif.images?.fixed_height?.url || fallback,
    analytics: gif.analytics || {},
  };
}

const firebaseServices = FIREBASE_SDK_READY
  ? (() => {
    const app = initializeApp(firebaseConfig);
    return {
      app,
      auth: getAuth(app),
      db: getFirestore(app),
      storage: getStorage(app),
    };
  })()
  : null;

createApp({
  template: `
    <div class="app-shell">
      <div class="topbar">
        <div class="brand">
          <div class="brand-copy">
            <h1>Chatroom</h1>
          </div>
        </div>
        <div class="topbar-actions">
          <template v-if="user">
            <span class="topbar-user-email">{{ resolvedProfile.email }}</span>
            <button
              type="button"
              class="header-icon-btn"
              aria-label="Edit profile"
              title="Edit profile"
              @click="openProfileModal"
            >
              &#9998;
            </button>
            <button
              type="button"
              class="header-icon-btn"
              aria-label="Settings"
              title="Settings"
              @click="ui.showSettingsModal = true"
            >
              &#9881;
            </button>
            <button type="button" class="danger-btn" @click="handleSignOut">Sign out</button>
          </template>
          <button
            v-if="user"
            type="button"
            class="ghost-btn mobile-only"
            @click="ui.mobileSidebarOpen = !ui.mobileSidebarOpen"
          >
            {{ ui.mobileSidebarOpen ? 'Close menu' : 'Open menu' }}
          </button>
        </div>
      </div>

      <div class="toast-stack" v-if="toasts.length">
        <div v-for="toast in toasts" :key="toast.id" class="toast" :class="'callout ' + toast.tone">
          {{ toast.message }}
        </div>
      </div>

      <div v-if="!configReady" class="setup-banner stack" style="margin-bottom: 16px;">
        <div class="list-header">
          <strong>Firebase setup required</strong>
          <span class="room-badge">Edit <code>src/config.js</code></span>
        </div>
        <p class="muted">
          Replace the placeholder values in <code>src/config.js</code>, enable Email/Password and Google auth,
          deploy the included Firestore and Storage rules, then reload the page.
        </p>
      </div>

      <main v-if="!user" class="auth-layout">
        <section class="hero-card">
          <div class="stack">
            <div class="auth-copy">
              <h2>Spec coverage is built into the app surface</h2>
              <p>
                Auth, profile editing, private and group chatrooms, invites, images, replies, reactions, blocking,
                notifications, and custom sticker drawing are all discoverable in the UI.
              </p>
            </div>
            <div class="hero-slicebox">
              <button type="button" class="hero-slicebox-nav prev" aria-label="Previous feature" @click="previousHeroFeature">&lt;</button>
              <div class="hero-slicebox-stage">
                <div
                  v-for="slice in heroSlices"
                  :key="activeHeroFeature.id + '-' + heroAnimationTick + '-' + slice.index"
                  class="hero-slice"
                  :style="heroSliceStyle(slice)"
                >
                  <div class="hero-slice-face" :style="heroSliceFaceStyle(slice)"></div>
                </div>
                <div class="hero-slicebox-overlay">
                  <div class="hero-slicebox-copy">
                    <span class="hero-slicebox-eyebrow">{{ activeHeroFeature.eyebrow }}</span>
                    <h3>{{ activeHeroFeature.title }}</h3>
                    <p>{{ activeHeroFeature.body }}</p>
                  </div>
                  <div class="hero-slicebox-meta">
                    <span class="hero-slicebox-chip">{{ activeHeroFeature.accent }}</span>
                    <span class="hero-slicebox-detail">{{ activeHeroFeature.detail }}</span>
                  </div>
                </div>
              </div>
              <button type="button" class="hero-slicebox-nav next" aria-label="Next feature" @click="nextHeroFeature">&gt;</button>
              <div class="hero-slicebox-dots">
                <button
                  v-for="(feature, index) in heroFeatures"
                  :key="feature.id"
                  type="button"
                  class="hero-slicebox-dot"
                  :class="{ active: heroFeatureIndex === index }"
                  :aria-label="'Show ' + feature.title"
                  @click="setHeroFeature(index)"
                ></button>
              </div>
              <div class="hero-slicebox-labels">
                <button
                  v-for="(feature, index) in heroFeatures"
                  :key="feature.id + '-label'"
                  type="button"
                  class="hero-slicebox-label"
                  :class="{ active: heroFeatureIndex === index }"
                  @click="setHeroFeature(index)"
                >
                  {{ feature.title }}
                </button>
              </div>
            </div>
          </div>
          <div class="callout info">
            Tip: sign in, open the profile modal, then create a DM or group room from the member directory.
          </div>
        </section>

        <section class="auth-card stack">
          <div class="list-header">
            <div>
              <div class="panel-title">{{ authMode === 'signup' ? 'Create your account' : 'Sign in to continue' }}</div>
              <p class="panel-copy">This uses real Firebase Authentication when <code>src/config.js</code> is configured.</p>
            </div>
            <div class="tab-row">
              <button type="button" :class="{ active: authMode === 'signin' }" @click="authMode = 'signin'">Sign in</button>
              <button type="button" :class="{ active: authMode === 'signup' }" @click="authMode = 'signup'">Sign up</button>
            </div>
          </div>

          <div class="field" v-if="authMode === 'signup'">
            <label for="signup-username">Username</label>
            <input id="signup-username" v-model.trim="authForm.username" placeholder="How your name appears in chatrooms">
          </div>

          <div class="field">
            <label for="auth-email">Email</label>
            <input id="auth-email" v-model.trim="authForm.email" type="email" placeholder="name@example.com">
          </div>

          <div class="field">
            <label for="auth-password">Password</label>
            <input id="auth-password" v-model="authForm.password" type="password" placeholder="At least 6 characters">
          </div>

          <div v-if="authError" class="callout error">{{ authError }}</div>

          <div class="action-row">
            <button type="button" class="btn" :disabled="!configReady || ui.authBusy" @click="handleEmailAuth">
              {{ ui.authBusy ? 'Working...' : authMode === 'signup' ? 'Create account' : 'Sign in' }}
            </button>
            <button type="button" class="ghost-btn" :disabled="!configReady || ui.authBusy" @click="handleGoogleAuth">
              Continue with Google
            </button>
          </div>
        </section>
      </main>

      <main v-else class="workspace">
        <aside class="sidebar" :class="{ open: ui.mobileSidebarOpen }">
          <section class="sidebar-section stack sidebar-list-section">
            <div class="list-header">
              <div class="panel-title">Your chatrooms</div>
              <button type="button" class="header-icon-btn" title="New group" aria-label="New group" @click="openGroupModal">+</button>
            </div>
            <input
              v-model.trim="ui.globalSearchTerm"
              class="search-input"
              placeholder="Search all messages"
              @input="runGlobalSearch"
            >
            <div v-if="ui.globalSearchTerm.trim() && globalSearchResults.length" class="search-results sidebar-global-results">
              <button
                v-for="result in globalSearchResults"
                :key="result.id"
                type="button"
                class="result-row"
                @click="jumpToSearchResult(result)"
              >
                <div class="avatar">
                  <img v-if="result.senderPhotoURL" :src="result.senderPhotoURL" alt="">
                  <span v-else>{{ initialsFor(result.senderName || result.senderEmail) }}</span>
                </div>
                <div style="min-width: 0; text-align: left;">
                  <strong>{{ result.roomName }}</strong>
                  <p class="room-meta">{{ result.senderName }} - {{ formatDateTime(result.createdAt) }}</p>
                  <p class="tiny-copy">{{ result.preview }}</p>
                </div>
              </button>
            </div>
            <div v-else-if="ui.globalSearchTerm.trim() && !ui.globalSearchBusy" class="callout warning">
              No matching messages.
            </div>
            <div v-if="ui.globalSearchBusy" class="callout info">
              Searching messages...
            </div>
            <div class="sidebar-scroll">
              <button
                v-for="room in sortedRooms"
                :key="room.id"
                type="button"
                class="room-row room-row-compact"
                :class="{ active: activeRoomId === room.id }"
                @click="openRoom(room.id)"
              >
                <div class="avatar room-avatar">
                  <img v-if="roomAvatar(room)" :src="roomAvatar(room)" alt="">
                  <span v-else>{{ initialsFor(roomTitle(room)) }}</span>
                </div>
                <div class="room-row-content">
                  <strong class="room-row-title">{{ roomTitle(room) }}</strong>
                  <p
                    class="tiny-copy room-row-preview"
                  >
                    {{ room.lastMessage?.senderName ? room.lastMessage.senderName + ': ' : '' }}{{ room.lastMessage?.preview || 'No messages yet' }}
                  </p>
                </div>
                <span class="tiny-copy room-row-time">{{ formatTimeOnly(room.updatedAt || room.lastMessage?.createdAt) }}</span>
              </button>
              <div v-if="!sortedRooms.length" class="callout warning">
                No chatrooms yet. Start a DM from the member directory or create a group.
              </div>
            </div>
          </section>

          <section class="sidebar-section stack sidebar-list-section">
            <div class="list-header">
              <div>
                <div class="panel-title">Member directory</div>
              </div>
            </div>
            <input v-model.trim="ui.directorySearch" class="search-input" placeholder="Search members by username or email">
            <div class="sidebar-scroll">
              <div v-for="profile in filteredDirectoryProfiles" :key="profile.uid" class="user-row">
                <div class="avatar">
                  <img v-if="profile.photoURL" :src="profile.photoURL" alt="">
                  <span v-else>{{ initialsFor(profile.username || profile.email) }}</span>
                </div>
                <div style="min-width: 0;">
                  <strong>{{ profile.username || profile.email }}</strong>
                  <p class="room-meta">{{ profile.email }}</p>
                  <p class="tiny-copy">{{ blockRelationshipLabel(profile.uid) }}</p>
                </div>
                <div class="action-row">
                  <button type="button" class="soft-btn" @click="createDirectRoom(profile)">Open DM</button>
                  <button
                    type="button"
                    :class="isBlockedByMe(profile.uid) ? 'warning-btn' : 'danger-btn'"
                    @click="toggleBlock(profile.uid)"
                  >
                    {{ isBlockedByMe(profile.uid) ? 'Unblock' : 'Block' }}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </aside>

        <section class="chat-panel">
          <div v-if="!activeRoom" class="empty-state">
            <div class="stack" style="max-width: 520px;">
              <h2>Choose a chatroom</h2>
              <p class="muted">
                Use the member directory to open a direct message or create a group chat. The app loads full message
                history for the room you select.
              </p>
            </div>
          </div>

          <template v-else>
            <header class="chat-header">
              <div class="row">
                <div class="avatar">
                  <img v-if="roomAvatar(activeRoom)" :src="roomAvatar(activeRoom)" alt="">
                  <span v-else>{{ initialsFor(roomTitle(activeRoom)) }}</span>
                </div>
                <div>
                  <strong>{{ roomTitle(activeRoom) }}</strong>
                </div>
              </div>
              <div class="chat-tools header-actions">
                <button type="button" class="header-icon-btn" aria-label="Room information" title="Room information" @click="ui.showRoomInfoModal = true">i</button>
                <button
                  type="button"
                  class="header-icon-btn"
                  :class="{ active: ui.showRoomSearch }"
                  aria-label="Toggle room search"
                  title="Toggle room search"
                  @click="ui.showRoomSearch = !ui.showRoomSearch"
                >
                  &#128269;
                </button>
                <button v-if="activeRoom.type === 'group'" type="button" class="header-icon-btn" aria-label="Invite member" title="Invite member" @click="openInviteModal">+</button>
                <button
                  v-if="activePeer"
                  type="button"
                  :class="isBlockedByMe(activePeer.uid) ? 'warning-btn header-text-btn' : 'danger-btn header-text-btn'"
                  @click="toggleBlock(activePeer.uid)"
                >
                  {{ isBlockedByMe(activePeer.uid) ? 'Unblock member' : 'Block member' }}
                </button>
              </div>
            </header>
            <div v-if="ui.showRoomSearch" class="chat-search-row">
              <input v-model.trim="ui.roomSearchTerm" class="search-input" placeholder="Search messages in this room">
            </div>

            <div class="message-region">
              <div v-if="activeDmBlockState.blocked" class="warning-banner" style="margin: 14px 20px 0;">
                {{ activeDmBlockState.message }}
              </div>


              <div
                class="message-list"
                :class="{ 'sticker-drawing': stickerDraft.active }"
                ref="messageListEl"
                @pointerdown="handleStickerLongPressStart"
                @pointerup="handleStickerLongPressEnd"
                @pointermove="handleStickerLongPressMove"
                @pointercancel="handleStickerLongPressEnd"
                @pointerleave="handleStickerLongPressEnd"
                @click.capture="handleStickerLayerClickCapture"
              >
                <div class="message-scene" ref="messageSceneEl">
                  <div v-if="!visibleTimelineMessages.length && !visibleStickerMessages.length" class="empty-state" style="padding: 18px;">
                    <div class="stack">
                      <h2>No visible messages yet</h2>
                      <p class="muted">
                        Send the first message, or adjust block/search filters if you're expecting content here.
                      </p>
                    </div>
                  </div>

                  <div
                    v-for="message in visibleTimelineMessages"
                    :key="message.id"
                    class="message-row"
                    :class="{ own: message.senderId === user.uid }"
                  >
                    <div v-if="message.senderId !== user.uid" class="avatar">
                      <img v-if="message.senderPhotoURL" :src="message.senderPhotoURL" alt="">
                      <span v-else>{{ initialsFor(message.senderName || message.senderEmail) }}</span>
                    </div>

                    <div class="message-bubble-wrap">
                      <div v-if="message.senderId !== user.uid" class="message-author">
                        {{ message.senderName || message.senderEmail || 'Unknown member' }}
                      </div>

                      <div class="message-inline-layout">
                        <div
                          class="message-bubble"
                          :class="{ highlighted: ui.highlightMessageId === message.id, unsent: message.unsent }"
                          :ref="(element) => registerMessageElement(message.id, element)"
                        >
                          <div v-if="message.replyTo" class="reply-preview">
                            <button type="button" @click.stop="focusOriginalMessage(message.replyTo.id)">
                              <strong>{{ replySenderLabel(message.replyTo) }}</strong>
                              <div class="muted">{{ replyPreviewText(message.replyTo) }}</div>
                            </button>
                          </div>

                          <p v-if="message.unsent" class="message-text"><em>This message was unsent.</em></p>
                          <template v-else-if="message.type === 'image' || message.type === 'gif'">
                            <div class="message-media">
                              <img :src="message.imageUrl" :alt="message.fileName || message.gifTitle || 'Shared media'">
                            </div>
                            <p v-if="message.gifPageUrl" class="tiny-copy" style="margin-top: 10px;">
                              <a :href="message.gifPageUrl" target="_blank" rel="noreferrer noopener">Powered by GIPHY</a>
                            </p>
                            <p v-if="message.text" class="message-text" style="margin-top: 10px;">{{ message.text }}</p>
                          </template>
                          <template v-else>
                            <p class="message-text">{{ message.text }}</p>
                          </template>

                          <div class="message-meta">
                            <span>{{ formatDateTime(message.createdAt) }}</span>
                            <span v-if="message.editedAt && !message.unsent">Edited</span>
                            <span v-if="message.type === 'system'">System</span>
                          </div>
                        </div>

                        <div v-if="!message.unsent && message.type !== 'system'" class="message-side-actions">
                          <button type="button" class="message-icon-btn" title="Reply" aria-label="Reply" @click="startReply(message)">&#8617;</button>
                          <button
                            type="button"
                            class="message-icon-btn message-icon-btn-muted"
                            title="React"
                            aria-label="React"
                            @click="toggleReactionPicker(message)"
                          >
                            &#9786;
                          </button>
                          <button
                            v-if="message.senderId === user.uid && message.type === 'text'"
                            type="button"
                            class="message-icon-btn"
                            title="Edit"
                            aria-label="Edit"
                            @click="startEdit(message)"
                          >
                            &#9998;
                          </button>
                          <button
                            v-if="message.senderId === user.uid"
                            type="button"
                            class="message-icon-btn message-icon-btn-danger"
                            title="Unsend"
                            aria-label="Unsend"
                            @click="unsendMessage(message)"
                          >
                            &#128465;
                          </button>
                        </div>
                      </div>

                      <div class="reaction-row" v-if="reactionEntries(message).length">
                        <span
                          v-for="entry in reactionEntries(message)"
                          :key="entry.emoji"
                          class="emoji-chip"
                          :class="{ active: entry.active }"
                        >
                          {{ entry.emoji }} {{ entry.count }}
                        </span>
                      </div>

                      <div v-if="isReactionPickerOpen(message)" class="message-reaction-picker">
                        <button
                          v-for="emoji in REACTION_OPTIONS"
                          :key="emoji + '-' + message.id"
                          type="button"
                          class="mini-btn message-action-emoji"
                          :class="{ active: hasReacted(message, emoji) }"
                          @click="toggleReaction(message, emoji)"
                        >
                          {{ emoji }}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div class="sticker-layer">
                    <div
                      v-for="message in visibleStickerMessages"
                      :key="message.id"
                      class="room-sticker"
                      :class="{ selected: ui.selectedStickerId === message.id, own: message.senderId === user.uid }"
                      :style="roomStickerStyle(message)"
                    >
                      <img :src="message.imageUrl" alt="">
                      <div v-if="ui.selectedStickerId === message.id" class="room-sticker-actions">
                        <button
                          type="button"
                          class="room-sticker-action-btn"
                          @click.stop="downloadMedia(message)"
                        >
                          Save
                        </button>
                        <button
                          v-if="message.senderId === user.uid"
                          type="button"
                          class="room-sticker-action-btn danger"
                          @click.stop="unsendMessage(message)"
                        >
                          Unsend
                        </button>
                      </div>
                    </div>
                  </div>

                  <canvas
                    v-if="stickerDraft.active"
                    ref="stickerCanvasEl"
                    class="sticker-canvas sticker-overlay-canvas"
                    :style="{ width: stickerDraft.width + 'px', height: stickerDraft.height + 'px', cursor: stickerCanvasCursor }"
                    @pointerdown="startStroke"
                    @pointermove="extendStroke"
                    @pointerup="endStroke"
                    @pointerleave="endStroke"
                    @pointercancel="endStroke"
                    @mousedown="startStroke"
                    @mousemove="extendStroke"
                    @mouseup="endStroke"
                  ></canvas>
                </div>
              </div>

              <div class="composer-shell">
                <div v-if="replyingTo" class="reply-draft" style="margin-bottom: 12px;">
                  <div class="modal-header">
                    <div>
                      <strong>Replying to {{ replySenderLabel(replyingTo) }}</strong>
                      <p class="muted">{{ replyPreviewText(replyingTo) }}</p>
                    </div>
                    <button type="button" class="ghost-btn" @click="clearReply">Cancel reply</button>
                  </div>
                </div>

                <div v-if="ui.editingMessageId" class="reply-draft" style="margin-bottom: 12px;">
                  <div class="modal-header">
                    <div>
                      <strong>Editing your message</strong>
                      <p class="muted">Save to update the original message in place.</p>
                    </div>
                    <button type="button" class="ghost-btn" @click="cancelEdit">Cancel edit</button>
                  </div>
                </div>

                <div class="composer-card sticker-controls" v-if="stickerDraft.active">
                  <div class="action-row sticker-toolbar-row">
                    <div class="sticker-toolbar-group">
                      <button type="button" class="ghost-btn" @click="clearSticker">Clear</button>
                      <button type="button" class="ghost-btn" @click="closeStickerMode">Cancel</button>
                      <button
                        v-for="tool in STICKER_TOOLS"
                        :key="tool.id"
                        type="button"
                        class="brush-dot tool-chip"
                        :class="{ active: stickerDraft.tool === tool.id }"
                        @pointerdown.stop.prevent="setStickerTool(tool.id)"
                        @click.stop.prevent="setStickerTool(tool.id)"
                        :title="tool.label"
                        :aria-label="tool.label"
                      >
                        <svg
                          v-if="tool.id === 'brush'"
                          aria-hidden="true"
                          class="tool-chip-svg"
                          viewBox="0 0 24 24"
                        >
                          <path
                            d="M15.2 3.2 20.8 8.8 10.4 19.2 6 20l.8-4.4L15.2 3.2z"
                            fill="#111827"
                          />
                          <path
                            d="M14 4.6 19.4 10"
                            fill="none"
                            stroke="#fde68a"
                            stroke-linecap="round"
                            stroke-width="1.6"
                          />
                          <path
                            d="M6.8 19.2 10.9 18.4 7.6 15.1z"
                            fill="#f8fafc"
                          />
                        </svg>
                        <svg
                          v-else
                          aria-hidden="true"
                          class="tool-chip-svg"
                          viewBox="0 0 24 24"
                        >
                          <g transform="rotate(45 12 12)">
                            <path d="M7 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v9H7z" fill="#fb7185"/>
                            <path d="M7 14h10v5a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="#f8fafc"/>
                            <rect x="7" y="3" width="10" height="18" rx="2" fill="none" stroke="#111827" stroke-width="1.6" stroke-linejoin="round"/>
                            <line x1="7" y1="14" x2="17" y2="14" stroke="#111827" stroke-width="1.6"/>
                          </g>
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div class="action-row sticker-controls-row sticker-options-row">
                    <div class="sticker-toolbar-group">
                      <button
                        v-for="size in BRUSH_SIZES"
                        :key="size"
                        type="button"
                        class="brush-dot"
                        :class="{ active: stickerDraft.size === size }"
                        @click="stickerDraft.size = size"
                      >
                        {{ size }}px
                      </button>
                    </div>
                    <div class="sticker-toolbar-group sticker-toolbar-group-end">
                      <div v-if="stickerDraft.tool !== 'eraser'" class="pill-select sticker-color-row">
                        <button
                          v-for="color in STICKER_COLORS"
                          :key="color"
                          type="button"
                          class="color-dot"
                          :class="{ active: stickerDraft.color === color }"
                          :style="{ backgroundColor: color }"
                          @click="stickerDraft.color = color"
                        ></button>
                      </div>
                      <button type="button" class="btn" :disabled="ui.stickerBusy || !stickerDraft.strokes.length" @click="sendSticker">
                        {{ ui.stickerBusy ? 'Sending...' : 'Send' }}
                      </button>
                    </div>
                  </div>
                </div>

                <div v-else class="composer-card composer-inline">
                  <div class="composer-tools">
                    <button
                      type="button"
                      class="composer-icon-btn"
                      title="Send image"
                      aria-label="Send image"
                      @click="triggerImageUpload"
                      :disabled="ui.uploadingImage || !canSendActiveRoom"
                    >
                      &#128444;
                    </button>
                    <button
                      type="button"
                      class="composer-icon-btn composer-gif-btn"
                      title="Send GIF"
                      aria-label="Send GIF"
                      @click="openGifModal"
                      :disabled="!canSendActiveRoom"
                    >
                      GIF
                    </button>
                    <button
                      type="button"
                      class="composer-icon-btn"
                      title="Draw sticker"
                      aria-label="Draw sticker"
                      @click="openStickerMode"
                      :disabled="!canSendActiveRoom"
                    >
                      &#127912;
                    </button>
                  </div>
                  <textarea
                    ref="composerInputEl"
                    v-model="ui.composerText"
                    class="message-input composer-inline-input"
                    rows="1"
                    :disabled="!canSendActiveRoom"
                    :placeholder="canSendActiveRoom ? 'Write a message' : activeDmBlockState.message"
                    @input="resizeComposerInput"
                    @keydown.enter.exact.prevent="submitComposer"
                  ></textarea>
                  <button
                    type="button"
                    class="composer-send-btn"
                    :disabled="!canSubmitTextMessage"
                    :title="ui.editingMessageId ? 'Save edit' : 'Send message'"
                    :aria-label="ui.editingMessageId ? 'Save edit' : 'Send message'"
                    @click="submitComposer"
                  >
                    &#10148;
                  </button>
                </div>
              </div>
            </div>
          </template>
        </section>
      </main>

      <input ref="imageInputEl" class="sr-only" type="file" accept="image/*" @change="handleImageSelected">
      <input ref="profileImageInputEl" class="sr-only" type="file" accept="image/*" @change="handleProfileImageSelected">

      <div v-if="ui.showProfileModal" class="modal-backdrop" @click.self="ui.showProfileModal = false">
        <div class="modal-card stack">
          <div class="modal-header">
            <div>
              <h3>Edit profile</h3>
              <p class="panel-copy">All required profile fields are editable and saved in Firestore. The picture is stored in Firebase Storage.</p>
            </div>
            <button type="button" class="modal-close-btn" aria-label="Close profile dialog" @click="ui.showProfileModal = false">X</button>
          </div>
          <div class="row">
            <div class="avatar-lg">
              <img v-if="profileDraft.photoURL" :src="profileDraft.photoURL" alt="">
              <span v-else>{{ initialsFor(profileDraft.username || profileDraft.email) }}</span>
            </div>
            <button type="button" class="ghost-btn" @click="triggerProfileImageUpload">Upload profile picture</button>
          </div>
          <div class="field">
            <label>Username</label>
            <input v-model.trim="profileDraft.username">
          </div>
          <div class="field">
            <label>Email</label>
            <input v-model.trim="profileDraft.email" type="email">
          </div>
          <div class="field">
            <label>Phone number</label>
            <input v-model.trim="profileDraft.phone" placeholder="+886 ...">
          </div>
          <div class="field">
            <label>Address</label>
            <textarea v-model.trim="profileDraft.address"></textarea>
          </div>
          <div class="action-row">
            <button type="button" class="btn" :disabled="ui.savingProfile" @click="saveProfile">
              {{ ui.savingProfile ? 'Saving...' : 'Save profile' }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="ui.showGroupModal" class="modal-backdrop" @click.self="ui.showGroupModal = false">
        <div class="modal-card stack">
          <div class="modal-header">
            <div>
              <h3>Create a group chat</h3>
              <p class="panel-copy">Group rooms support full history, real-time updates, invites, reactions, replies, and block-aware rendering.</p>
            </div>
            <button type="button" class="modal-close-btn" aria-label="Close group dialog" @click="ui.showGroupModal = false">X</button>
          </div>
          <div class="field">
            <label>Group name</label>
            <input v-model.trim="ui.groupName" placeholder="Project squad">
          </div>
          <div class="field">
            <label>Find members</label>
            <input v-model.trim="ui.groupSearch" placeholder="Search members">
          </div>
          <div class="pill-row" v-if="selectedGroupProfiles.length">
            <span class="canvas-chip">Selected members</span>
            <span v-for="profile in selectedGroupProfiles" :key="profile.uid" class="member-chip">
              {{ profile.username || profile.email }}
            </span>
          </div>
          <div class="search-results">
            <div v-for="profile in groupCandidates" :key="profile.uid" class="member-row">
              <div class="avatar">
                <img v-if="profile.photoURL" :src="profile.photoURL" alt="">
                <span v-else>{{ initialsFor(profile.username || profile.email) }}</span>
              </div>
              <div>
                <strong>{{ profile.username || profile.email }}</strong>
                <p class="room-meta">{{ profile.email }}</p>
              </div>
              <button type="button" class="soft-btn" @click="toggleGroupMember(profile.uid)">
                {{ selectedGroupMemberIds.includes(profile.uid) ? 'Remove' : 'Add' }}
              </button>
            </div>
          </div>
          <div class="action-row">
            <button type="button" class="btn" @click="createGroupRoom">Create group</button>
          </div>
        </div>
      </div>

      <div v-if="ui.showInviteModal && activeRoom" class="modal-backdrop" @click.self="ui.showInviteModal = false">
        <div class="modal-card stack">
          <div class="modal-header">
            <div>
              <h3>Invite members to {{ roomTitle(activeRoom) }}</h3>
              <p class="panel-copy">Invited members are appended to the room membership list and can immediately load the full room history.</p>
            </div>
            <button type="button" class="modal-close-btn" aria-label="Close invite dialog" @click="ui.showInviteModal = false">X</button>
          </div>
          <div class="field">
            <label>Search members</label>
            <input v-model.trim="ui.inviteSearch" placeholder="Search members to invite">
          </div>
          <div class="search-results">
            <div v-for="profile in inviteCandidates" :key="profile.uid" class="member-row">
              <div class="avatar">
                <img v-if="profile.photoURL" :src="profile.photoURL" alt="">
                <span v-else>{{ initialsFor(profile.username || profile.email) }}</span>
              </div>
              <div>
                <strong>{{ profile.username || profile.email }}</strong>
                <p class="room-meta">{{ profile.email }}</p>
              </div>
              <button type="button" class="btn" @click="inviteMember(profile)">Invite</button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="ui.showSearchModal" class="modal-backdrop" @click.self="ui.showSearchModal = false">
        <div class="modal-card stack">
          <div class="modal-header">
            <div>
              <h3>Search all accessible messages</h3>
              <p class="panel-copy">This scans every room the signed-in member belongs to and lets you jump to the matching message.</p>
            </div>
            <button type="button" class="modal-close-btn" aria-label="Close search dialog" @click="ui.showSearchModal = false">X</button>
          </div>
          <div class="row">
            <input v-model.trim="ui.globalSearchTerm" class="search-input" placeholder="Search all messages">
            <button type="button" class="btn" :disabled="ui.globalSearchBusy || !ui.globalSearchTerm.trim()" @click="runGlobalSearch">
              {{ ui.globalSearchBusy ? 'Searching...' : 'Search' }}
            </button>
          </div>
          <div class="search-results">
            <button
              v-for="result in globalSearchResults"
              :key="result.roomId + '-' + result.messageId"
              type="button"
              class="result-row"
              @click="jumpToSearchResult(result)"
            >
              <div class="avatar">
                <span>{{ initialsFor(result.roomTitle) }}</span>
              </div>
              <div style="text-align: left;">
                <strong>{{ result.roomTitle }}</strong>
                <p class="room-meta">{{ result.senderName }} - {{ formatDateTime(result.createdAt) }}</p>
                <p class="tiny-copy">{{ result.preview }}</p>
              </div>
              <span class="room-badge">Open</span>
            </button>
            <div v-if="!globalSearchResults.length && !ui.globalSearchBusy" class="callout warning">
              No matching messages yet.
            </div>
          </div>
        </div>
      </div>

      <div v-if="ui.showGifModal" class="modal-backdrop" @click.self="ui.showGifModal = false">
        <div class="modal-card stack">
          <div class="modal-header">
            <div>
              <h3>Search and send GIFs</h3>
              <p class="panel-copy">Search for a GIF or leave the search blank to load trending results.</p>
            </div>
            <button type="button" class="modal-close-btn" aria-label="Close GIF dialog" @click="ui.showGifModal = false">X</button>
          </div>
          <div class="row">
            <input v-model.trim="ui.gifQuery" class="search-input" placeholder="Search GIFs or leave blank for trending">
            <button type="button" class="btn" :disabled="ui.gifBusy" @click="loadGifs">
              {{ ui.gifBusy ? 'Loading...' : 'Load GIFs' }}
            </button>
          </div>
          <a class="tiny-copy" href="https://giphy.com/" target="_blank" rel="noreferrer noopener">Powered by GIPHY</a>
          <div v-if="ui.gifError" class="callout error">{{ ui.gifError }}</div>
          <div class="gif-grid">
            <button
              v-for="gif in gifResults"
              :key="gif.id"
              type="button"
              class="gif-card"
              @click="sendGif(gif)"
            >
              <img :src="gif.previewUrl" :alt="gif.title">
              <div class="gif-card-copy">
                <strong>{{ gif.title || 'GIF' }}</strong>
                <span class="tiny-copy">Send to room</span>
              </div>
            </button>
          </div>
          <div v-if="!gifResults.length && !ui.gifBusy" class="callout warning">
            No GIF results loaded yet.
          </div>
        </div>
      </div>

      <div v-if="ui.showSettingsModal" class="modal-backdrop" @click.self="ui.showSettingsModal = false">
        <div class="modal-card stack">
          <div class="modal-header">
            <div>
              <h3>Settings</h3>
            </div>
            <button type="button" class="modal-close-btn" aria-label="Close settings dialog" @click="ui.showSettingsModal = false">X</button>
          </div>
          <div class="action-row">
            <button type="button" class="ghost-btn" @click="requestNotifications">
              {{ notificationStatusLabel }}
            </button>
            <button type="button" class="ghost-btn" @click="testNotification" v-if="notificationPermission === 'granted'">
              Test Notification (3s delay)
            </button>
          </div>
        </div>
      </div>

      <div v-if="ui.showRoomInfoModal && activeRoom" class="modal-backdrop" @click.self="ui.showRoomInfoModal = false">
        <div class="modal-card stack">
          <div class="modal-header">
            <div>
              <h3>Room information</h3>
              <p class="panel-copy">Members, creator, and creation time for the current room.</p>
            </div>
            <button type="button" class="modal-close-btn" aria-label="Close room information dialog" @click="ui.showRoomInfoModal = false">X</button>
          </div>
          <div class="field">
            <label>Created by</label>
            <div class="callout info">{{ roomCreatorLabel(activeRoom) }}</div>
          </div>
          <div class="field">
            <label>Created at</label>
            <div class="callout info">{{ formatDateTime(activeRoom.createdAt) }}</div>
          </div>
          <div class="field">
            <label>Members</label>
            <div class="search-results">
              <div v-for="member in roomMemberProfiles(activeRoom)" :key="member.uid" class="member-row">
                <div class="avatar">
                  <img v-if="member.photoURL" :src="member.photoURL" alt="">
                  <span v-else>{{ initialsFor(member.username || member.email) }}</span>
                </div>
                <div>
                  <strong>{{ member.username || member.email }}</strong>
                  <p class="room-meta">{{ member.email }}</p>
                </div>
              </div>
            </div>
          </div>
          <div class="action-row">
            <button
              v-if="canDeleteRoom(activeRoom)"
              type="button"
              class="danger-btn"
              @click="deleteCurrentRoom"
            >
              Delete chatroom
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  setup() {
    const configReady = ref(FIREBASE_SDK_READY);
    const authMode = ref("signin");
    const authForm = reactive({
      username: "",
      email: "",
      password: "",
    });
    const authError = ref("");
    const user = ref(null);
    const resolvedProfile = reactive({
      uid: "",
      email: "",
      username: "",
      phone: "",
      address: "",
      photoURL: "",
    });
    const profileDraft = reactive({
      email: "",
      username: "",
      phone: "",
      address: "",
      photoURL: "",
    });
    const giphySettings = reactive({
      ...GIPHY_DEFAULTS,
    });
    const selectedGroupMemberIds = ref([]);
    const globalSearchResults = ref([]);
    const gifResults = ref([]);
    const messages = ref([]);
    const rooms = ref([]);
    const profiles = ref([]);
    const blocksByMe = ref([]);
    const blocksAgainstMe = ref([]);
    const activeRoomId = ref("");
    const replyingTo = ref(null);
    const toasts = ref([]);
    const stickerDraft = reactive(createEmptyStickerDraft());
    const ui = reactive({
      authBusy: false,
      savingProfile: false,
      showProfileModal: false,
      showGroupModal: false,
      showInviteModal: false,
      showSearchModal: false,
      showSettingsModal: false,
      showRoomInfoModal: false,
      showGifModal: false,
      mobileSidebarOpen: false,
      composerText: "",
      roomSearchTerm: "",
      showRoomSearch: false,
      directorySearch: "",
      groupName: "",
      groupSearch: "",
      inviteSearch: "",
      globalSearchTerm: "",
      editingMessageId: "",
      globalSearchBusy: false,
      stickerBusy: false,
      gifBusy: false,
      gifError: "",
      gifQuery: "",
      uploadingImage: false,
      highlightMessageId: "",
      pendingFocusMessageId: "",
      selectedStickerId: "",
      reactionPickerMessageId: "",
    });
    const imageInputEl = ref(null);
    const profileImageInputEl = ref(null);
    const composerInputEl = ref(null);
    const stickerCanvasEl = ref(null);
    const messageSceneEl = ref(null);
    const messageListEl = ref(null);
    const profileImageFile = ref(null);
    const seenMessageIds = ref({});
    const previousRoomLastMessageIds = ref({});
    const notificationPermission = ref(window.Notification ? Notification.permission : "default");
    const heroFeatureIndex = ref(0);
    const heroAnimationTick = ref(0);
    const messageElementMap = new Map();

    let stopAuth = null;
    let stopProfile = null;
    let stopRooms = null;
    let stopProfiles = null;
    let stopMessages = null;
    let stopOutgoingBlocks = null;
    let stopIncomingBlocks = null;
    let subscribedRoomId = "";
    let stickerHoldTimer = 0;
    let stickerHoldTargetId = "";
    let stickerHoldStartPoint = null;
    let stickerLongPressConsumed = false;
    let heroAutoplayTimer = 0;
    const profileMap = computed(() => {
      const mapped = new Map();
      profiles.value.forEach((profile) => {
        mapped.set(profile.uid, profile);
      });
      return mapped;
    });

    const activeRoom = computed(() => rooms.value.find((room) => room.id === activeRoomId.value) || null);

    const activePeer = computed(() => {
      if (!activeRoom.value || activeRoom.value.type !== "dm" || !user.value) {
        return null;
      }
      const peerId = activeRoom.value.memberIds.find((id) => id !== user.value.uid);
      return profileMap.value.get(peerId) || null;
    });

    const stickerCanvasCursor = computed(() => (
      stickerDraft.tool === "eraser" ? STICKER_ERASER_CURSOR : STICKER_BRUSH_CURSOR
    ));

    const notificationStatusLabel = computed(() => {
      if (!("Notification" in window)) {
        return "Notifications unsupported";
      }
      if (notificationPermission.value === "granted") {
        return "Notifications enabled";
      }
      if (notificationPermission.value === "denied") {
        return "Notifications blocked";
      }
      return "Enable notifications";
    });
    const heroFeatures = HERO_FEATURES;
    const activeHeroFeature = computed(() => heroFeatures[heroFeatureIndex.value] || heroFeatures[0]);
    const heroSlices = computed(() => Array.from({ length: HERO_SLICE_COUNT }, (_, index) => ({
      index,
      offset: (100 / HERO_SLICE_COUNT) * index,
      width: 100 / HERO_SLICE_COUNT,
      tilt: index % 2 === 0 ? -9 : 11,
      delay: index * 85,
    })));

    const blockedByMeIds = computed(() => new Set(blocksByMe.value.map((entry) => entry.blockedId)));
    const blockedMeIds = computed(() => new Set(blocksAgainstMe.value.map((entry) => entry.blockerId)));

    const activeDmBlockState = computed(() => {
      if (!activeRoom.value || activeRoom.value.type !== "dm" || !activePeer.value) {
        return { blocked: false, message: "" };
      }

      if (blockedByMeIds.value.has(activePeer.value.uid)) {
        return {
          blocked: true,
          message: `You blocked ${profileDisplayName(activePeer.value, activePeer.value.email)}. Direct messages are disabled until you unblock them.`,
        };
      }

      if (blockedMeIds.value.has(activePeer.value.uid)) {
        return {
          blocked: true,
          message: `${profileDisplayName(activePeer.value, activePeer.value.email)} blocked you. The direct message remains readable, but new messages cannot be sent.`,
        };
      }

      return { blocked: false, message: "" };
    });

    const canSendActiveRoom = computed(() => !!activeRoom.value && !activeDmBlockState.value.blocked);

    const canSubmitTextMessage = computed(() => {
      return !!activeRoom.value && !!ui.composerText.trim() && (!activeDmBlockState.value.blocked || !!ui.editingMessageId);
    });

    const sortedRooms = computed(() =>
      [...rooms.value].sort((left, right) => (toDate(right.updatedAt)?.getTime() || 0) - (toDate(left.updatedAt)?.getTime() || 0)),
    );

    const filteredDirectoryProfiles = computed(() => {
      const search = ui.directorySearch.trim().toLowerCase();
      return profiles.value
        .filter((profile) => profile.uid !== user.value?.uid)
        .filter((profile) => {
          if (!search) {
            return true;
          }
          return [profile.username, profile.email].some((value) => value?.toLowerCase().includes(search));
        });
    });

    const selectedGroupProfiles = computed(() =>
      selectedGroupMemberIds.value
        .map((uid) => profileMap.value.get(uid))
        .filter(Boolean),
    );

    const groupCandidates = computed(() => {
      const search = ui.groupSearch.trim().toLowerCase();
      return profiles.value
        .filter((profile) => profile.uid !== user.value?.uid)
        .filter((profile) => {
          if (!search) {
            return true;
          }
          return [profile.username, profile.email].some((value) => value?.toLowerCase().includes(search));
        });
    });

    const inviteCandidates = computed(() => {
      const room = activeRoom.value;
      if (!room) {
        return [];
      }

      const search = ui.inviteSearch.trim().toLowerCase();
      return profiles.value
        .filter((profile) => !room.memberIds.includes(profile.uid))
        .filter((profile) => profile.uid !== user.value?.uid)
        .filter((profile) => {
          if (!search) {
            return true;
          }
          return [profile.username, profile.email].some((value) => value?.toLowerCase().includes(search));
        });
    });

    const visibleMessages = computed(() => {
      const search = ui.roomSearchTerm.trim().toLowerCase();
      return messages.value
        .filter((message) => !isMessageHiddenForCurrentUser(message))
        .filter((message) => {
          if (!search) {
            return true;
          }
          return [
            message.text,
            message.senderName,
            message.senderEmail,
            message.replyTo?.text,
            message.gifTitle,
            message.fileName,
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(search));
        });
    });

    const visibleTimelineMessages = computed(() => visibleMessages.value.filter((message) => message.type !== "sticker"));
    const visibleStickerMessages = computed(() => visibleMessages.value.filter((message) => message.type === "sticker" && !message.unsent));

    function pushToast(message, tone = "info") {
      const toast = makeToast(message, tone);
      toasts.value = [...toasts.value, toast];
      window.setTimeout(() => {
        toasts.value = toasts.value.filter((item) => item.id !== toast.id);
      }, 3200);
    }

    function roomTitle(room) {
      if (!room) {
        return "";
      }

      if (room.type === "group") {
        return room.name || "Untitled group";
      }

      const peerId = room.memberIds.find((id) => id !== user.value?.uid);
      const peerProfile = profileMap.value.get(peerId);
      return profileDisplayName(peerProfile, peerProfile?.email || "Direct message");
    }

    function roomSubtitle(room) {
      if (!room) {
        return "";
      }

      if (room.type === "group") {
        return room.memberIds
          .map((uid) => profileDisplayName(profileMap.value.get(uid), profileMap.value.get(uid)?.email))
          .join(", ");
      }

      const peer = activePeer.value && activeRoom.value?.id === room.id
        ? activePeer.value
        : profileMap.value.get(room.memberIds.find((id) => id !== user.value?.uid));
      return peer?.email || "Direct message";
    }

    function roomAvatar(room) {
      if (!room) {
        return "";
      }

      if (room.type === "group") {
        return "";
      }

      const peerId = room.memberIds.find((id) => id !== user.value?.uid);
      return profileMap.value.get(peerId)?.photoURL || "";
    }

    function formatTimeOnly(input) {
      const date = toDate(input);
      if (!date) {
        return "";
      }
      return date.toLocaleTimeString("zh-TW", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
    }

    function roomCreatorLabel(room) {
      if (!room) {
        return "";
      }
      const creator = profileMap.value.get(room.createdBy);
      return profileDisplayName(creator, creator?.email || room.createdBy || "Unknown member");
    }

    function roomMemberProfiles(room) {
      if (!room) {
        return [];
      }
      return room.memberIds.map((uid) => profileMap.value.get(uid) || {
        uid,
        username: "",
        email: uid,
        photoURL: "",
      });
    }

    function unreadForRoom(room) {
      const lastSeenId = seenMessageIds.value[room.id];
      if (!room.lastMessage?.id || !user.value) {
        return 0;
      }
      if (room.lastMessage.senderId === user.value.uid) {
        return 0;
      }
      return room.lastMessage.id === lastSeenId ? 0 : 1;
    }

    function replyPreviewText(replyTo) {
      if (!replyTo) {
        return "";
      }
      if (replyTo.senderId && isMessageHiddenForCurrentUser({ senderId: replyTo.senderId, type: replyTo.type || "text" })) {
        return "Blocked message";
      }
      if (replyTo.unsent) {
        return "Original message was unsent.";
      }
      if (replyTo.type === "image") {
        return replyTo.text?.trim() ? `Image: ${replyTo.text.trim()}` : "Image message";
      }
      if (replyTo.type === "gif") {
        return replyTo.gifTitle?.trim() || "GIF message";
      }
      if (replyTo.type === "sticker") {
        return "Custom sticker";
      }
      return replyTo.text || "Message";
    }

    function replySenderLabel(replyTo) {
      if (!replyTo) {
        return "Original message";
      }
      if (replyTo.senderId && isMessageHiddenForCurrentUser({ senderId: replyTo.senderId, type: replyTo.type || "text" })) {
        return "Blocked member";
      }
      return replyTo.senderName || "Original message";
    }

    function roomStickerStyle(message) {
      return {
        left: `${message.stickerLeft || 0}px`,
        top: `${message.stickerTop || 0}px`,
        width: `${message.stickerWidth || 1}px`,
        height: `${message.stickerHeight || 1}px`,
      };
    }

    function stickerScenePoint(event) {
      const scene = messageSceneEl.value;
      if (!scene) {
        return null;
      }
      const rect = scene.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    }

    function stickerAtPoint(event) {
      if (stickerDraft.active) {
        return null;
      }
      const point = stickerScenePoint(event);
      if (!point) {
        return null;
      }
      for (let index = visibleStickerMessages.value.length - 1; index >= 0; index -= 1) {
        const sticker = visibleStickerMessages.value[index];
        const left = Number(sticker.stickerLeft || 0);
        const top = Number(sticker.stickerTop || 0);
        const width = Number(sticker.stickerWidth || 0);
        const height = Number(sticker.stickerHeight || 0);
        if (
          point.x >= left
          && point.x <= left + width
          && point.y >= top
          && point.y <= top + height
        ) {
          return sticker;
        }
      }
      return null;
    }

    function clearStickerLongPressState() {
      if (stickerHoldTimer) {
        window.clearTimeout(stickerHoldTimer);
        stickerHoldTimer = 0;
      }
      stickerHoldTargetId = "";
      stickerHoldStartPoint = null;
    }

    function handleStickerLongPressStart(event) {
      if (stickerDraft.active) {
        return;
      }
      const sticker = stickerAtPoint(event);
      if (!sticker) {
        stickerLongPressConsumed = false;
        return;
      }
      clearStickerLongPressState();
      stickerLongPressConsumed = false;
      stickerHoldTargetId = sticker.id;
      stickerHoldStartPoint = stickerScenePoint(event);
      stickerHoldTimer = window.setTimeout(() => {
        ui.reactionPickerMessageId = "";
        ui.selectedStickerId = sticker.id;
        stickerLongPressConsumed = true;
        clearStickerLongPressState();
      }, 420);
    }

    function handleStickerLongPressMove(event) {
      if (!stickerHoldTimer || !stickerHoldStartPoint) {
        return;
      }
      const point = stickerScenePoint(event);
      if (!point) {
        clearStickerLongPressState();
        return;
      }
      const moved = Math.hypot(point.x - stickerHoldStartPoint.x, point.y - stickerHoldStartPoint.y);
      if (moved > 10) {
        clearStickerLongPressState();
      }
    }

    function handleStickerLongPressEnd() {
      clearStickerLongPressState();
    }

    function handleStickerLayerClickCapture(event) {
      if (stickerLongPressConsumed) {
        event.preventDefault();
        event.stopPropagation();
        stickerLongPressConsumed = false;
        return;
      }
      if (!event.target.closest(".room-sticker-actions")) {
        ui.selectedStickerId = "";
      }
    }

    function reactionEntries(message) {
      const reactions = message.reactions || {};
      return Object.entries(reactions)
        .filter(([, members]) => Array.isArray(members) && members.length)
        .map(([emoji, members]) => ({
          emoji,
          count: members.length,
          active: members.includes(user.value?.uid),
        }));
    }

    function hasReacted(message, emoji) {
      return Array.isArray(message.reactions?.[emoji]) && message.reactions[emoji].includes(user.value?.uid);
    }

    function isReactionPickerOpen(message) {
      return ui.reactionPickerMessageId === message.id;
    }

    function toggleReactionPicker(message) {
      if (!message || message.unsent || message.type === "system") {
        return;
      }
      ui.selectedStickerId = "";
      ui.reactionPickerMessageId = ui.reactionPickerMessageId === message.id ? "" : message.id;
    }

    function stopHeroAutoplay() {
      if (heroAutoplayTimer) {
        window.clearInterval(heroAutoplayTimer);
        heroAutoplayTimer = 0;
      }
    }

    function startHeroAutoplay() {
      stopHeroAutoplay();
      heroAutoplayTimer = window.setInterval(() => {
        heroFeatureIndex.value = (heroFeatureIndex.value + 1) % heroFeatures.length;
        heroAnimationTick.value += 1;
      }, 4600);
    }

    function setHeroFeature(index) {
      const nextIndex = ((index % heroFeatures.length) + heroFeatures.length) % heroFeatures.length;
      if (nextIndex === heroFeatureIndex.value) {
        startHeroAutoplay();
        return;
      }
      heroFeatureIndex.value = nextIndex;
      heroAnimationTick.value += 1;
      startHeroAutoplay();
    }

    function previousHeroFeature() {
      setHeroFeature(heroFeatureIndex.value - 1);
    }

    function nextHeroFeature() {
      setHeroFeature(heroFeatureIndex.value + 1);
    }

    function heroSliceStyle(slice) {
      return {
        left: `${slice.offset}%`,
        width: `${slice.width}%`,
        animationDelay: `${slice.delay}ms`,
        "--slice-tilt": `${slice.tilt}deg`,
      };
    }

    function heroSliceFaceStyle(slice) {
      return {
        background: activeHeroFeature.value.background,
        backgroundSize: `${HERO_SLICE_COUNT * 100}% 100%`,
        backgroundPosition: `${(slice.index / Math.max(HERO_SLICE_COUNT - 1, 1)) * 100}% 50%`,
      };
    }

    function setStickerTool(toolId) {
      if (!toolId) {
        return;
      }
      stickerDraft.tool = toolId;
    }

    function isMessageHiddenForCurrentUser(message, room = activeRoom.value) {
      if (!room || room.type !== "group" || message.type === "system") {
        return false;
      }
      return blockedByMeIds.value.has(message.senderId) || blockedMeIds.value.has(message.senderId);
    }

    function registerMessageElement(id, element) {
      if (element) {
        messageElementMap.set(id, element);
      } else {
        messageElementMap.delete(id);
      }
    }

    function resetProfileDraft() {
      profileDraft.email = resolvedProfile.email || "";
      profileDraft.username = resolvedProfile.username || "";
      profileDraft.phone = resolvedProfile.phone || "";
      profileDraft.address = resolvedProfile.address || "";
      profileDraft.photoURL = resolvedProfile.photoURL || "";
      profileImageFile.value = null;
    }

    async function ensureProfile(currentUser) {
      const profileRef = doc(firebaseServices.db, "profiles", currentUser.uid);
      const profileSnapshot = await getDoc(profileRef);
      const base = {
        uid: currentUser.uid,
        email: currentUser.email || "",
        username: currentUser.displayName || (currentUser.email ? currentUser.email.split("@")[0] : "Member"),
        phone: "",
        address: "",
        photoURL: currentUser.photoURL || "",
        keywords: buildKeywords(currentUser.displayName || "", currentUser.email || ""),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (!profileSnapshot.exists()) {
        await setDoc(profileRef, base);
      } else {
        const existing = profileSnapshot.data();
        await updateDoc(profileRef, {
          email: currentUser.email || existing.email || "",
          photoURL: existing.photoURL || currentUser.photoURL || "",
          username: existing.username || base.username,
          keywords: buildKeywords(existing.username || base.username, currentUser.email || existing.email || ""),
          updatedAt: serverTimestamp(),
        });
      }
    }

    function mapRoom(snapshotDoc) {
      const data = snapshotDoc.data();
      return {
        id: snapshotDoc.id,
        ...data,
      };
    }

    function mapMessage(snapshotDoc) {
      const data = snapshotDoc.data();
      return {
        id: snapshotDoc.id,
        reactions: data.reactions || {},
        ...data,
      };
    }

    function clearRealtimeSubscriptions() {
      [stopProfile, stopRooms, stopProfiles, stopMessages, stopOutgoingBlocks, stopIncomingBlocks]
        .filter(Boolean)
        .forEach((unsubscribe) => unsubscribe());
      stopProfile = null;
      stopRooms = null;
      stopProfiles = null;
      stopMessages = null;
      stopOutgoingBlocks = null;
      stopIncomingBlocks = null;
      subscribedRoomId = "";
      rooms.value = [];
      messages.value = [];
      profiles.value = [];
      blocksByMe.value = [];
      blocksAgainstMe.value = [];
      activeRoomId.value = "";
      previousRoomLastMessageIds.value = {};
      messageElementMap.clear();
    }

    function subscribeProfile(uid) {
      const profileRef = doc(firebaseServices.db, "profiles", uid);
      stopProfile = onSnapshot(
        profileRef,
        (snapshot) => {
          if (!snapshot.exists()) {
            return;
          }
          const data = snapshot.data();
          Object.assign(resolvedProfile, safeProfile(data));
          resetProfileDraft();
        },
        (error) => {
          pushToast(`Profile listener failed: ${formatError(error)}`, "error");
        },
      );
    }

    function subscribeProfiles() {
      stopProfiles = onSnapshot(
        collection(firebaseServices.db, "profiles"),
        (snapshot) => {
          profiles.value = snapshot.docs.map((entry) => safeProfile(entry.data()));
        },
        (error) => {
          pushToast(`Profiles listener failed: ${formatError(error)}`, "error");
        },
      );
    }

    function notifyUnread(room) {
      if (!("Notification" in window) || Notification.permission !== "granted") {
        return;
      }
      if (!room.lastMessage || room.lastMessage.senderId === user.value?.uid) {
        return;
      }
      const isActiveVisible = activeRoomId.value === room.id && !document.hidden;
      if (isActiveVisible) {
        return;
      }

      console.log(`[Notification] Showing notification for room: ${roomTitle(room)}`);
      try {
        const notification = new Notification(roomTitle(room), {
          body: room.lastMessage.preview || "New unread message",
          icon: roomAvatar(room) || DEFAULT_AVATAR,
        });
        notification.onclick = () => {
          window.focus();
          openRoom(room.id);
        };
      } catch (error) {
        console.error("[Notification] Failed to create notification:", error);
      }
    }

    function subscribeRooms() {
      const roomQuery = query(
        collection(firebaseServices.db, "rooms"),
        where("memberIds", "array-contains", user.value.uid),
        orderBy("updatedAt", "desc"),
      );

      stopRooms = onSnapshot(
        roomQuery,
        (snapshot) => {
          const nextRooms = snapshot.docs.map(mapRoom);
          const nextLastMap = {};
          nextRooms.forEach((room) => {
            nextLastMap[room.id] = room.lastMessage?.id || "";
            const previousId = previousRoomLastMessageIds.value[room.id];
            const hasSeenRoomBefore = Object.prototype.hasOwnProperty.call(previousRoomLastMessageIds.value, room.id);
            if (hasSeenRoomBefore && room.lastMessage?.id && previousId !== room.lastMessage.id) {
              notifyUnread(room);
            }
          });
          previousRoomLastMessageIds.value = nextLastMap;
          rooms.value = nextRooms;
          if (activeRoomId.value && !nextRooms.some((room) => room.id === activeRoomId.value)) {
            activeRoomId.value = "";
          }
          if (!activeRoomId.value && nextRooms.length) {
            activeRoomId.value = nextRooms[0].id;
          }
        },
        (error) => {
          pushToast(`Rooms listener failed: ${formatError(error)}`, "error");
        },
      );
    }

    function subscribeBlocks() {
      stopOutgoingBlocks = onSnapshot(
        query(collection(firebaseServices.db, "blocks"), where("blockerId", "==", user.value.uid)),
        (snapshot) => {
          blocksByMe.value = snapshot.docs.map((entry) => entry.data());
        },
        (error) => {
          pushToast(`Outgoing blocks listener failed: ${formatError(error)}`, "error");
        },
      );
      stopIncomingBlocks = onSnapshot(
        query(collection(firebaseServices.db, "blocks"), where("blockedId", "==", user.value.uid)),
        (snapshot) => {
          blocksAgainstMe.value = snapshot.docs.map((entry) => entry.data());
        },
        (error) => {
          pushToast(`Incoming blocks listener failed: ${formatError(error)}`, "error");
        },
      );
    }

    function subscribeMessages(roomId) {
      if (stopMessages) {
        stopMessages();
      }
      subscribedRoomId = roomId;
      messages.value = [];
      messageElementMap.clear();

      const roomMessagesQuery = query(
        collection(firebaseServices.db, "rooms", roomId, "messages"),
        orderBy("createdAt", "asc"),
      );

      stopMessages = onSnapshot(
        roomMessagesQuery,
        (snapshot) => {
          const previousMessages = messages.value;
          const previousLastMessage = previousMessages[previousMessages.length - 1] || null;
          const wasNearBottom = isMessageListNearBottom();
          const nextMessages = snapshot.docs.map(mapMessage);
          const nextLastMessage = nextMessages[nextMessages.length - 1] || null;
          const appendedNewLastMessage = !!nextLastMessage && nextLastMessage.id !== previousLastMessage?.id;
          const shouldAutoScroll = !previousMessages.length
            || (appendedNewLastMessage && (wasNearBottom || nextLastMessage.senderId === user.value?.uid));
          messages.value = nextMessages;
          nextTick(() => {
            if (!document.hidden) {
              markRoomAsSeen(roomId);
            }
            if (ui.pendingFocusMessageId) {
              focusOriginalMessage(ui.pendingFocusMessageId);
              ui.pendingFocusMessageId = "";
            } else if (shouldAutoScroll) {
              scrollMessageListToBottom();
            }
          });
        },
        (error) => {
          pushToast(`Messages listener failed: ${formatError(error)}`, "error");
        },
      );
    }

    function scrollMessageListToBottom() {
      if (!messageListEl.value) {
        return;
      }
      messageListEl.value.scrollTop = messageListEl.value.scrollHeight;
    }

    function isMessageListNearBottom() {
      const list = messageListEl.value;
      if (!list) {
        return true;
      }
      return list.scrollHeight - list.scrollTop - list.clientHeight < 96;
    }

    function resizeComposerInput() {
      const input = composerInputEl.value;
      if (!input) {
        return;
      }
      input.style.height = "0px";
      const computed = window.getComputedStyle(input);
      const lineHeight = Number.parseFloat(computed.lineHeight) || 24;
      const borderTop = Number.parseFloat(computed.borderTopWidth) || 0;
      const borderBottom = Number.parseFloat(computed.borderBottomWidth) || 0;
      const paddingTop = Number.parseFloat(computed.paddingTop) || 0;
      const paddingBottom = Number.parseFloat(computed.paddingBottom) || 0;
      const minHeight = lineHeight + paddingTop + paddingBottom + borderTop + borderBottom;
      const maxHeight = lineHeight * 3 + paddingTop + paddingBottom + borderTop + borderBottom;
      const nextHeight = Math.max(minHeight, Math.min(input.scrollHeight, maxHeight));
      input.style.height = `${nextHeight}px`;
      input.style.overflowY = input.scrollHeight > maxHeight ? "auto" : "hidden";
    }

    function roomStoragePath(roomId, kind, fileName) {
      const cleanName = fileName.replace(/[^a-z0-9._-]/gi, "_").toLowerCase();
      return `room-media/${roomId}/${user.value.uid}/${kind}/${Date.now()}-${cleanName}`;
    }

    async function uploadFile(path, file) {
      const objectRef = storageRef(firebaseServices.storage, path);
      await uploadBytes(objectRef, file);
      const imageUrl = await getDownloadURL(objectRef);
      return {
        imageUrl,
        storagePath: objectRef.fullPath,
      };
    }

    async function writeRoomMessage(roomId, payload, options = {}) {
      const roomRef = doc(firebaseServices.db, "rooms", roomId);
      const messagesRef = collection(firebaseServices.db, "rooms", roomId, "messages");
      const messageRef = await addDoc(messagesRef, {
        ...payload,
        roomId,
        senderId: user.value.uid,
        senderName: resolvedProfile.username || resolvedProfile.email,
        senderEmail: resolvedProfile.email,
        senderPhotoURL: resolvedProfile.photoURL || "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        reactions: {},
      });

      if (options.skipRoomUpdate) {
        return messageRef.id;
      }

      await updateDoc(roomRef, {
        updatedAt: serverTimestamp(),
        lastMessage: {
          id: messageRef.id,
          senderId: user.value.uid,
          senderName: resolvedProfile.username || resolvedProfile.email,
          preview: messagePreview(payload),
          createdAt: new Date().toISOString(),
        },
      });
      return messageRef.id;
    }

    async function handleEmailAuth() {
      if (!configReady.value) {
        return;
      }

      authError.value = "";
      ui.authBusy = true;
      try {
        if (authMode.value === "signup") {
          const credential = await createUserWithEmailAndPassword(
            firebaseServices.auth,
            authForm.email,
            authForm.password,
          );
          if (authForm.username.trim()) {
            await updateAuthProfile(credential.user, { displayName: authForm.username.trim() });
          }
          await ensureProfile(credential.user);
        } else {
          await signInWithEmailAndPassword(firebaseServices.auth, authForm.email, authForm.password);
        }
        authForm.password = "";
      } catch (error) {
        authError.value = formatError(error);
      } finally {
        ui.authBusy = false;
      }
    }

    async function handleGoogleAuth() {
      if (!configReady.value) {
        return;
      }

      authError.value = "";
      ui.authBusy = true;
      try {
        const provider = new GoogleAuthProvider();
        const credential = await signInWithPopup(firebaseServices.auth, provider);
        await ensureProfile(credential.user);
      } catch (error) {
        authError.value = formatError(error);
      } finally {
        ui.authBusy = false;
      }
    }

    async function handleSignOut() {
      await signOut(firebaseServices.auth);
    }

    async function openProfileModal() {
      resetProfileDraft();
      ui.showProfileModal = true;
    }

    function triggerProfileImageUpload() {
      profileImageInputEl.value?.click();
    }

    async function handleProfileImageSelected(event) {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }
      profileImageFile.value = file;
      profileDraft.photoURL = URL.createObjectURL(file);
      event.target.value = "";
    }

    async function saveProfile() {
      if (!user.value) {
        return;
      }

      ui.savingProfile = true;
      try {
        let photoURL = profileDraft.photoURL || resolvedProfile.photoURL || "";
        if (profileImageFile.value) {
          const upload = await uploadFile(
            `profile-images/${user.value.uid}/${Date.now()}-${profileImageFile.value.name}`,
            profileImageFile.value,
          );
          photoURL = upload.imageUrl;
        }

        await updateDoc(doc(firebaseServices.db, "profiles", user.value.uid), {
          // TA clarification: editable email only needs to be a saved profile field,
          // not the Firebase Auth login email.
          email: profileDraft.email.trim() || resolvedProfile.email || user.value.email || "",
          username: profileDraft.username.trim() || profileDraft.email.trim() || "Member",
          phone: profileDraft.phone.trim(),
          address: profileDraft.address.trim(),
          photoURL,
          keywords: buildKeywords(profileDraft.username.trim(), profileDraft.email.trim()),
          updatedAt: serverTimestamp(),
        });

        await updateAuthProfile(firebaseServices.auth.currentUser, {
          displayName: profileDraft.username.trim() || user.value.displayName || "",
          photoURL,
        });

        ui.showProfileModal = false;
        pushToast("Profile saved.", "success");
      } catch (error) {
        pushToast(`Profile save failed: ${formatError(error)}`, "error");
      } finally {
        ui.savingProfile = false;
      }
    }

    async function createDirectRoom(profile) {
      const dmKey = buildDmKey([user.value.uid, profile.uid]);
      const existing = rooms.value.find((room) => room.type === "dm" && room.dmKey === dmKey);
      if (existing) {
        openRoom(existing.id);
        return;
      }

      try {
        const roomRef = await addDoc(collection(firebaseServices.db, "rooms"), {
          type: "dm",
          name: "",
          createdBy: user.value.uid,
          dmKey,
          memberIds: sortUniqueIds([user.value.uid, profile.uid]),
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          lastMessage: null,
        });
        openRoom(roomRef.id);
        pushToast(`Direct message ready with ${profileDisplayName(profile, profile.email)}.`, "success");
      } catch (error) {
        pushToast(`Could not create DM: ${formatError(error)}`, "error");
      }
    }

    function openGroupModal() {
      selectedGroupMemberIds.value = [];
      ui.groupName = "";
      ui.groupSearch = "";
      ui.showGroupModal = true;
    }

    function toggleGroupMember(uid) {
      if (selectedGroupMemberIds.value.includes(uid)) {
        selectedGroupMemberIds.value = selectedGroupMemberIds.value.filter((memberId) => memberId !== uid);
      } else {
        selectedGroupMemberIds.value = [...selectedGroupMemberIds.value, uid];
      }
    }

    async function createGroupRoom() {
      const name = ui.groupName.trim();
      if (!name || !selectedGroupMemberIds.value.length) {
        pushToast("Add a group name and at least one other member.", "warning");
        return;
      }

      try {
        const roomRef = await addDoc(collection(firebaseServices.db, "rooms"), {
          type: "group",
          name,
          createdBy: user.value.uid,
          dmKey: "",
          memberIds: sortUniqueIds([user.value.uid, ...selectedGroupMemberIds.value]),
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          lastMessage: null,
        });
        await writeRoomMessage(roomRef.id, {
          type: "system",
          text: `${resolvedProfile.username || resolvedProfile.email} created the group.`,
        });
        ui.showGroupModal = false;
        openRoom(roomRef.id);
        pushToast("Group chat created.", "success");
      } catch (error) {
        pushToast(`Could not create group: ${formatError(error)}`, "error");
      }
    }

    function openInviteModal() {
      ui.inviteSearch = "";
      ui.showInviteModal = true;
    }

    async function inviteMember(profile) {
      if (!activeRoom.value) {
        return;
      }
      try {
        await updateDoc(doc(firebaseServices.db, "rooms", activeRoom.value.id), {
          memberIds: arrayUnion(profile.uid),
          updatedAt: serverTimestamp(),
        });
        await writeRoomMessage(activeRoom.value.id, {
          type: "system",
          text: `${resolvedProfile.username || resolvedProfile.email} invited ${profileDisplayName(profile, profile.email)}.`,
        });
        pushToast(`Invited ${profileDisplayName(profile, profile.email)}.`, "success");
      } catch (error) {
        pushToast(`Invite failed: ${formatError(error)}`, "error");
      }
    }

    function openRoom(roomId) {
      activeRoomId.value = roomId;
      ui.mobileSidebarOpen = false;
      ui.reactionPickerMessageId = "";
      ui.selectedStickerId = "";
    }

    function canDeleteRoom(room) {
      return !!user.value && !!room && room.createdBy === user.value.uid;
    }

    async function deleteCurrentRoom() {
      if (!activeRoom.value || !canDeleteRoom(activeRoom.value)) {
        pushToast("Only the room creator can delete this chatroom.", "warning");
        return;
      }

      try {
        const roomId = activeRoom.value.id;
        if (stopMessages) {
          stopMessages();
          stopMessages = null;
        }
        subscribedRoomId = "";
        activeRoomId.value = "";
        messages.value = [];
        messageElementMap.clear();
        ui.showRoomSearch = false;
        ui.pendingFocusMessageId = "";
        const messagesSnapshot = await getDocs(collection(firebaseServices.db, "rooms", roomId, "messages"));
        for (const messageDoc of messagesSnapshot.docs) {
          await deleteDoc(messageDoc.ref);
        }
        await deleteDoc(doc(firebaseServices.db, "rooms", roomId));
        ui.showRoomInfoModal = false;
        pushToast("Chatroom deleted.", "success");
      } catch (error) {
        pushToast(`Could not delete chatroom: ${formatError(error)}`, "error");
      }
    }

    function buildReplyPayload(message) {
      if (!message) {
        return null;
      }
      return {
        id: message.id,
        senderId: message.senderId,
        senderName: message.senderName || message.senderEmail || "Member",
        text: message.text || "",
        gifTitle: message.gifTitle || "",
        type: message.type,
        unsent: !!message.unsent,
      };
    }

    function startReply(message) {
      replyingTo.value = buildReplyPayload(message);
      ui.editingMessageId = "";
      ui.reactionPickerMessageId = "";
    }

    function clearReply() {
      replyingTo.value = null;
    }

    function startEdit(message) {
      ui.editingMessageId = message.id;
      ui.composerText = message.text || "";
      replyingTo.value = null;
    }

    function cancelEdit() {
      ui.editingMessageId = "";
      ui.composerText = "";
      nextTick(() => resizeComposerInput());
    }

    async function submitComposer() {
      if (!activeRoom.value) {
        return;
      }

      const text = ui.composerText.trim();
      if (!text) {
        return;
      }

      try {
        if (ui.editingMessageId) {
          const targetMessage = messages.value.find((message) => message.id === ui.editingMessageId);
          if (!targetMessage || targetMessage.senderId !== user.value.uid) {
            pushToast("Only your own text messages can be edited.", "warning");
            return;
          }

          await updateDoc(
            doc(firebaseServices.db, "rooms", activeRoom.value.id, "messages", ui.editingMessageId),
            {
              text,
              editedAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            },
          );

          if (activeRoom.value.lastMessage?.id === ui.editingMessageId) {
            await updateDoc(doc(firebaseServices.db, "rooms", activeRoom.value.id), {
              lastMessage: {
                ...(activeRoom.value.lastMessage || {}),
                preview: text,
              },
            });
          }
          pushToast("Message updated.", "success");
          cancelEdit();
          return;
        }

        if (!canSendActiveRoom.value) {
          pushToast(activeDmBlockState.value.message, "warning");
          return;
        }

        await writeRoomMessage(activeRoom.value.id, {
          type: "text",
          text,
          replyTo: buildReplyPayload(replyingTo.value),
        });
        ui.composerText = "";
        clearReply();
        nextTick(() => resizeComposerInput());
      } catch (error) {
        pushToast(`Message send failed: ${formatError(error)}`, "error");
      }
    }

    function triggerImageUpload() {
      imageInputEl.value?.click();
    }

    async function handleImageSelected(event) {
      const file = event.target.files?.[0];
      if (!file || !activeRoom.value) {
        return;
      }
      event.target.value = "";

      if (!canSendActiveRoom.value) {
        pushToast(activeDmBlockState.value.message, "warning");
        return;
      }

      ui.uploadingImage = true;
      try {
        const upload = await uploadFile(roomStoragePath(activeRoom.value.id, "images", file.name), file);
        await writeRoomMessage(activeRoom.value.id, {
          type: "image",
          text: ui.composerText.trim(),
          imageUrl: upload.imageUrl,
          storagePath: upload.storagePath,
          fileName: file.name,
          replyTo: buildReplyPayload(replyingTo.value),
        });
        ui.composerText = "";
        clearReply();
        pushToast("Image sent.", "success");
      } catch (error) {
        pushToast(`Image upload failed: ${formatError(error)}`, "error");
      } finally {
        ui.uploadingImage = false;
      }
    }

    async function unsendMessage(message) {
      if (message.senderId !== user.value.uid || !activeRoom.value) {
        pushToast("Only your own messages can be unsent.", "warning");
        return;
      }
      ui.reactionPickerMessageId = "";
      try {
        if (message.storagePath) {
          try {
            await deleteObject(storageRef(firebaseServices.storage, message.storagePath));
          } catch (error) {
            // Storage cleanup is best effort. The message state remains the source of truth.
          }
        }
        await updateDoc(doc(firebaseServices.db, "rooms", activeRoom.value.id, "messages", message.id), {
          unsent: true,
          text: "",
          imageUrl: "",
          storagePath: "",
          fileName: "",
          gifId: "",
          gifTitle: "",
          gifPageUrl: "",
          editedAt: null,
          updatedAt: serverTimestamp(),
          reactions: {},
        });
        if (activeRoom.value.lastMessage?.id === message.id) {
          await updateDoc(doc(firebaseServices.db, "rooms", activeRoom.value.id), {
            lastMessage: {
              ...(activeRoom.value.lastMessage || {}),
              preview: "Message unsent",
            },
          });
        }
        pushToast("Message unsent.", "success");
      } catch (error) {
        pushToast(`Unsend failed: ${formatError(error)}`, "error");
      }
    }

    async function toggleReaction(message, emoji) {
      if (!activeRoom.value || message.unsent) {
        return;
      }

      const messageRef = doc(firebaseServices.db, "rooms", activeRoom.value.id, "messages", message.id);
      try {
        await runTransaction(firebaseServices.db, async (transaction) => {
          const snapshot = await transaction.get(messageRef);
          const current = snapshot.data();
          const reactions = { ...(current.reactions || {}) };
          let previousEmoji = "";

          Object.entries(reactions).forEach(([key, members]) => {
            if (!Array.isArray(members)) {
              delete reactions[key];
              return;
            }
            if (members.includes(user.value.uid)) {
              previousEmoji = key;
            }
            const filtered = members.filter((uid) => uid !== user.value.uid);
            if (filtered.length) {
              reactions[key] = filtered;
            } else {
              delete reactions[key];
            }
          });

          if (previousEmoji !== emoji) {
            reactions[emoji] = [...(reactions[emoji] || []), user.value.uid];
          }

          transaction.update(messageRef, {
            reactions,
            updatedAt: serverTimestamp(),
          });
        });
      } catch (error) {
        pushToast(`Reaction update failed: ${formatError(error)}`, "error");
      } finally {
        ui.reactionPickerMessageId = "";
      }
    }

    function downloadFileFromUrl(url, filename) {
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.rel = "noreferrer noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
    }

    function mediaDownloadName(message) {
      const baseName = (message.fileName || message.gifTitle || `${message.type || "media"}-${message.id || "download"}`)
        .replace(/[\\/:*?"<>|]+/g, "-")
        .trim();
      if (message.type === "gif") {
        return baseName.endsWith(".gif") ? baseName : `${baseName}.gif`;
      }
      if (message.type === "sticker") {
        return baseName.endsWith(".png") ? baseName : `${baseName}.png`;
      }
      return baseName || "download";
    }

    async function downloadMedia(message) {
      if (!message?.imageUrl) {
        return;
      }
      const filename = mediaDownloadName(message);
      try {
        const response = await fetch(message.imageUrl);
        if (!response.ok) {
          throw new Error("Download unavailable");
        }
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        downloadFileFromUrl(objectUrl, filename);
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        pushToast("Download started.", "success");
      } catch (error) {
        window.open(message.imageUrl, "_blank", "noopener");
        pushToast("Opened the image in a new tab so you can save it.", "info");
      }
    }


    function isBlockedByMe(uid) {
      return blockedByMeIds.value.has(uid);
    }

    function blockRelationshipLabel(uid) {
      if (blockedByMeIds.value.has(uid)) {
        return "You blocked this member.";
      }
      if (blockedMeIds.value.has(uid)) {
        return "This member blocked you.";
      }
      return "";
    }

    async function toggleBlock(targetUid) {
      if (!user.value || targetUid === user.value.uid) {
        return;
      }
      const blockRef = doc(firebaseServices.db, "blocks", `${user.value.uid}__${targetUid}`);
      try {
        if (blockedByMeIds.value.has(targetUid)) {
          await deleteDoc(blockRef);
          pushToast("Member unblocked.", "success");
        } else {
          await setDoc(blockRef, {
            blockerId: user.value.uid,
            blockedId: targetUid,
            createdAt: serverTimestamp(),
          });
          pushToast("Member blocked. DMs are disabled and group messages are hidden both ways.", "warning");
        }
      } catch (error) {
        pushToast(`Block update failed: ${formatError(error)}`, "error");
      }
    }

    async function requestNotifications() {
      if (!("Notification" in window)) {
        pushToast("This browser does not support notifications.", "warning");
        return;
      }
      const result = await Notification.requestPermission();
      notificationPermission.value = result;
      if (result === "granted") {
        pushToast("Unread message notifications enabled.", "success");
      } else {
        pushToast("Notification permission was not granted.", "warning");
      }
    }

    function testNotification() {
      pushToast("Notification will appear in 3 seconds. Switch to another tab or minimize now!", "info");
      window.setTimeout(() => {
        if (Notification.permission === "granted") {
          const n = new Notification("Test Notification", {
            body: "This is a test notification from Signal Nest.",
            icon: DEFAULT_AVATAR,
          });
          n.onclick = () => {
            window.focus();
          };
          console.log("[Notification] Test notification triggered.");
        } else {
          pushToast("Cannot test: Notification permission not granted.", "warning");
        }
      }, 3000);
    }

    async function runGlobalSearch() {
      if (!activeRoom.value && !rooms.value.length) {
        return;
      }
      const search = ui.globalSearchTerm.trim().toLowerCase();
      if (!search) {
        return;
      }
      ui.globalSearchBusy = true;
      try {
        const results = [];
        for (const room of rooms.value) {
          const snapshot = await getDocs(query(collection(firebaseServices.db, "rooms", room.id, "messages"), orderBy("createdAt", "asc")));
          snapshot.forEach((entry) => {
            const message = mapMessage(entry);
            const haystack = [
              message.text,
              message.senderName,
              message.senderEmail,
              message.replyTo?.text,
              message.gifTitle,
              message.fileName,
            ]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();
            if (!isMessageHiddenForCurrentUser(message, room) && haystack.includes(search)) {
              results.push({
                roomId: room.id,
                roomTitle: roomTitle(room),
                messageId: message.id,
                senderName: message.senderName || message.senderEmail || "Member",
                preview: messagePreview(message),
                createdAt: message.createdAt,
              });
            }
          });
        }
        globalSearchResults.value = results.sort(
          (left, right) => (toDate(right.createdAt)?.getTime() || 0) - (toDate(left.createdAt)?.getTime() || 0),
        );
      } catch (error) {
        pushToast(`Search failed: ${formatError(error)}`, "error");
      } finally {
        ui.globalSearchBusy = false;
      }
    }

    function openSearchModal() {
      ui.showSearchModal = true;
      ui.globalSearchTerm = "";
      globalSearchResults.value = [];
    }

    function jumpToSearchResult(result) {
      ui.showSearchModal = false;
      ui.roomSearchTerm = "";
      activeRoomId.value = result.roomId;
      ui.pendingFocusMessageId = result.messageId;
    }

    function markRoomAsSeen(roomId) {
      if (!user.value) {
        return;
      }
      const room = rooms.value.find((entry) => entry.id === roomId);
      if (!room?.lastMessage?.id) {
        return;
      }
      seenMessageIds.value = {
        ...seenMessageIds.value,
        [roomId]: room.lastMessage.id,
      };
      writeJson(`signal-nest-seen-${user.value.uid}`, seenMessageIds.value);
    }

    function focusOriginalMessage(messageId) {
      if (ui.roomSearchTerm) {
        ui.roomSearchTerm = "";
        nextTick(() => focusOriginalMessage(messageId));
        return;
      }
      const element = messageElementMap.get(messageId);
      if (!element) {
        ui.pendingFocusMessageId = messageId;
        return;
      }
      ui.highlightMessageId = messageId;
      element.scrollIntoView({ behavior: "auto", block: "center" });
      window.setTimeout(() => {
        if (ui.highlightMessageId === messageId) {
          ui.highlightMessageId = "";
        }
      }, 1400);
    }

    function openGifModal() {
      ui.showGifModal = true;
      ui.gifError = "";
      if (!gifResults.value.length && giphySettings.apiKey.trim()) {
        loadGifs();
      }
    }

    async function fetchGiphy(url) {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const payload = await response.json();
      return (payload.data || []).map(normalizeGiphyGif);
    }

    async function loadGifs() {
      if (!giphySettings.apiKey.trim()) {
        ui.gifError = "GIF search is not configured.";
        return;
      }

      ui.gifBusy = true;
      ui.gifError = "";
      try {
        const base = ui.gifQuery.trim()
          ? "https://api.giphy.com/v1/gifs/search"
          : "https://api.giphy.com/v1/gifs/trending";
        const params = new URLSearchParams({
          api_key: giphySettings.apiKey.trim(),
          limit: String(giphySettings.limit || GIPHY_DEFAULTS.limit),
          rating: giphySettings.rating || GIPHY_DEFAULTS.rating,
        });
        if (ui.gifQuery.trim()) {
          params.set("q", ui.gifQuery.trim());
          params.set("lang", "en");
        }
        gifResults.value = await fetchGiphy(`${base}?${params.toString()}`);
      } catch (error) {
        ui.gifError = formatError(error);
        gifResults.value = [];
      } finally {
        ui.gifBusy = false;
      }
    }

    async function pingGiphyAnalytics(url) {
      if (!url) {
        return;
      }
      try {
        await fetch(url, { mode: "no-cors" });
      } catch (error) {
        // Best effort analytics only.
      }
    }

    async function sendGif(gif) {
      if (!activeRoom.value || !canSendActiveRoom.value) {
        pushToast(activeDmBlockState.value.message || "Open a room before sending a GIF.", "warning");
        return;
      }

      try {
        await writeRoomMessage(activeRoom.value.id, {
          type: "gif",
          text: "",
          imageUrl: gif.imageUrl,
          gifId: gif.id,
          gifTitle: gif.title,
          gifPageUrl: gif.pageUrl,
          replyTo: buildReplyPayload(replyingTo.value),
        });
        await pingGiphyAnalytics(gif.analytics?.onsent?.url);
        ui.showGifModal = false;
        clearReply();
        pushToast("GIF sent.", "success");
      } catch (error) {
        pushToast(`GIF send failed: ${formatError(error)}`, "error");
      }
    }

    function openStickerMode() {
      if (!activeRoom.value) {
        return;
      }
      stickerDraft.active = true;
      stickerDraft.strokes = [];
      stickerDraft.currentStroke = null;
      ui.selectedStickerId = "";
      nextTick(() => {
        prepareStickerCanvas();
      });
    }

    function closeStickerMode() {
      Object.assign(stickerDraft, createEmptyStickerDraft());
      clearStickerCanvas();
      ui.selectedStickerId = "";
    }

    function clearSticker() {
      stickerDraft.strokes = [];
      stickerDraft.currentStroke = null;
      renderStickerCanvas();
    }

    function prepareStickerCanvas() {
      const canvas = stickerCanvasEl.value;
      const scene = messageSceneEl.value;
      const list = messageListEl.value;
      if (!canvas || !scene || !list) {
        return;
      }
      const width = Math.max(320, scene.clientWidth || 320);
      const height = Math.max(list.clientHeight || 0, scene.scrollHeight || 0, 320);
      canvas.width = width;
      canvas.height = height;
      stickerDraft.width = width;
      stickerDraft.height = height;
      renderStickerCanvas();
    }

    function canvasPoint(event) {
      const canvas = stickerCanvasEl.value;
      const rect = canvas.getBoundingClientRect();
      return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    }

    function startStroke(event) {
      if (!stickerDraft.active) {
        return;
      }
      event.preventDefault();
      event.target.setPointerCapture?.(event.pointerId);
      const point = canvasPoint(event);
      stickerDraft.currentStroke = {
        color: stickerDraft.color,
        size: stickerDraft.size,
        tool: stickerDraft.tool,
        points: [point],
      };
      stickerDraft.drawing = true;
      renderStickerCanvas();
    }

    function extendStroke(event) {
      if (!stickerDraft.active || !stickerDraft.drawing || !stickerDraft.currentStroke) {
        return;
      }
      event.preventDefault();
      stickerDraft.currentStroke.points.push(canvasPoint(event));
      renderStickerCanvas();
    }

    function endStroke() {
      if (!stickerDraft.drawing || !stickerDraft.currentStroke) {
        return;
      }
      stickerDraft.strokes.push(stickerDraft.currentStroke);
      stickerDraft.currentStroke = null;
      stickerDraft.drawing = false;
      renderStickerCanvas();
    }

    function drawStroke(context, stroke) {
      if (!stroke?.points?.length) {
        return;
      }

      context.save();
      context.globalCompositeOperation = stroke.tool === "eraser" ? "destination-out" : "source-over";
      context.strokeStyle = stroke.color;
      context.lineWidth = stroke.size;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.beginPath();
      context.moveTo(stroke.points[0].x, stroke.points[0].y);
      stroke.points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
      if (stroke.points.length === 1) {
        context.lineTo(stroke.points[0].x + 0.01, stroke.points[0].y + 0.01);
      }
      context.stroke();
      context.restore();
    }

    function renderStickerCanvas() {
      const canvas = stickerCanvasEl.value;
      if (!canvas) {
        return;
      }
      const context = canvas.getContext("2d");
      context.clearRect(0, 0, canvas.width, canvas.height);
      stickerDraft.strokes.forEach((stroke) => drawStroke(context, stroke));
      if (stickerDraft.currentStroke) {
        drawStroke(context, stickerDraft.currentStroke);
      }
    }

    function clearStickerCanvas() {
      const canvas = stickerCanvasEl.value;
      if (!canvas) {
        return;
      }
      const context = canvas.getContext("2d");
      context.clearRect(0, 0, canvas.width, canvas.height);
    }

    function stickerBounds() {
      const strokes = stickerDraft.strokes;
      if (!strokes.length) {
        return null;
      }

      let minX = Number.POSITIVE_INFINITY;
      let minY = Number.POSITIVE_INFINITY;
      let maxX = Number.NEGATIVE_INFINITY;
      let maxY = Number.NEGATIVE_INFINITY;
      let maxSize = 0;

      strokes.forEach((stroke) => {
        maxSize = Math.max(maxSize, stroke.size || 0);
        stroke.points.forEach((point) => {
          minX = Math.min(minX, point.x);
          minY = Math.min(minY, point.y);
          maxX = Math.max(maxX, point.x);
          maxY = Math.max(maxY, point.y);
        });
      });

      if (!Number.isFinite(minX) || !Number.isFinite(minY) || !Number.isFinite(maxX) || !Number.isFinite(maxY)) {
        return null;
      }

      const padding = Math.max(8, Math.ceil(maxSize / 2) + 4);
      const left = Math.max(0, Math.floor(minX - padding));
      const top = Math.max(0, Math.floor(minY - padding));
      const right = Math.min(stickerDraft.width, Math.ceil(maxX + padding));
      const bottom = Math.min(stickerDraft.height, Math.ceil(maxY + padding));

      return {
        left,
        top,
        width: Math.max(1, right - left),
        height: Math.max(1, bottom - top),
      };
    }

    async function sendSticker() {
      if (!activeRoom.value || !stickerDraft.strokes.length) {
        return;
      }
      if (!canSendActiveRoom.value) {
        pushToast(activeDmBlockState.value.message, "warning");
        return;
      }
      ui.stickerBusy = true;
      try {
        const canvas = stickerCanvasEl.value;
        const bounds = stickerBounds();
        if (!canvas || !bounds) {
          throw new Error("Sticker canvas unavailable.");
        }
        const exportCanvas = document.createElement("canvas");
        exportCanvas.width = bounds.width;
        exportCanvas.height = bounds.height;
        const exportContext = exportCanvas.getContext("2d");
        exportContext.drawImage(
          canvas,
          bounds.left,
          bounds.top,
          bounds.width,
          bounds.height,
          0,
          0,
          bounds.width,
          bounds.height,
        );
        const blob = await new Promise((resolve) => exportCanvas.toBlob(resolve, "image/png"));
        const file = new File([blob], "custom-sticker.png", { type: "image/png" });
        const upload = await uploadFile(roomStoragePath(activeRoom.value.id, "stickers", file.name), file);
        await writeRoomMessage(activeRoom.value.id, {
          type: "sticker",
          text: "",
          imageUrl: upload.imageUrl,
          storagePath: upload.storagePath,
          stickerLeft: bounds.left,
          stickerTop: bounds.top,
          stickerWidth: bounds.width,
          stickerHeight: bounds.height,
          replyTo: buildReplyPayload(replyingTo.value),
        });
        closeStickerMode();
        clearReply();
        pushToast("Sticker sent.", "success");
      } catch (error) {
        pushToast(`Sticker send failed: ${formatError(error)}`, "error");
      } finally {
        ui.stickerBusy = false;
      }
    }

    function handleVisibilityChange() {
      if (!document.hidden && activeRoom.value) {
        markRoomAsSeen(activeRoom.value.id);
      }
    }

    function ensureActiveRoomMessagesSubscribed() {
      const roomId = activeRoomId.value;
      if (!roomId || !user.value) {
        if (stopMessages) {
          stopMessages();
          stopMessages = null;
        }
        subscribedRoomId = "";
        return;
      }
      const targetRoom = rooms.value.find((room) => room.id === roomId);
      if (!targetRoom || !Array.isArray(targetRoom.memberIds) || !targetRoom.memberIds.includes(user.value.uid)) {
        return;
      }
      if (subscribedRoomId === roomId) {
        nextTick(() => {
          markRoomAsSeen(roomId);
        });
        return;
      }
      subscribeMessages(roomId);
      nextTick(() => {
        markRoomAsSeen(roomId);
      });
    }

    watch([activeRoomId, rooms], () => {
      ensureActiveRoomMessagesSubscribed();
    }, { deep: true });

    watch(
      () => ui.composerText,
      () => nextTick(() => resizeComposerInput()),
    );

    onMounted(() => {
      nextTick(() => resizeComposerInput());
      startHeroAutoplay();
      if (!configReady.value) {
        return;
      }

      stopAuth = onAuthStateChanged(firebaseServices.auth, async (currentUser) => {
        if (!currentUser) {
          user.value = null;
          clearRealtimeSubscriptions();
          return;
        }

        user.value = currentUser;
        seenMessageIds.value = readJson(`signal-nest-seen-${currentUser.uid}`, {});
        clearRealtimeSubscriptions();
        await ensureProfile(currentUser);
        subscribeProfile(currentUser.uid);
        subscribeProfiles();
        subscribeRooms();
        subscribeBlocks();
      });

      document.addEventListener("visibilitychange", handleVisibilityChange);
      window.addEventListener("resize", () => {
        if (stickerDraft.active) {
          prepareStickerCanvas();
        }
      });
    });

    onUnmounted(() => {
      stopHeroAutoplay();
      if (stopAuth) {
        stopAuth();
      }
      clearRealtimeSubscriptions();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    });

    return {
      REACTION_OPTIONS,
      STICKER_COLORS,
      STICKER_TOOLS,
      BRUSH_SIZES,
      activeDmBlockState,
      activePeer,
      activeRoom,
      activeRoomId,
      authError,
      authForm,
      authMode,
      canSendActiveRoom,
      canSubmitTextMessage,
      clearReply,
      clearSticker,
      closeStickerMode,
      composerInputEl,
      configReady,
      createDirectRoom,
      createGroupRoom,
      filteredDirectoryProfiles,
      formatDateTime,
      gifResults,
      giphySettings,
      globalSearchResults,
      groupCandidates,
      handleEmailAuth,
      handleGoogleAuth,
      handleImageSelected,
      handleProfileImageSelected,
      handleSignOut,
      hasReacted,
      imageInputEl,
      initialsFor,
      inviteCandidates,
      inviteMember,
      isBlockedByMe,
      heroFeatures,
      heroFeatureIndex,
      heroAnimationTick,
      heroSlices,
      activeHeroFeature,
      heroSliceStyle,
      heroSliceFaceStyle,
      previousHeroFeature,
      nextHeroFeature,
      setHeroFeature,
      jumpToSearchResult,
      loadGifs,
      messageListEl,
      messageSceneEl,
      notificationStatusLabel,
      notificationPermission,
      testNotification,
      openGifModal,
      openGroupModal,
      openInviteModal,
      openProfileModal,
      openRoom,
      openSearchModal,
      canDeleteRoom,
      deleteCurrentRoom,
      profileDraft,
      profileImageInputEl,
      reactionEntries,
      handleStickerLayerClickCapture,
      handleStickerLongPressEnd,
      handleStickerLongPressMove,
      handleStickerLongPressStart,
      roomStickerStyle,
      replySenderLabel,
      registerMessageElement,
      replyPreviewText,
      requestNotifications,
      resizeComposerInput,
      resolvedProfile,
      roomAvatar,
      roomCreatorLabel,
      roomMemberProfiles,
      roomSubtitle,
      roomTitle,
      formatTimeOnly,
      sortedRooms,
      runGlobalSearch,
      saveProfile,
      setStickerTool,
      selectedGroupMemberIds,
      selectedGroupProfiles,
      sendGif,
      sendSticker,
      startEdit,
      startReply,
      startStroke,
      stickerCanvasEl,
      stickerDraft,
      submitComposer,
      toggleBlock,
      toggleGroupMember,
      toggleReaction,
      toasts,
      triggerImageUpload,
      triggerProfileImageUpload,
      ui,
      unreadForRoom,
      unsendMessage,
      user,
      visibleMessages,
      visibleStickerMessages,
      visibleTimelineMessages,
      blockRelationshipLabel,
      focusOriginalMessage,
      cancelEdit,
      downloadMedia,
      isReactionPickerOpen,
      openStickerMode,
      extendStroke,
      endStroke,
      replyingTo,
      toggleReactionPicker,
    };
  },
}).mount("#app");
