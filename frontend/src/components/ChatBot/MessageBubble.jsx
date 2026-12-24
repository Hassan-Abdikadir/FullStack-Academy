import React from 'react';
import { User, Bot } from 'lucide-react';
import { motion } from 'framer-motion';

export const MessageBubble = ({ text, isBot }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-start gap-3 max-w-[85%] ${isBot ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
    >
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isBot ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
        {isBot ? <Bot size={16} /> : <User size={16} />}
      </div>
      <div className={`p-3 rounded-2xl text-sm shadow-sm ${
        isBot 
          ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-700 rounded-tl-none' 
          : 'bg-indigo-600 text-white rounded-tr-none'
      }`}>
        {text}
      </div>
    </motion.div>
  );
};
