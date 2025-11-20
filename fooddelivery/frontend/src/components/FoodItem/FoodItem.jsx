import React, { useContext, useState } from "react";
import "./FoodItem.css";
import { assets } from "../../assets/frontend_assets/assets";
import { StoreContext } from "../../context/StoreContext";

const FoodItem = ({ id, name, price, description, image }) => {
  const { cartItems, addToCart, removeFromCart, url } = useContext(StoreContext);
  
  // New state for modal and API result
  const [modalOpen, setModalOpen] = useState(false);
  const [apiResult, setApiResult] = useState(null);

  // Function to open modal and fetch API result from a free API
  const handleShowModal = () => {
    setApiResult(null);
    setModalOpen(true);
    fetch("http://localhost:8000/recommend", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        dietary_preference: "Veg",
        query: `describe me ${name}`
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        // Extract the first recommendation from the returned recommendations array
        const recommendation = data.recommendations[0];
        // Assign a new "advice" property (using "text_for_embedding") so the modal renders correctly
        recommendation.advice = recommendation.text_for_embedding;
        setApiResult(recommendation);
      })
      .catch((err) => console.error(err));
  };
  

  return (
    <>
      <div className="food-item">
        <div className="food-item-img-container">
          <img src={url + "/images/" + image} alt="" className="food-item-image" />
          {!cartItems[id] ? (
            <img
              className="add"
              onClick={() => addToCart(id)}
              src={assets.add_icon_white}
              alt=""
            />
          ) : (
            <div className="food-item-counter">
              <img onClick={() => removeFromCart(id)} src={assets.remove_icon_red} alt="" />
              <p>{cartItems[id]}</p>
              <img onClick={() => addToCart(id)} src={assets.add_icon_green} alt="" />
            </div>
          )}
        </div>
        <div className="food-item-info">
          <div className="food-item-name-rating">
            <p>{name}</p>
            <img src={assets.rating_starts} alt="" />
          </div>
          <p className="food-item-desc">{description}</p>
          <p className="food-item-price">${price}</p>
          {/* New button to open modal with premium inline CSS */}
          <button 
            onClick={handleShowModal}
            style={{
              backgroundColor: "#1a73e8",
              color: "#fff",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: "pointer",
              boxShadow: "0px 4px 6px rgba(0,0,0,0.1)",
              transition: "background-color 0.3s ease"
            }}
          >
            Want to know how it tastes ?
          </button>
        </div>
      </div>
      {/* New modal to display API result and food name */}
      {modalOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 100,
          }}
          onClick={() => setModalOpen(false)}
        >
          <div
            style={{
              background: "white",
              padding: "20px",
              width: "50vw",
              height: "50vh",
              borderRadius: "10px",
              boxShadow: "0 0 20px rgba(0,0,0,0.2)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "center"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginBottom: "10px" }}>{name}</h2>
            <p 
              style={{
                flexGrow: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: "0 10px"
              }}
            >
              {apiResult ? apiResult.advice : "Loading..."}
            </p>
            <button 
              onClick={() => setModalOpen(false)}
              style={{
                backgroundColor: "#e53935",
                color: "#fff",
                border: "none",
                padding: "10px 20px",
                borderRadius: "8px",
                fontSize: "16px",
                fontWeight: "bold",
                cursor: "pointer",
                boxShadow: "0px 4px 6px rgba(0,0,0,0.1)",
                transition: "background-color 0.3s ease"
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default FoodItem;
