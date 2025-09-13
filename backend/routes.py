from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

from database import get_db
from models import Pet, HealthLog, User, Post
from ai_service import ai_service

# Create API router
router = APIRouter()

# Pydantic models for request/response
class PetCreate(BaseModel):
    name: str
    breed: str
    age: int
    photo_url: Optional[str] = None

class PetResponse(BaseModel):
    id: str
    name: str
    breed: str
    age: int
    photo_url: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

class HealthLogCreate(BaseModel):
    pet_id: str
    log_type: str
    description: str
    log_date: datetime

class HealthLogResponse(BaseModel):
    id: str
    pet_id: str
    log_type: str
    description: str
    log_date: datetime
    created_at: datetime
    
    class Config:
        from_attributes = True

class AIRecommendationRequest(BaseModel):
    pet_id: str
    provider: Optional[str] = None  # AI provider selection

class AIQuestionRequest(BaseModel):
    pet_id: str
    question: str
    provider: Optional[str] = None  # AI provider selection

class PostCreate(BaseModel):
    content: str
    pet_id: Optional[str] = None
    image_url: Optional[str] = None

class PostResponse(BaseModel):
    id: str
    content: str
    pet_id: Optional[str]
    image_url: Optional[str]
    created_at: datetime
    author_name: str
    pet_name: Optional[str]
    
    class Config:
        from_attributes = True

# Mock user dependency (for demo purposes)
def get_current_user():
    # In a real app, this would validate JWT tokens
    return {"id": "demo-user-id", "name": "Demo User", "email": "demo@example.com"}

