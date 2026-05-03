from pydantic import BaseModel
from typing import List, Optional

class Product(BaseModel):
    id: str
    name: str
    price: float
    image_url: str
    description: str

class CartItem(BaseModel):
    product_id: str
    quantity: int
    price: float

class PaymentRequest(BaseModel):
    cart_items: List[CartItem]
    total_amount: float
    email: str
    payment_method: str

class ContactRequest(BaseModel):
    name: str
    email: str
    subject: str
    message: str

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
