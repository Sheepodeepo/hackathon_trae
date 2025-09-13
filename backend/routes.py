from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta

from database import get_db
from models import Pet, HealthLog, User, Post, UserSession, CarePlan, SymptomAnalysis, PetFriendlyLocation, LocationReview
from ai_service import ai_service
from auth_service import AuthService
from analytics_service import AnalyticsService
from advanced_ai_service import AdvancedAIService
from location_service import location_service

# Create API router
router = APIRouter()

# Initialize services
auth_service = AuthService()
analytics_service = AnalyticsService()
advanced_ai_service = AdvancedAIService()
security = HTTPBearer()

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

# Authentication models
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    expires_in: int
    user: UserResponse

# Analytics models
class HealthTrendsRequest(BaseModel):
    pet_id: str
    period: str = "week"  # week, month, year
    metric: Optional[str] = None

class DashboardStatsResponse(BaseModel):
    total_pets: int
    total_health_logs: int
    recent_activities: int
    health_alerts: int
    trends: dict

# Advanced AI models
class SymptomAnalysisRequest(BaseModel):
    pet_id: str
    symptoms: List[str]
    severity: str  # mild, moderate, severe

class SymptomAnalysisResponse(BaseModel):
    analysis_id: str
    analysis: str
    recommendations: List[str]
    urgency: str
    vet_required: bool
    created_at: str

class CarePlanRequest(BaseModel):
    pet_id: str
    goals: Optional[List[str]] = None

class CarePlanResponse(BaseModel):
    plan_id: str
    title: str
    description: str
    schedule: dict
    milestones: List[dict]
    status: str
    created_at: str

# Location models
class LocationCreate(BaseModel):
    name: str
    address: str
    latitude: float
    longitude: float
    category: str
    description: Optional[str] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    amenities: Optional[List[str]] = None
    photos: Optional[List[str]] = None

class LocationResponse(BaseModel):
    id: str
    name: str
    address: str
    coordinates: dict
    category: str
    description: Optional[str]
    phone: Optional[str]
    website: Optional[str]
    amenities: List[str]
    photos: List[str]
    rating: float
    review_count: int
    status: str
    created_at: str
    distance: Optional[float] = None

class LocationReviewCreate(BaseModel):
    rating: float
    comment: Optional[str] = None
    photos: Optional[List[str]] = None
    visit_date: Optional[datetime] = None
    pet_types: Optional[List[str]] = None

class LocationReviewResponse(BaseModel):
    id: str
    rating: float
    comment: Optional[str]
    photos: List[str]
    visit_date: Optional[str]
    pet_types: List[str]
    created_at: str
    author: str

class NearbyLocationsRequest(BaseModel):
    latitude: float
    longitude: float
    radius: float = 5.0
    category: Optional[str] = None
    rating_min: Optional[float] = None
    limit: int = 50

class LocationSearchRequest(BaseModel):
    query: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    category: Optional[str] = None
    amenities: Optional[List[str]] = None
    rating_min: Optional[float] = None
    max_distance: Optional[float] = None
    page: int = 1
    limit: int = 20

# JWT authentication dependency
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)):
    """Get current authenticated user from JWT token"""
    try:
        token = credentials.credentials
        payload = auth_service.verify_token(token)
        email = payload.get("sub")
        
        if email is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        user = db.query(User).filter(User.email == email, User.is_active == True).first()
        if user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found or inactive",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        return user
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

# Optional authentication dependency (for public endpoints)
async def get_current_user_optional(credentials: Optional[HTTPAuthorizationCredentials] = Depends(HTTPBearer(auto_error=False)), db: Session = Depends(get_db)):
    """Get current user if authenticated, otherwise return None"""
    try:
        if not credentials:
            return None
        return await get_current_user(credentials, db)
    except:
        return None

# Authentication endpoints
@router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """Register a new user"""
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    user = auth_service.create_user(db, user_data.email, user_data.name, user_data.password)
    
    # Create access token
    access_token = auth_service.create_access_token(data={"sub": user.email})
    
    # Create user session
    session = auth_service.create_session(db, user.id, access_token)
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in=1440,  # 24 hours in minutes
        user=UserResponse(
            id=user.id,
            email=user.email,
            name=user.name,
            is_active=user.is_active,
            created_at=user.created_at
        )
    )

