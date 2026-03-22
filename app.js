const STORAGE_KEYS = {
  checklist: 'hernando-ready-checklist',
  notes: 'hernando-ready-notes',
};

const actionItems = [
  {
    title: 'Sheriff alerts',
    description: 'Sign up for CodeRED notifications from the Hernando County Sheriff’s Office.',
    href: 'https://www.hernandosheriff.org/CodeRed.aspx',
    icon: '📣',
  },
  {
    title: 'Community bulletins',
    description: 'Read official community alerts and safety bulletins from HCSO.',
    href: 'https://www.hernandosheriff.org/applications/communityalertbulletins/',
    icon: '🛡️',
  },
  {
    title: 'Emergency management',
    description: 'Open county emergency management resources, updates, and declarations.',
    href: 'https://www.hernandocounty.us/public-safety/emergency-management/',
    icon: '🌪️',
  },
  {
    title: 'Preparedness guide',
    description: 'Review the county’s planning guidance and storm-readiness resources.',
    href: 'https://www.hernandocounty.us/public-safety/emergency-management/emergency-preparedness/',
    icon: '🎒',
  },
];

const checklistItems = [
  'Photo identification',
  '7 days of medications',
  'Phone charger + battery pack',
  'Flashlight and batteries',
  'Water and non-perishable snacks',
  'Printed emergency contacts',
  'Pet supplies or carrier',
  'Family meetup plan',
];

const actionGrid = document.getElementById('actionGrid');
const checklistContainer = document.getElementById('checklist');
const resetChecklistButton = document.getElementById('resetChecklist');
const noteForm = document.getElementById('noteForm');
const noteInput = document.getElementById('noteInput');
const notesList = document.getElementById('notesList');
const liveClock = document.getElementById('liveClock');

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function renderActions() {
  actionGrid.innerHTML = actionItems
    .map(
      ({ title, description, href, icon }) => `
        <a class="action-link" href="${href}" target="_blank" rel="noreferrer">
          <div>
            <strong>${icon} ${title}</strong>
            <small>${description}</small>
          </div>
          <span aria-hidden="true">↗</span>
        </a>
      `,
    )
    .join('');
}

function renderChecklist() {
  const checkedItems = readStorage(STORAGE_KEYS.checklist, []);

  checklistContainer.innerHTML = checklistItems
    .map((label, index) => {
      const checked = checkedItems.includes(index);
      return `
        <label class="check-item ${checked ? 'checked' : ''}">
          <input type="checkbox" data-index="${index}" ${checked ? 'checked' : ''} />
          <span>${label}</span>
        </label>
      `;
    })
    .join('');

  checklistContainer.querySelectorAll('input[type="checkbox"]').forEach((input) => {
    input.addEventListener('change', (event) => {
      const index = Number(event.target.dataset.index);
      const selected = new Set(readStorage(STORAGE_KEYS.checklist, []));

      if (event.target.checked) {
        selected.add(index);
      } else {
        selected.delete(index);
      }

      writeStorage(STORAGE_KEYS.checklist, [...selected]);
      renderChecklist();
    });
  });
}

function formatDate(isoString) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(isoString));
}

function renderNotes() {
  const notes = readStorage(STORAGE_KEYS.notes, []);

  if (!notes.length) {
    notesList.innerHTML = '<p class="notes-empty">No saved notes yet. Add one for routes, reminders, or your family plan.</p>';
    return;
  }

  notesList.innerHTML = notes
    .map(
      ({ id, text, createdAt }) => `
        <article class="note-card">
          <p>${text}</p>
          <div class="note-meta">Saved ${formatDate(createdAt)}</div>
          <button class="note-delete" type="button" data-id="${id}">Delete</button>
        </article>
      `,
    )
    .join('');

  notesList.querySelectorAll('.note-delete').forEach((button) => {
    button.addEventListener('click', () => {
      const notesAfterDelete = readStorage(STORAGE_KEYS.notes, []).filter(
        (note) => note.id !== button.dataset.id,
      );
      writeStorage(STORAGE_KEYS.notes, notesAfterDelete);
      renderNotes();
    });
  });
}

function updateClock() {
  liveClock.textContent = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date());
}

resetChecklistButton.addEventListener('click', () => {
  writeStorage(STORAGE_KEYS.checklist, []);
  renderChecklist();
});

noteForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = noteInput.value.trim();

  if (!value) {
    return;
  }

  const notes = readStorage(STORAGE_KEYS.notes, []);
  notes.unshift({
    id: crypto.randomUUID(),
    text: value,
    createdAt: new Date().toISOString(),
  });

  writeStorage(STORAGE_KEYS.notes, notes.slice(0, 8));
  noteInput.value = '';
  renderNotes();
});

renderActions();
renderChecklist();
renderNotes();
updateClock();
setInterval(updateClock, 30000);
