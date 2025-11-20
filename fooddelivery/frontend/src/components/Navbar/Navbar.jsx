import React, { useContext, useState, useEffect } from "react";
import "./Navbar.css";
import { assets } from "../../assets/frontend_assets/assets";
import { Link, useNavigate } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";

const Navbar = ({ setShowLogin }) => {
  const [menu, setMenu] = useState("home");
  const { getTotalCartAmount, token, setToken } = useContext(StoreContext);
  const navigate = useNavigate();

  // New state for search/chat interface and placeholder text
  const [searchChatOpen, setSearchChatOpen] = useState(false);
  const [placeholder, setPlaceholder] = useState("enter your fav food");

  // New states for chat messages and input text
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");

  // Toggle placeholder text every 3 seconds when chat is open
  useEffect(() => {
    if (searchChatOpen) {
      const interval = setInterval(() => {
        setPlaceholder((prev) =>
          prev === "enter your fav food"
            ? "how you are feeling today?"
            : "enter your fav food"
        );
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [searchChatOpen]);

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    toast.success("Logout Successfully");
    navigate("/");
  };

  const handleSendMessage = () => {
    if (chatInput.trim() === "") return;
  
    const userMsg = { sender: "user", text: chatInput };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
  
    // Send user input to the local backend
    fetch("http://localhost:8000/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ user_input: chatInput }),
    })
      .then((res) => res.json())
      .then((data) => {
        const botMsg = { sender: "bot", text: data.response }; // Ensure response is directly accessed
        setChatMessages((prev) => [...prev, botMsg]);
      })
      .catch((err) => {
        const botMsg = {
          sender: "bot",
          text: "Sorry, I couldn't fetch a reply.",
        };
        setChatMessages((prev) => [...prev, botMsg]);
      });
  };
  

  return (
    <>
      <div className="navbar" style={{ padding: "10px", position: "relative" }}>
        <Link to="/">
          <img src={assets.logo} alt="" className="logo" />
        </Link>
        <ul className="navbar-menu">
          <Link
            to="/"
            onClick={() => setMenu("home")}
            className={menu === "home" ? "active" : ""}
          >
            home
          </Link>
          <a
            href="#explore-menu"
            onClick={() => setMenu("menu")}
            className={menu === "menu" ? "active" : ""}
          >
            menu
          </a>
          <a
            href="#footer"
            onClick={() => setMenu("contact-us")}
            className={menu === "contact-us" ? "active" : ""}
          >
            contact us
          </a>
        </ul>
        <div
          className="navbar-right"
          style={{ display: "flex", alignItems: "center" }}
        >
          {/* New search icon that opens the chat interface */}
          <div
            onClick={() => setSearchChatOpen(true)}
            style={{
              cursor: "pointer",
              marginRight: "20px",
              display: "flex",
              alignItems: "center",
            }}
          >
            Chat ??
          </div>
          <div className="navbar-search-icon">
            <Link to="/cart">
              <img src={assets.basket_icon} alt="" />
            </Link>
            <div className={getTotalCartAmount() === 0 ? "" : "dot"}></div>
          </div>
          {!token ? (
            <button onClick={() => setShowLogin(true)}>sign in</button>
          ) : (
            <div className="navbar-profile">
              <img src={assets.profile_icon} alt="" />
              <ul className="nav-profile-dropdown">
                <li onClick={() => navigate("/myorders")}>
                  <img src={assets.bag_icon} alt="" />
                  <p>Orders</p>
                </li>
                <hr />
                <li onClick={logout}>
                  <img src={assets.logout_icon} alt="" />
                  <p>Logout</p>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
      {/* Chat interface modal */}
      {searchChatOpen && (
        <div
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            width: "300px",
            height: "400px",
            background: "#fff",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            borderRadius: "10px",
            display: "flex",
            flexDirection: "column",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              padding: "10px",
              borderBottom: "1px solid #eee",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "18px" }}>Chat</h3>
            <button
              onClick={() => setSearchChatOpen(false)}
              style={{
                border: "none",
                background: "none",
                cursor: "pointer",
                fontSize: "16px",
              }}
            >
              X
            </button>
          </div>
          <div
            style={{
              flexGrow: 1,
              padding: "10px",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {chatMessages.length === 0 ? (
              <p style={{ textAlign: "center", color: "#777" }}>
                No messages yet
              </p>
            ) : (
              chatMessages.map((msg, index) => (
                <div
                  key={index}
                  style={{
                    margin: "5px 0",
                    alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                    background: msg.sender === "user" ? "#dcf8c6" : "#f1f0f0",
                    padding: "8px 12px",
                    borderRadius: "15px",
                    maxWidth: "80%",
                  }}
                >
                  {msg.text}
                </div>
              ))
            )}
          </div>
          <div
            style={{
              padding: "10px",
              borderTop: "1px solid #eee",
              display: "flex",
              alignItems: "center",
            }}
          >
            <input
              type="text"
              placeholder={placeholder}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              style={{
                flexGrow: 1,
                padding: "8px",
                border: "1px solid #ccc",
                borderRadius: "5px",
                marginRight: "5px",
              }}
            />
            <button
              onClick={handleSendMessage}
              style={{
                padding: "8px 12px",
                border: "none",
                backgroundColor: "#1a73e8",
                color: "#fff",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
