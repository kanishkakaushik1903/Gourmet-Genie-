import os
import faiss
import pandas as pd
from sentence_transformers import SentenceTransformer
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from transformers import pipeline
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
# Enable CORS for all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods
    allow_headers=["*"],  # Allow all headers
)


# Load the fine-tuned model using a text-generation pipeline.
# Make sure the folder "./fine_tuned_moodswings_chatbot" contains your config, model, and tokenizer files.
chatbot = pipeline(
    "text-generation",
    model="./fine_tuned_moodswings_chatbot",
    tokenizer="./fine_tuned_moodswings_chatbot"
)

# Request body for the chat endpoint
class ChatRequest(BaseModel):
    user_input: str

@app.post("/chat")
def chat(request: ChatRequest):
    user_input = request.user_input.strip()
    if not user_input:
        raise HTTPException(status_code=400, detail="User input cannot be empty.")

    # Format the input to indicate patient dialogue and prompt the model for a response.
    formatted_input = (
        "User Input (What the User Will Enter): " + user_input +
        "\nBot Response (Food Recommendation):"
    )

    try:
        response = chatbot(
            formatted_input,
            max_length=150,
            do_sample=True,
            top_p=0.9,
            temperature=0.7,
            pad_token_id=chatbot.tokenizer.eos_token_id
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating response: {e}")

    generated_text = response[0]['generated_text']
    if "Bot Response (Food Recommendation):" in generated_text:
        bot_reply = generated_text.split("Bot Response (Food Recommendation):")[-1].strip()
    else:
        bot_reply = generated_text.strip()

    return {"response": bot_reply}

# To run the server, use: uvicorn app:app --reload
# C:\Users\angel\OneDrive\Desktop\ai-craft\backend\fine_tuned_moodswings_chatbot

extract_dir = "dish_recommendation_model"

veg_faiss_path = os.path.join(extract_dir, "veg_index.faiss")
nonveg_faiss_path = os.path.join(extract_dir, "nonveg_index.faiss")
veg_csv_path = os.path.join(extract_dir, "veg_dishes.csv")
nonveg_csv_path = os.path.join(extract_dir, "nonveg_dishes.csv")
model_path = os.path.join(extract_dir, "model")

# Load FAISS indices
veg_index = faiss.read_index(veg_faiss_path)
nonveg_index = faiss.read_index(nonveg_faiss_path)

# Load the dish data
veg_df = pd.read_csv(veg_csv_path)
nonveg_df = pd.read_csv(nonveg_csv_path)

# Load the SentenceTransformer model
model = SentenceTransformer(model_path)

# Preprocessing function for queries
def preprocess_query(query):
    query = query.lower().strip()
    prefixes = [
        "describe me", "tell me about", "what is", "what's", "explain",
        "give me details about", "can you describe", "please describe"
    ]
    for prefix in prefixes:
        if query.startswith(prefix):
            query = query[len(prefix):].strip()
    return query

def find_similar_dishes(query_text, index, df, top_k=1):
    processed_query = preprocess_query(query_text)
    query_embedding = model.encode([processed_query]).astype('float32')
    distances, indices = index.search(query_embedding, top_k)
    results = []
    for i, idx in enumerate(indices[0]):
        # Retrieve the complete row for additional details
        dish_details = df.loc[idx].to_dict()
        # Convert numpy.float32 to native float
        dish_details["L2_Distance"] = float(distances[0][i])
        results.append(dish_details)
    return results

# ----- New Endpoint: Dish Recommendation -----
class DishRecommendationRequest(BaseModel):
    dietary_preference: str  # Expecting "Veg" or "Non-Veg"
    query: str

@app.post("/recommend")
def recommend_dish(request: DishRecommendationRequest):
    diet_input = request.dietary_preference.strip().lower()
    if diet_input not in ["veg", "non-veg", "nonveg"]:
        raise HTTPException(status_code=400, detail="Please enter either 'Veg' or 'Non-Veg'.")
    
    user_query = request.query.strip()
    if not user_query:
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    # Choose appropriate index and dataframe based on preference
    if diet_input == "veg":
        results = find_similar_dishes(user_query, veg_index, veg_df, top_k=1)
    else:
        results = find_similar_dishes(user_query, nonveg_index, nonveg_df, top_k=1)

    return {"recommendations": results}

# To run the server, use: uvicorn app:app --reload