# Pet endpoints
@router.get("/pets", response_model=List[PetResponse])
async def get_pets(db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    pets = db.query(Pet).filter(Pet.user_id == current_user["id"]).all()
    return pets

@router.get("/pets/{pet_id}", response_model=PetResponse)
async def get_pet(pet_id: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user["id"]).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    return pet

@router.post("/pets", response_model=PetResponse)
async def create_pet(pet_data: PetCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    pet = Pet(
        user_id=current_user["id"],
        name=pet_data.name,
        breed=pet_data.breed,
        age=pet_data.age,
        photo_url=pet_data.photo_url
    )
    db.add(pet)
    db.commit()
    db.refresh(pet)
    return pet

@router.put("/pets/{pet_id}", response_model=PetResponse)
async def update_pet(pet_id: str, pet_data: PetCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user["id"]).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    pet.name = pet_data.name
    pet.breed = pet_data.breed
    pet.age = pet_data.age
    pet.photo_url = pet_data.photo_url
    
    db.commit()
    db.refresh(pet)
    return pet

@router.delete("/pets/{pet_id}")
async def delete_pet(pet_id: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user["id"]).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    db.delete(pet)
    db.commit()
    return {"message": "Pet deleted successfully"}

# Health log endpoints
@router.get("/pets/{pet_id}/health-logs", response_model=List[HealthLogResponse])
async def get_health_logs(pet_id: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user["id"]).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    health_logs = db.query(HealthLog).filter(HealthLog.pet_id == pet_id).order_by(HealthLog.log_date.desc()).all()
    return health_logs

@router.post("/health-logs", response_model=HealthLogResponse)
async def create_health_log(log_data: HealthLogCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == log_data.pet_id, Pet.user_id == current_user["id"]).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    health_log = HealthLog(
        pet_id=log_data.pet_id,
        log_type=log_data.log_type,
        description=log_data.description,
        log_date=log_data.log_date
    )
    db.add(health_log)
    db.commit()
    db.refresh(health_log)
    return health_log

@router.delete("/health-logs/{log_id}")
async def delete_health_log(log_id: str, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    health_log = db.query(HealthLog).filter(HealthLog.id == log_id).first()
    if not health_log:
        raise HTTPException(status_code=404, detail="Health log not found")
    
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == health_log.pet_id, Pet.user_id == current_user["id"]).first()
    if not pet:
        raise HTTPException(status_code=403, detail="Access denied")
    
    db.delete(health_log)
    db.commit()
    return {"message": "Health log deleted successfully"}

# AI endpoints with provider selection
@router.get("/ai/providers")
async def get_ai_providers():
    """Get list of available AI providers"""
    available_providers = ai_service.get_available_providers()
    return {
        "available_providers": available_providers,
        "default_provider": ai_service.default_provider.value,
        "all_providers": [provider.value for provider in ai_service.providers.keys()]
    }

@router.post("/ai/provider")
async def set_default_ai_provider(provider: str):
    """Set the default AI provider"""
    try:
        ai_service.set_default_provider(provider)
        return {"message": f"Default AI provider set to {provider}", "provider": provider}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/ai/recommendations/{pet_id}")
async def get_ai_recommendations(pet_id: str, request: AIRecommendationRequest = None, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Get AI recommendations for a pet with optional provider selection"""
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user["id"]).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    # Get health logs
    health_logs = db.query(HealthLog).filter(HealthLog.pet_id == pet_id).order_by(HealthLog.log_date.desc()).limit(10).all()
    
    # Prepare pet data
    pet_data = {
        "name": pet.name,
        "breed": pet.breed,
        "age": pet.age
    }
    
    # Prepare health logs data
    health_logs_data = [
        {
            "type": log.log_type,
            "description": log.description,
            "date": log.log_date.isoformat()
        }
        for log in health_logs
    ]
    
    # Get AI recommendations with optional provider
    provider = request.provider if request else None
    recommendations = await ai_service.get_pet_recommendations(
        pet_data=pet_data,
        health_logs=health_logs_data,
        provider=provider
    )
    
    return recommendations

@router.post("/ai/ask")
async def ask_ai_question(request: AIQuestionRequest, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    """Ask a specific question about a pet with optional provider selection"""
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == request.pet_id, Pet.user_id == current_user["id"]).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    # Get health logs
    health_logs = db.query(HealthLog).filter(HealthLog.pet_id == request.pet_id).order_by(HealthLog.log_date.desc()).limit(10).all()
    
    # Prepare pet data
    pet_data = {
        "name": pet.name,
        "breed": pet.breed,
        "age": pet.age
    }
    
    # Prepare health logs data
    health_logs_data = [
        {
            "type": log.log_type,
            "description": log.description,
            "date": log.log_date.isoformat()
        }
        for log in health_logs
    ]
    
    # Get AI answer with optional provider
    response = await ai_service.get_pet_recommendations(
        pet_data=pet_data,
        health_logs=health_logs_data,
        question=request.question,
        provider=request.provider
    )
    
    return response

# Community endpoints
@router.get("/posts", response_model=List[PostResponse])
async def get_posts(db: Session = Depends(get_db)):
    posts = db.query(Post).join(User).outerjoin(Pet).order_by(Post.created_at.desc()).limit(20).all()
    
    result = []
    for post in posts:
        result.append({
            "id": post.id,
            "content": post.content,
            "pet_id": post.pet_id,
            "image_url": post.image_url,
            "created_at": post.created_at,
            "author_name": post.author.name,
            "pet_name": post.pet.name if post.pet else None
        })
    
    return result

@router.post("/posts", response_model=PostResponse)
async def create_post(post_data: PostCreate, db: Session = Depends(get_db), current_user: dict = Depends(get_current_user)):
    # Verify pet ownership if pet_id is provided
    if post_data.pet_id:
        pet = db.query(Pet).filter(Pet.id == post_data.pet_id, Pet.user_id == current_user["id"]).first()
        if not pet:
            raise HTTPException(status_code=404, detail="Pet not found")
    
    post = Post(
        user_id=current_user["id"],
        pet_id=post_data.pet_id,
        content=post_data.content,
        image_url=post_data.image_url
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    
    # Get author and pet info for response
    author = db.query(User).filter(User.id == current_user["id"]).first()
    pet = db.query(Pet).filter(Pet.id == post_data.pet_id).first() if post_data.pet_id else None
    
    return {
        "id": post.id,
        "content": post.content,
        "pet_id": post.pet_id,
        "image_url": post.image_url,
        "created_at": post.created_at,
        "author_name": author.name if author else current_user["name"],
        "pet_name": pet.name if pet else None
    }