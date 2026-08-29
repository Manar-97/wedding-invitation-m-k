document.body.style.overflow = 'hidden';

const SUPABASE_URL = 'https://mrojjtmaogextrsklmjc.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1yb2pqdG1hb2dleHRyc2tsbWpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0ODc1MDUsImV4cCI6MjEwMjA2MzUwNX0.-lUoP44p4VINZKdyhtD5xjK386XFGSoRUsfVKmcXn3M';

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

function openEnvelope() {
  startMusicFromClip();
  document.getElementById('envelopeScreen').classList.add('hide');
  document.body.style.overflow = '';
}

const SONG_START_SECONDS = 20;

function startMusicFromClip() {
  const music = document.getElementById('bgMusic');
  const applyStart = () => { music.currentTime = SONG_START_SECONDS; };
  if (music.readyState >= 1) {
    applyStart();
  } else {
    music.addEventListener('loadedmetadata', applyStart, { once: true });
  }
  music.play().then(() => setMusicState(true)).catch(() => setMusicState(false));
}

document.getElementById('bgMusic').addEventListener('ended', () => {
  startMusicFromClip();
});

function setMusicState(playing) {
  document.getElementById('musicToggle').classList.toggle('playing', playing);
}

function toggleMusic() {
  const music = document.getElementById('bgMusic');
  if (music.paused) {
    if (music.currentTime < SONG_START_SECONDS) { music.currentTime = SONG_START_SECONDS; }
    music.play().then(() => setMusicState(true)).catch(() => { });
  } else {
    music.pause();
    setMusicState(false);
  }
}

// Countdown to Sept 6, 2026, 7:00 PM Cairo time
const weddingDate = new Date('2026-09-06T19:00:00+03:00').getTime();

function updateCountdown() {
  const now = new Date().getTime();
  const diff = weddingDate - now;

  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  if (diff <= 0) {
    daysEl.textContent = '00';
    hoursEl.textContent = '00';
    minutesEl.textContent = '00';
    secondsEl.textContent = '00';

    ```
document.querySelector('.countdown-label').textContent =
  'اليوم المنتظر وصل! 🎉';

return;
```

  }

  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);

  daysEl.textContent = String(d).padStart(2, '0');
  hoursEl.textContent = String(h).padStart(2, '0');
  minutesEl.textContent = String(m).padStart(2, '0');
  secondsEl.textContent = String(s).padStart(2, '0');
}

updateCountdown();
setInterval(updateCountdown, 1000);


// RSVP
let rsvpChoice = null;
function selectRsvp(yes) {
  rsvpChoice = yes;
  document.getElementById('optYes').classList.toggle('selected', yes === true);
  document.getElementById('optNo').classList.toggle('selected', yes === false);
}
async function confirmRsvp() {
  const name = document.getElementById('rsvpName').value.trim();
  const el = document.getElementById('rsvpStatus');
  const button = document.querySelector('.rsvp-confirm');

  if (!name) {
    el.textContent = 'من فضلك اكتب اسمك أولاً';
    return;
  }

  if (rsvpChoice === null) {
    el.textContent = 'من فضلك اختر هل هتحضر ولا لأ';
    return;
  }

  button.disabled = true;
  button.textContent = 'جاري التسجيل...';

  const { error } = await supabaseClient
    .from('rsvps')
    .insert({
      name: name,
      attending: rsvpChoice
    });

  button.disabled = false;
  button.textContent = 'تأكيد';

  if (error) {
    console.error('RSVP Error:', error);

    el.textContent = 'حصل خطأ، حاول مرة تانية ❤️';
    return;
  }

  el.textContent = rsvpChoice
    ? `شكرًا يا ${name}، تم تسجيل حضوركم بفرح 🙏`
    : `شكرًا يا ${name} لإخبارنا، هتكونوا معانا بالقلب 🌿`;

  document.getElementById('rsvpName').value = '';

  rsvpChoice = null;

  document.getElementById('optYes').classList.remove('selected');
  document.getElementById('optNo').classList.remove('selected');
}

// Guestbook (in-memory, per session)
async function addGreeting() {
  const nameInput = document.getElementById('gbName');
  const msgInput = document.getElementById('gbMsg');
  const button = document.querySelector('.gb-submit');

  const name = nameInput.value.trim();
  const message = msgInput.value.trim();

  if (!name || !message) {
    return;
  }

  button.disabled = true;
  button.textContent = 'جاري الإرسال...';

  const { error } = await supabaseClient
    .from('greetings')
    .insert({
      name: name,
      message: message
    });

  button.disabled = false;
  button.textContent = 'إرسال التهنئة';

  if (error) {
    console.error('Greeting Error:', error);

    alert('حصل خطأ أثناء إرسال التهنئة، حاول مرة تانية ❤️');
    return;
  }

  nameInput.value = '';
  msgInput.value = '';

  await loadGreetings();
}

async function loadGreetings() {
  const list = document.getElementById('gbList');

  list.innerHTML = `
    <div class="gb-empty">
      جاري تحميل التهاني... 🌿
    </div>
  `;

  const { data, error } = await supabaseClient
    .from('greetings')
    .select('id, name, message, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Load Greetings Error:', error);

    list.innerHTML = `
      <div class="gb-empty">
        تعذر تحميل التهاني حاليًا ❤️
      </div>
    `;

    return;
  }

  if (!data || data.length === 0) {
    list.innerHTML = `
      <div class="gb-empty">
        كن أول من يكتب تهنئة 🌿
      </div>
    `;

    return;
  }

  list.innerHTML = data.map(greeting => `
    <div class="gb-note">
      <div class="gb-name">
        ${escapeHtml(greeting.name)}
      </div>

      <div class="gb-msg">
        ${escapeHtml(greeting.message)}
      </div>
    </div>
  `).join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

loadGreetings();
