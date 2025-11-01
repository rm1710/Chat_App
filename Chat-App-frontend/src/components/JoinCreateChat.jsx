import React, { useState } from 'react';
import { motion } from 'framer-motion';
import chatIcon from '../assets/chat.png';
import { toast } from 'react-hot-toast';
import { createRoomapi, joinChatApi } from '../services/RoomServices';
import { useNavigate } from 'react-router';
import useChatContext from '../context/ChatContext';

export const JoinCreateChat = () => {
  const [detail, setDetail] = useState({
    roomId: '',
    userName: '',
  });

  const {
    setRoomId,
    setCurrentUser,
    setConnected,
  } = useChatContext();

  const navigate = useNavigate();

  // Handle input changes
  function handleFormInputChange(event) {
    setDetail({
      ...detail,
      [event.target.name]: event.target.value,
    });
  }

  // Validate form inputs
  function validateForm() {
    if (detail.roomId.trim() === '' || detail.userName.trim() === '') {
      toast.error('Please fill all fields.');
      return false;
    }
    return true;
  }

  // Join existing chat room
  async function joinChat() {
    if (!validateForm()) return;

    try {
      const room = await joinChatApi(detail.roomId);
      toast.success('Joined room successfully!');
      setCurrentUser(detail.userName);
      setRoomId(room.roomId);
      setConnected(true);
      navigate('/chat');
    } catch (error) {
      if (error.status === 404) {
        toast.error('Room not found. Please check Room ID.');
      } else {
        toast.error('Error joining room.');
      }
      console.error(error);
    }
  }

  // Create new chat room
  async function createRoom() {
    if (!validateForm()) return;

    try {
      const response = await createRoomapi(detail.roomId);
      toast.success('Room created successfully!');
      setCurrentUser(detail.userName);
      setRoomId(response.roomId);
      setConnected(true);
      navigate('/chat');
    } catch (error) {
      console.error(error);
      if (error.status === 400) {
        toast.error('Room already exists. Try another Room ID.');
      } else {
        toast.error('Error creating room.');
      }
    }
  }

  return (
    <div
      className="
        min-h-screen w-full flex items-center justify-center
        bg-gradient-to-br from-blue-400 via-purple-300 to-pink-200
        dark:from-gray-900 dark:via-gray-800 dark:to-blue-900
        relative
      "
    >
      {/* Animated background blur */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ duration: 1 }}
        className="absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 20% 40%, #c3a3f7 0%, transparent 70%), radial-gradient(circle at 80% 70%, #89f7fe 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="
          relative z-10 p-8 w-full max-w-md flex flex-col gap-6
          rounded-3xl
          dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800
          bg-white/60 backdrop-blur-xl shadow-lg
          border border-white/20 dark:border-gray-600
        "
      >
        {/* Chat icon */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 80, delay: 0.4 }}
        >
          <img
            src={chatIcon}
            alt="chat-icon"
            className="w-16 h-16 mx-auto drop-shadow-lg"
          />
        </motion.div>

        <h1 className="text-[2rem] font-bold text-center tracking-tight dark:text-white text-gray-800">
          Join or Create a Chat Room
        </h1>

        {/* Name input */}
        <div>
          <label
            htmlFor="name"
            className="block text-base font-semibold mb-2 dark:text-gray-200 text-gray-700"
          >
            Your Name
          </label>
          <input
            onChange={handleFormInputChange}
            value={detail.userName}
            type="text"
            id="name"
            name="userName"
            placeholder="Enter your name"
            className="
              w-full px-4 py-3 rounded-full
              dark:bg-gray-800/70 bg-white/80
              shadow-md border dark:border-gray-700 border-gray-300
              focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-purple-800
              transition
              placeholder-gray-400 dark:placeholder-gray-500
              backdrop-blur-sm
            "
          />
        </div>

        {/* Room ID input */}
        <div>
          <label
            htmlFor="roomId"
            className="block text-base font-semibold mb-2 dark:text-gray-200 text-gray-700"
          >
            Room ID / New Room ID
          </label>
          <input
            onChange={handleFormInputChange}
            value={detail.roomId}
            type="text"
            id="roomId"
            name="roomId"
            placeholder="Enter room ID"
            className="
              w-full px-4 py-3 rounded-full
              dark:bg-gray-800/70 bg-white/80
              shadow-md border dark:border-gray-700 border-gray-300
              focus:outline-none focus:ring-2 focus:ring-pink-400 dark:focus:ring-blue-800
              transition
              placeholder-gray-400 dark:placeholder-gray-500
              backdrop-blur-sm
            "
          />
        </div>

        {/* Buttons */}
        <div className="flex w-full gap-5 mt-4">
          {/* Join Room */}
          <motion.div
            whileHover={{ scale: 1.06, boxShadow: '0 4px 24px rgba(59,130,246,.32)' }}
            whileTap={{ scale: 0.97 }}
            className="w-1/2"
          >
            <button
              onClick={joinChat}
              className="
                w-full px-4 py-3 rounded-full font-bold
                text-white bg-gradient-to-r from-blue-600 via-blue-500 to-purple-500
                hover:from-blue-700 hover:via-blue-600 hover:to-purple-600
                shadow-lg
                transition
              "
            >
              Join Room
            </button>
          </motion.div>

          {/* Create Room */}
          <motion.div
            whileHover={{ scale: 1.06, boxShadow: '0 4px 24px rgba(255,91,112,.32)' }}
            whileTap={{ scale: 0.97 }}
            className="w-1/2"
          >
            <button
              onClick={createRoom}
              className="
                w-full px-4 py-3 rounded-full font-bold
                text-white bg-gradient-to-r from-pink-500 via-orange-400 to-yellow-500
                hover:from-pink-600 hover:via-orange-500 hover:to-yellow-600
                shadow-lg
                transition
              "
            >
              Create Room
            </button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default JoinCreateChat;