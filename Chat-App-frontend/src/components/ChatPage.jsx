import React, { useState, useEffect, useRef } from 'react';
import { MdAttachFile, MdSend } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';
import useChatContext from '../context/ChatContext.jsx';
import { useNavigate } from 'react-router';
import { baseURL } from '../config/AxiosHelper.js';
import { toast } from 'react-hot-toast';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';

const ChatPage = () => {
  const { roomId, currentUser, connected } = useChatContext();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const inputRef = useRef(null);
  const chatBoxRef = useRef(null);
  const [stompClient, setStompClient] = useState(null);

  // Redirect if not connected
  useEffect(() => {
    if (!connected) {
      navigate('/');
    }
  }, [connected, roomId, currentUser, navigate]);

  // Load previous messages (if API available)
  useEffect(() => {
    async function loadMessages() {
      try {
        const messages = await getMessages(roomId);
        setMessages(messages);
      } catch (error) {
        console.error('Failed to load messages:', error);
      }
    }
    // Uncomment when getMessages function is implemented
    // loadMessages();
  }, [roomId]);


  useEffect(()=>{
    if(chatBoxRef.current){
      chatBoxRef.current.scroll({
        top:chatBoxRef.current.scrollHeight,
        behavior:'smooth'
      });
    }
  },[messages]);

  // WebSocket connection + subscription
  useEffect(() => {
    if (!roomId) return;
    let client = null;

    const connectWebSocket = () => {
      const sock = new SockJS(`${baseURL}/chat`);
      client = Stomp.over(sock);

      client.connect({}, () => {
        setStompClient(client);
        toast.success('Connected to chat');

        client.subscribe(`/topic/room/${roomId}`, (message) => {
          const newMessage = JSON.parse(message.body);
          setMessages((prev) => [...prev, newMessage]);
        });
      });
    };

    connectWebSocket();

    return () => {
      if (client && client.connected) {
        client.disconnect(() => {
          console.log('WebSocket disconnected');
        });
      }
    };
  }, [roomId]);

  // Send message
  const sendMessage = () => {
    if (stompClient && connected && input.trim()) {
      const message = {
        sender: currentUser,
        content: input,
        roomId: roomId,
      };
      stompClient.send(`/app/sendMessage/${roomId}`, {}, JSON.stringify(message));
      setInput('');
    }
  };

  // Scroll to bottom when new message arrives
  useEffect(() => {
    const chatBox = document.getElementById('chatBox');
    if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
  }, [messages]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 to-gray-800 dark">
      {/* Header */}
      <header
        className="sticky top-0 z-20 flex justify-between items-center px-6 h-20 bg-white/10 backdrop-blur-md border-b border-pink-600 shadow-lg"
        style={{
          borderRadius: '0 0 30px 30px',
          boxShadow: '0 0 16px 4px rgba(236, 72, 153, 0.5)',
          border: '2px solid rgba(236,72,153,0.4)',
        }}
      >
        <div className="flex items-center gap-4">
          <span className="font-bold text-lg tracking-wider text-pink-200 drop-shadow-glow">
            Room ID: <span className="text-white">{roomId}</span>
          </span>
        </div>
        <div className="font-semibold text-lg text-white/90 tracking-wide">
          User: <span className="text-green-200 px-2">{currentUser}</span>
        </div>
        <button
          className="px-5 py-3 rounded-full font-extrabold bg-gradient-to-r from-red-500 to-pink-500 text-white shadow hover:shadow-pink-400 transition
          hover:from-pink-500 hover:to-red-500 hover:scale-105"
          style={{
            boxShadow: '0 0 10px 2px rgba(236,72,153,0.55)',
            border: 'none',
          }}
        >
          Leave Room
        </button>
      </header>

      {/* Chat Area */}
      <main
        ref={chatBoxRef}
        id="chatBox"
        className="flex-1 w-full max-w-3xl mx-auto py-4 px-3 md:px-8 overflow-y-auto transition-all"
        style={{ marginBottom: '100px', minHeight: '60vh' }}
      >
        <AnimatePresence>
          {messages.map((message, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: message.sender === currentUser ? 50 : -50, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: message.sender === currentUser ? 50 : -50, scale: 0.95 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className={`flex mb-1 ${
                message.sender === currentUser ? 'justify-end' : 'justify-start'
              } w-full`}
            >
              <div
                className={`flex gap-2 items-end px-2 py-1 rounded-xl 
                ${
                  message.sender === currentUser
                    ? 'bg-gradient-to-br from-green-500 to-teal-400 border-2 border-teal-300 shadow-teal-600'
                    : 'bg-gradient-to-br from-indigo-500 to-slate-600 border border-indigo-400 shadow-indigo-800'
                } 
                ${
                  message.sender === currentUser ? 'hover:scale-105' : 'hover:scale-102'
                } transition-transform duration-150 shadow-lg max-w-xs w-fit`}
                style={{
                  boxShadow:
                    message.sender === currentUser
                      ? '0 0 16px 2px rgba(20,184,166,0.29)'
                      : '0 0 12px 1px rgba(99,102,241,0.22)',
                  border:
                    message.sender === currentUser
                      ? '2px solid rgba(95,234,192,0.6)'
                      : '1px solid rgba(99,102,241,0.4)',
                }}
              >
                <img
                  src={`https://avatar.iran.liara.run/public/${idx + 28}`}
                  alt="avatar"
                  className="h-10 w-10 rounded-full object-cover border-2 border-white/30 shadow"
                />
                <div>
                  <div className="font-bold text-white text-sm">{message.sender}</div>
                  <div className="text-gray-100 font-normal text-base break-words">
                    {message.content}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </main>

      {/* Input Section */}
      <div
        className="fixed bottom-0 left-0 w-full py-4 flex justify-center items-center z-20 px-2 md:px-0"
        style={{ pointerEvents: 'auto' }}
      >
        <div className="w-full max-w-3xl mx-auto flex flex-col md:flex-row md:items-center gap-2 bg-white/20 backdrop-blur-lg shadow-xl rounded-full border-2 border-teal-400/30 px-4 py-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 rounded-full px-3 py-3 text-lg bg-transparent text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-green-300 transition-all"
          />
          <button
            type="button"
            className="h-12 w-12 flex justify-center items-center rounded-full bg-gradient-to-br from-pink-500 to-purple-400 shadow-md
            hover:scale-105 focus:outline-none transition-all duration-200"
          >
            <MdAttachFile size={26} className="text-white" />
          </button>
          <button
            type="button"
            onClick={sendMessage}
            className="h-12 w-12 flex justify-center items-center rounded-full bg-gradient-to-r from-green-500 to-teal-400 shadow-md
            hover:scale-110 animate-pulse hover:animate-none focus:outline-none transition-all duration-200"
          >
            <MdSend size={26} className="text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
