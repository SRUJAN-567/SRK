const Message = require('../models/Message');
const Chat = require('../models/Chat');

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join a specific chat room
    socket.on('join_chat', (chatId) => {
      socket.join(chatId);
      console.log(`User ${socket.id} joined chat: ${chatId}`);
    });

    // Handle sending message
    socket.on('send_message', async (data) => {
      const { chatId, senderId, content } = data;

      try {
        // Save message to database
        const message = await Message.create({
          chat: chatId,
          sender: senderId,
          content: content
        });

        // Update last message in chat
        await Chat.findByIdAndUpdate(chatId, { lastMessage: message._id });

        // Populate sender info for frontend
        const populatedMessage = await message.populate('sender', 'fullName profilePhoto');

        // Broadcast to everyone in the room
        io.to(chatId).emit('receive_message', populatedMessage);
      } catch (error) {
        console.error('Error saving message:', error);
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};
