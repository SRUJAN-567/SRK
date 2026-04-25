let socket;
let currentChatId = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!window.location.pathname.endsWith('chat.html')) return;

  // Initialize Socket.io
  socket = io('http://localhost:5000');

  socket.on('connect', () => {
    console.log('Connected to socket server');
  });

  socket.on('receive_message', (message) => {
    if (message.chat === currentChatId) {
      appendMessage(message);
      scrollToBottom();
    }
    // Update chat list if needed (e.g. bolding new message)
    loadChatList();
  });

  loadChatList();

  // Send message handler
  document.getElementById('sendMsgBtn').addEventListener('click', sendMessage);
  document.getElementById('messageInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
});

async function loadChatList() {
  try {
    const chats = await apiCall('/chats');
    const chatList = document.getElementById('chatList');
    
    if (chats.length === 0) {
      chatList.innerHTML = '<p style="padding: 1rem; color: var(--text-muted); text-align: center;">No active chats</p>';
      return;
    }

    chatList.innerHTML = chats.map(chat => {
      // Find the other participant
      const otherUser = chat.participants.find(p => p._id !== currentUser.id);
      const lastMsgText = chat.lastMessage ? chat.lastMessage.content : 'No messages yet';
      
      return `
        <div class="chat-item ${chat._id === currentChatId ? 'active' : ''}" onclick="openChat('${chat._id}', '${otherUser.fullName}', '${chat.item.name}')">
          <div class="chat-item-title">${otherUser.fullName}</div>
          <div class="chat-item-preview">
            <span style="font-size: 0.7rem; background: #e5e7eb; padding: 2px 4px; border-radius: 4px; margin-right: 4px;">${chat.item.name}</span>
            ${lastMsgText}
          </div>
        </div>
      `;
    }).join('');
  } catch (error) {
    console.error('Failed to load chats:', error);
  }
}

async function openChat(chatId, otherUserName, itemName) {
  currentChatId = chatId;
  
  // Update UI
  document.getElementById('chatPlaceholder').style.display = 'none';
  document.getElementById('chatWindow').style.display = 'flex';
  document.getElementById('chatWindowHeader').innerHTML = `
    <div>${otherUserName}</div>
    <div style="font-size: 0.8rem; color: var(--text-muted); font-weight: 400;">Regarding: ${itemName}</div>
  `;

  // Join socket room
  socket.emit('join_chat', chatId);

  // Load messages
  try {
    const messages = await apiCall(`/chats/${chatId}/messages`);
    const messagesContainer = document.getElementById('chatMessages');
    
    messagesContainer.innerHTML = '';
    messages.forEach(msg => appendMessage(msg));
    scrollToBottom();
    
    // Highlight active chat in list
    document.querySelectorAll('.chat-item').forEach(item => item.classList.remove('active'));
    event.currentTarget.classList.add('active');
  } catch (error) {
    console.error('Failed to load messages:', error);
  }
}

function appendMessage(message) {
  const isSent = message.sender._id === currentUser.id;
  const messagesContainer = document.getElementById('chatMessages');
  
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${isSent ? 'sent' : 'received'}`;
  
  msgDiv.innerHTML = `
    ${!isSent ? `<div class="message-sender">${message.sender.fullName}</div>` : ''}
    <div>${message.content}</div>
    <div style="font-size: 0.65rem; text-align: right; margin-top: 4px; opacity: 0.7;">
      ${new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </div>
  `;
  
  messagesContainer.appendChild(msgDiv);
}

function scrollToBottom() {
  const messagesContainer = document.getElementById('chatMessages');
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function sendMessage() {
  const input = document.getElementById('messageInput');
  const content = input.value.trim();
  
  if (!content || !currentChatId) return;

  socket.emit('send_message', {
    chatId: currentChatId,
    senderId: currentUser.id,
    content: content
  });

  input.value = '';
}
