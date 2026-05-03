from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import asyncio
import os
from typing import List

from models import Product, PaymentRequest, ContactRequest, ChatRequest, ChatResponse

app = FastAPI(title="AURELIA API", description="Backend for AURELIA luxury fashion website")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dummy Products Database
PRODUCTS = [
    {
        "id": "item_1",
        "name": "Obsidian Silk Trench",
        "price": 1250.00,
        "image_url": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        "description": "Hand-crafted Italian silk trench coat."
    },
    {
        "id": "item_2",
        "name": "Champagne Cashmere Knit",
        "price": 890.00,
        "image_url": "https://images.unsplash.com/photo-1576566588028-4147f3842f27?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        "description": "Pure sourced cashmere sweater."
    },
    {
        "id": "item_3",
        "name": "Midnight Leather Tote",
        "price": 1450.00,
        "image_url": "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        "description": "Full-grain calfskin leather."
    },
    {
        "id": "item_4",
        "name": "Aurelia Gold Chain",
        "price": 420.00,
        "image_url": "https://images.unsplash.com/photo-1599643478524-fb66f70d00f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        "description": "18k solid gold chain."
    }
]

@app.get("/products", response_model=List[Product])
async def get_products():
    return PRODUCTS

@app.post("/process-payment")
async def process_payment(request: PaymentRequest):
    # Simulate payment processing delay
    await asyncio.sleep(2)
    return {
        "status": "success",
        "message": "Payment Successful",
        "total_charged": request.total_amount
    }

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    msg = request.message.lower()
    
    # Dummy agent logic
    if "material" in msg or "fabric" in msg:
        response = "We use only the finest Italian silk and hand-sourced cashmere to construct our pieces, ensuring unparalleled comfort and drape."
    elif "shipping" in msg or "delivery" in msg:
        response = "We offer complimentary white-glove delivery worldwide. Your garments are meticulously packaged."
    elif "return" in msg or "exchange" in msg:
        response = "Should a piece not meet your expectations, we offer a seamless, complimentary return process within 30 days."
    elif "hello" in msg or "hi" in msg:
        response = "Welcome to AURELIA. I am your personal concierge. How may I assist you with our collection today?"
    else:
        response = "I am at your service. Whether you require styling advice or details regarding our collection, please let me know."
        
    return {"response": response}

@app.post("/contact-submit")
async def contact_submit(request: ContactRequest):
    # Simulate processing contact form
    return {"status": "success", "message": "Thank you for your inquiry. Our concierge will be in touch shortly."}

# Mount the frontend directory to serve static HTML/CSS/JS
frontend_path = os.path.join(os.path.dirname(__file__), "..", "frontend")
app.mount("/", StaticFiles(directory=frontend_path, html=True), name="static")
