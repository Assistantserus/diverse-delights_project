"use client";
import 'dotenv/config';
import { useState, useRef, useEffect } from "react";
import { FaRobot } from "react-icons/fa";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";

export default function VeeBot() {
  const { data: session, status } = useSession();
  const username = session?.user?.firstName || "Guest";

  const URL = process.env.NEXT_PUBLIC_BASE_URL;
  const validPages = ["/", "about-us", "cart", "contact-us", "orders", "privacy-policy", "products", "profile", "reset-password", "sign-in", "sign-up", "terms-of-service", "wishlist"];
  const commands = [
    "vee bot [Information about Vee-Bot 🤖]",
    "vee website [Information about the website 🌐]",
    "vee page [xyz] [Link to page XYZ 🔗]",
    "vee admins [Information about the admins 👥]",
    "vee me [Your name 🧑]",
  ];

  const getGreetingMessage = () => `Hi, ${username}! 😊 I’m Vee-Bot.<br /><br />
    Here are some commands associated with tasks that I can perform:<br /><br />
    1. ${commands[0]}<br />
    2. ${commands[1]}<br />
    3. ${commands[2]}<br />
    4. ${commands[3]}<br />
    5. ${commands[4]}<br /><br />
    You can type any command to get started! 😄
  `;

  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const chatHistoryRef = useRef(null);

  const toggleChatbox = () => setIsOpen((prev) => !prev);

  const handleMessageChange = (e) => setMessage(e.target.value);

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    const newMessage = { text: message, sender: "user" };
    setChatHistory((prev) => [...prev, newMessage]);
    setMessage("");

    setIsBotTyping(true);

    try {
      let responseMessage = "";

      if (message.toLowerCase() === "vee bot") {
        responseMessage = "I am Vee-Bot, your friendly assistant at Diverse Delights! 🤖";
      } else if (message.toLowerCase() === "vee website") {
        responseMessage = "Diverse Delights: Your one-stop shop for all things delightful. An E-Commerce web-application designed to give you easy access to our products and services. You can browse and shop here! 🌐";
      } else if (message.toLowerCase().startsWith("vee page")) {
        const pageName = message.split(" ")[2];
        if (validPages.includes(pageName.toLowerCase())) {
          responseMessage = `Here’s the link to the ${pageName} page 🔗: <a href="${URL}/${pageName}" class="text-[#335c67] underline">${pageName}</a>`;
        } else {
          responseMessage = `The page "${pageName}" doesn't exist.<br /><br />
          These are the available pages:<br /><br />
          <a href="${URL}/" class="text-[#335c67] underline">/</a><br />
          <a href="${URL}/about-us" class="text-[#335c67] underline">about-us</a><br />
          <a href="${URL}/cart" class="text-[#335c67] underline">cart</a><br />
          <a href="${URL}/contact-us" class="text-[#335c67] underline">contact-us</a><br />
          <a href="${URL}/orders" class="text-[#335c67] underline">orders</a><br />
          <a href="${URL}/privacy-policy" class="text-[#335c67] underline">privacy-policy</a><br />
          <a href="${URL}/products" class="text-[#335c67] underline">products</a><br />
          <a href="${URL}/profile" class="text-[#335c67] underline">profile</a><br />
          <a href="${URL}/reset-password" class="text-[#335c67] underline">reset-password</a><br />
          <a href="${URL}/sign-in" class="text-[#335c67] underline">sign-in</a><br />
          <a href="${URL}/sign-up" class="text-[#335c67] underline">sign-up</a><br />
          <a href="${URL}/terms-of-service" class="text-[#335c67] underline">terms-of-service</a><br />
          <a href="${URL}/wishlist" class="text-[#335c67] underline">wishlist</a>`;
        }
      } else if (message.toLowerCase() === "vee admins") {
        responseMessage = "The admins are responsible for managing the site. They ensure everything runs smoothly. 👥<br /><br />Ms. K. Janvee Rao<br />Ms. Sneha Parween<br />Mr. Avinash Kumar Nonia<br />Mr. Afridi Khan<br />Mr. Irfan Ahmad";
      } else if (message.toLowerCase() === "vee me") {
        responseMessage = `Your name is ${username}. 🧑`;
      } else {
        responseMessage = `Sorry, I didn't understand that. Please try one of the following commands:<br /><br />1. ${commands[0]}<br />2. ${commands[1]}<br />3. ${commands[2]}<br />4. ${commands[3]}<br />5. ${commands[4]}`;
      }

      const botMessage = { text: responseMessage, sender: "bot" };

      setIsBotTyping(false);
      setChatHistory((prev) => [...prev, botMessage]);
    } catch (error) {
      setIsBotTyping(false);
      setChatHistory((prev) => [
        ...prev,
        {
          text: "Oops! Something went wrong. Please try again. 😔",
          sender: "bot",
        },
      ]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSendMessage();
  };

  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [chatHistory]);

  useEffect(() => {
    if (status === "authenticated") {
      setChatHistory([{ text: getGreetingMessage(), sender: "bot" }]);
    } else {
      setChatHistory([{ text: getGreetingMessage(), sender: "bot" }]);
    }
  }, [status, username]);

  return (
    <div>
      <button
        onClick={toggleChatbox}
        aria-label="Toggle Vee-Bot chatbox"
        className="fixed bottom-5 right-5 p-3 bg-black rounded-full text-white shadow-lg hover:scale-110 transition-transform border-2 border-accent"
      >
        <FaRobot className="text-3xl" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="fixed bottom-28 right-5 w-80 h-96 flex flex-col shadow-lg rounded-lg pointer-events-auto bg-transparent"
          >
            <div className="flex justify-between items-center bg-black text-white px-4 py-2 mb-5 rounded-t-lg border border-accent">
              <h3 className="font-bold">Vee-Bot</h3>
            </div>

            <div
              ref={chatHistoryRef}
              className="flex-grow overflow-y-auto p-4 mb-5 space-y-3 bg-transparent text-black"
            >
              {chatHistory.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`p-3 rounded-lg text-sm max-w-[75%] break-words ${msg.sender === "user" ? "bg-blue-200" : "bg-pink-200"} border border-accent`}
                  >
                    <span className="block font-bold text-xs mb-1">
                      {msg.sender === "user" ? username : "Vee-Bot"}
                    </span>
                    <p dangerouslySetInnerHTML={{ __html: msg.text }} />
                  </div>
                </div>
              ))}
              {isBotTyping && (
                <div className="flex justify-start">
                  <div className="p-3 rounded-lg text-sm max-w-[75%] break-words bg-pink-200 border border-accent">
                    <span className="block font-bold text-xs mb-1">Vee-Bot</span>
                    <p className="italic">Typing...</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center p-3 bg-gray-100 border-t rounded-b-lg border border-accent">
              <input
                type="text"
                value={message}
                onChange={handleMessageChange}
                onKeyPress={handleKeyPress}
                placeholder="Type a command..."
                className="flex-grow p-2 border border-accent rounded-md focus:outline-none text-black"
              />
              <button
                onClick={handleSendMessage}
                className="ml-2 px-4 py-2 bg-black text-white rounded-md hover:bg-gray-900 border-2 border-accent"
              >
                Send
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
