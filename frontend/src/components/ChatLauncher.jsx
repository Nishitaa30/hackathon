// floating chat bubble
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ChatWindow from "./ChatWindow.jsx";

export default function ChatLauncher() {
  const [open, setOpen] = useState(false);

  
  useEffect(() => {
    window.__openChat = () => setOpen(true);
    return () => {
      delete window.__openChat;
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 200, damping: 22 }}
            className="fixed bottom-24 right-5 z-40 h-[min(720px,85vh)] w-[min(96vw,460px)]"
          >
            <ChatWindow />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="btn-glow fixed bottom-5 right-5 z-40 flex h-16 w-16 items-center justify-center rounded-full text-2xl text-white"
        title={open ? "Close chat" : "Chat with August Assist"}
      >
        {!open && (
          <span className="absolute inset-0 animate-ping rounded-full bg-august-crimson opacity-30" />
        )}
        {open ? (
          <span className="relative">✕</span>
        ) : (
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white p-1.5">
            <img
              src="/logos/augustinnovate.svg"
              alt="Chat"
              className="h-full w-full object-contain"
            />
          </span>
        )}
      </motion.button>
    </>
  );
}