@router.post("/auth/login", response_model=TokenResponse)
async def login(user_data: UserLogin, db: Session = Depends(get_db)):
    """Login user and return JWT token"""
    # Authenticate user
    user = auth_service.authenticate_user(db, user_data.email, user_data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Create access token
    access_token = auth_service.create_access_token(data={"sub": user.email})
    
    # Create user session
    session = auth_service.create_session(db, user.id, access_token)
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        expires_in=1440,  # 24 hours in minutes
        user=UserResponse(
            id=user.id,
            email=user.email,
            name=user.name,
            is_active=user.is_active,
            created_at=user.created_at
        )
    )

@router.post("/auth/logout")
async def logout(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Logout user and invalidate current session"""
    try:
        auth_service.logout_user(db, current_user.id)
        return {"message": "Successfully logged out"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/auth/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information"""
    return current_user

# Pet endpoints
@router.get("/pets", response_model=List[PetResponse])
async def get_pets(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    pets = db.query(Pet).filter(Pet.user_id == current_user.id).all()
    return pets

@router.get("/pets/{pet_id}", response_model=PetResponse)
async def get_pet(pet_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user.id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    return pet

@router.post("/pets", response_model=PetResponse)
async def create_pet(pet_data: PetCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    pet = Pet(
        user_id=current_user.id,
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
async def update_pet(pet_id: str, pet_data: PetCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user.id).first()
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
async def delete_pet(pet_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user.id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    db.delete(pet)
    db.commit()
    return {"message": "Pet deleted successfully"}

# Health log endpoints
@router.get("/pets/{pet_id}/health-logs", response_model=List[HealthLogResponse])
async def get_health_logs(pet_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user.id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    health_logs = db.query(HealthLog).filter(HealthLog.pet_id == pet_id).order_by(HealthLog.log_date.desc()).all()
    return health_logs

@router.post("/health-logs", response_model=HealthLogResponse)
async def create_health_log(log_data: HealthLogCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == log_data.pet_id, Pet.user_id == current_user.id).first()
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
async def delete_health_log(log_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    health_log = db.query(HealthLog).filter(HealthLog.id == log_id).first()
    if not health_log:
        raise HTTPException(status_code=404, detail="Health log not found")
    
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == health_log.pet_id, Pet.user_id == current_user.id).first()
    if not pet:
        raise HTTPException(status_code=403, detail="Access denied")
    
    db.delete(health_log)
    db.commit()
    return {"message": "Health log deleted successfully"}

# Analytics endpoints
@router.get("/analytics/health-trends/{pet_id}", response_model=dict)
async def get_health_trends(
    pet_id: str,
    period: str = "week",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user.id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    trends = analytics_service.get_health_trends(db, pet_id, period)
    return trends

@router.get("/analytics/dashboard", response_model=DashboardStatsResponse)
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    stats = analytics_service.get_dashboard_stats(db, current_user.id)
    return stats

# AI service endpoints with provider selection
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

# Advanced AI endpoints
@router.post("/ai/analyze-symptoms", response_model=SymptomAnalysisResponse)
async def analyze_symptoms(
    request: SymptomAnalysisRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == request.pet_id, Pet.user_id == current_user.id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    analysis = advanced_ai_service.analyze_symptoms(db, request.pet_id, request.symptoms, request.severity)
    return analysis

@router.post("/ai/generate-care-plan", response_model=CarePlanResponse)
async def generate_care_plan(
    request: CarePlanRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == request.pet_id, Pet.user_id == current_user.id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet not found")
    
    care_plan = advanced_ai_service.generate_care_plan(db, request.pet_id, request.goals)
    return care_plan

@router.post("/ai/recommendations/{pet_id}")
async def get_ai_recommendations(pet_id: str, request: AIRecommendationRequest = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Get AI recommendations for a pet with optional provider selection"""
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == pet_id, Pet.user_id == current_user.id).first()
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
async def ask_ai_question(request: AIQuestionRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Ask a specific question about a pet with optional provider selection"""
    # Verify pet ownership
    pet = db.query(Pet).filter(Pet.id == request.pet_id, Pet.user_id == current_user.id).first()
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
async def create_post(post_data: PostCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Verify pet ownership if pet_id is provided
    if post_data.pet_id:
        pet = db.query(Pet).filter(Pet.id == post_data.pet_id, Pet.user_id == current_user.id).first()
        if not pet:
            raise HTTPException(status_code=404, detail="Pet not found")
    
    post = Post(
        user_id=current_user.id,
        pet_id=post_data.pet_id,
        content=post_data.content,
        image_url=post_data.image_url
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    
    # Get author and pet info for response
    author = db.query(User).filter(User.id == current_user.id).first()
    pet = db.query(Pet).filter(Pet.id == post_data.pet_id).first() if post_data.pet_id else None
    
    return {
        "id": post.id,
        "content": post.content,
        "pet_id": post.pet_id,
        "image_url": post.image_url,
        "created_at": post.created_at,
        "author_name": author.name if author else current_user.name,
        "pet_name": pet.name if pet else None
    }

# Location endpoints
@router.post("/locations/nearby", response_model=List[LocationResponse])
async def get_nearby_locations(
    request: NearbyLocationsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_optional)
):
    """Get pet-friendly locations near a specific coordinate"""
    locations = location_service.get_nearby_locations(
        db=db,
        latitude=request.latitude,
        longitude=request.longitude,
        radius=request.radius,
        category=request.category,
        rating_min=request.rating_min,
        limit=request.limit
    )
    return locations

@router.get("/locations/search", response_model=dict)
async def search_locations(
    query: Optional[str] = None,
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    category: Optional[str] = None,
    amenities: Optional[str] = None,  # Comma-separated list
    rating_min: Optional[float] = None,
    max_distance: Optional[float] = None,
    page: int = 1,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_optional)
):
    """Search pet-friendly locations with various filters"""
    # Parse amenities from comma-separated string
    amenities_list = amenities.split(",") if amenities else None
    
    results = location_service.search_locations(
        db=db,
        query=query,
        latitude=latitude,
        longitude=longitude,
        category=category,
        amenities=amenities_list,
        rating_min=rating_min,
        max_distance=max_distance,
        page=page,
        limit=limit
    )
    return results





@router.get("/locations/categories")
async def get_location_categories(
    current_user: User = Depends(get_current_user_optional)
):
    """Get available location categories"""
    categories = [
        "restaurant",
        "park",
        "hotel",
        "veterinary",
        "grooming",
        "pet_store",
        "beach",
        "hiking_trail",
        "cafe",
        "shopping_center",
        "other"
    ]
    return {"categories": categories}

@router.get("/locations/{location_id}", response_model=LocationResponse)
async def get_location(
    location_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_optional)
):
    """Get a specific location by ID with reviews"""
    location = location_service.get_location_by_id(db, location_id)
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    return location

@router.post("/locations", response_model=LocationResponse)
async def create_location(
    location_data: LocationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new pet-friendly location"""
    location = location_service.create_location(
        db=db,
        user_id=current_user.id,
        name=location_data.name,
        address=location_data.address,
        latitude=location_data.latitude,
        longitude=location_data.longitude,
        category=location_data.category,
        description=location_data.description,
        phone=location_data.phone,
        website=location_data.website,
        amenities=location_data.amenities,
        photos=location_data.photos
    )
    return location_service._location_to_dict(location)

@router.post("/locations/{location_id}/reviews", response_model=LocationReviewResponse)
async def create_location_review(
    location_id: str,
    review_data: LocationReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a review for a location"""
    # Check if location exists
    location = db.query(PetFriendlyLocation).filter(
        PetFriendlyLocation.id == location_id
    ).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    # Check if user already reviewed this location
    existing_review = db.query(LocationReview).filter(
        LocationReview.location_id == location_id,
        LocationReview.user_id == current_user.id
    ).first()
    if existing_review:
        raise HTTPException(status_code=400, detail="You have already reviewed this location")
    
    review = location_service.create_review(
        db=db,
        location_id=location_id,
        user_id=current_user.id,
        rating=review_data.rating,
        comment=review_data.comment,
        photos=review_data.photos,
        visit_date=review_data.visit_date,
        pet_types=review_data.pet_types
    )
    return location_service._review_to_dict(review, db)

@router.get("/locations/{location_id}/reviews", response_model=dict)
async def get_location_reviews(
    location_id: str,
    page: int = 1,
    limit: int = 10,
    sort: str = "newest",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_optional)
):
    """Get reviews for a specific location"""
    # Check if location exists
    location = db.query(PetFriendlyLocation).filter(
        PetFriendlyLocation.id == location_id
    ).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    reviews = location_service.get_location_reviews(
        db=db,
        location_id=location_id,
        page=page,
        limit=limit,
        sort=sort
    )
    return reviews

@router.post("/locations/geocode")
async def geocode_address(
    address: str,
    current_user: User = Depends(get_current_user_optional)
):
    """Convert address to coordinates"""
    coordinates = location_service.geocode_address(address)
    if not coordinates:
        raise HTTPException(status_code=404, detail="Address not found")
    return coordinates