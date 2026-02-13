let chats = JSON.parse(localStorage.getItem('chats')) || [
  { id: 1, name: "⭐ Избранное", messages: [] }
];

let contacts = JSON.parse(localStorage.getItem('contacts')) || [];

let currentChat = null;

const screens = {
  chat: document.getElementById("chatScreen"),
  contacts: document.getElementById("contactsScreen"),
  settings: document.getElementById("settingsScreen"),
  profile: document.getElementById("profileScreen"),
  dialog: document.getElementById("dialogScreen")
};

const chatList = document.getElementById("chatList");
const messages = document.getElementById("messages");
const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const chatTitle = document.getElementById("chatTitle");
const contactsList = document.getElementById("contactsList");
const recordBtn = document.getElementById("recordBtn");

let mediaRecorder;
let audioChunks = [];

function save() {
  localStorage.setItem("chats", JSON.stringify(chats));
}

function saveContacts() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function switchScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

function showChats() {
  switchScreen("chat");
}

function renderChats() {
  chatList.innerHTML = "";
  chats.forEach(chat => {
    const div = document.createElement("div");
    div.className = "chat-item";
    div.innerText = chat.name;
    div.onclick = () => openChat(chat.id);
    chatList.appendChild(div);
  });
}

function openChat(id) {
  currentChat = chats.find(c => c.id === id);
  chatTitle.innerText = currentChat.name;
  renderMessages();
  switchScreen("dialog");
}

function renderMessages() {
  messages.innerHTML = "";
  currentChat.messages.forEach(m => {
    const div = document.createElement("div");
    div.className = "message me";

    if (m.type === "audio") {
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.src = m.data;
      div.appendChild(audio);
    } else {
      div.innerText = m.text;
    }

    messages.appendChild(div);
  });

  messages.scrollTop = messages.scrollHeight;
}

sendBtn.onclick = () => {
  if (!input.value || !currentChat) return;

  currentChat.messages.push({
    type: "text",
    text: input.value
  });

  input.value = "";
  save();
  renderMessages();
};

async function toggleRecord() {
  if (!mediaRecorder || mediaRecorder.state === "inactive") {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.ondataavailable = e => audioChunks.push(e.data);

    mediaRecorder.onstop = () => {
      const blob = new Blob(audioChunks, { type: "audio/webm" });
      const reader = new FileReader();

      reader.onload = () => {
        currentChat.messages.push({
          type: "audio",
          data: reader.result
        });

        save();
        renderMessages();
      };

      reader.readAsDataURL(blob);
    };

    mediaRecorder.start();
    recordBtn.textContent = "⏹";
  } else {
    mediaRecorder.stop();
    recordBtn.textContent = "🎤";
  }
}

recordBtn.onclick = toggleRecord;

function renderContacts() {
  contactsList.innerHTML = "";
  contacts.forEach(c => {
    const div = document.createElement("div");
    div.className = "chat-item";
    div.innerHTML = `<b>${c.name}</b><br><small>${c.phone}</small>`;
    div.onclick = () => openContactChat(c);
    contactsList.appendChild(div);
  });
}

function addContact() {
  const name = prompt("Имя:");
  const phone = prompt("Номер:");
  if (!name || !phone) return;

  contacts.push({ id: Date.now(), name, phone });
  saveContacts();
  renderContacts();
}

function openContactChat(contact) {
  let chat = chats.find(c => c.contactId === contact.id);

  if (!chat) {
    chat = {
      id: Date.now(),
      name: contact.name,
      contactId: contact.id,
      messages: []
    };
    chats.push(chat);
    save();
    renderChats();
  }

  openChat(chat.id);
}

function setTheme(t) {
  document.body.style.background = t === "light" ? "#f8fafc" : "#0f172a";
}

function changeAvatar(e) {
  const r = new FileReader();
  r.onload = () => {
    avatar.src = r.result;
    localStorage.setItem("avatar", r.result);
  };
  r.readAsDataURL(e.target.files[0]);
}

function saveProfile() {
  localStorage.setItem("name", nameInput.value);
}

avatar.src = localStorage.getItem("avatar") || "";
nameInput.value = localStorage.getItem("name") || "";

renderChats();
renderContacts();
showChats();
function setFont(size) {
  document.body.style.fontSize = size + "px";
  localStorage.setItem("fontSize", size);
}

function toggleAnim(v) {
  document.body.style.transition = v ? "0.3s" : "0s";
  localStorage.setItem("anim", v);
}

function clearCache() {
  if (confirm("Очистить все данные?")) {
    localStorage.clear();
    location.reload();
  }
}
document.body.style.fontSize = (localStorage.getItem("fontSize") || 16) + "px";

