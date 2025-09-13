from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from geopy.distance import geodesic
from geopy.geocoders import Nominatim
import json
from datetime import datetime

from models import PetFriendlyLocation, LocationReview, User
from database import get_db

class LocationService:
    def __init__(self):
        self.geocoder = Nominatim(user_agent="pet_care_app")
    
    def get_nearby_locations(
        self, 
        db: Session, 
        latitude: float, 
        longitude: float, 
        radius: float = 5.0,
        category: Optional[str] = None,
        rating_min: Optional[float] = None,
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """
        Get pet-friendly locations within a specified radius
        """
        query = db.query(PetFriendlyLocation).filter(
            PetFriendlyLocation.status == "approved"
        )
        
        # Apply category filter
        if category:
            query = query.filter(PetFriendlyLocation.category == category)
        
        # Apply rating filter
        if rating_min:
            query = query.filter(PetFriendlyLocation.avg_rating >= rating_min)
        
        # Get all locations (we'll filter by distance in Python)
        locations = query.limit(limit * 3).all()  # Get more to account for distance filtering
        
        # Calculate distances and filter
        nearby_locations = []
        user_location = (latitude, longitude)
        
        for location in locations:
            location_coords = (location.latitude, location.longitude)
            distance = geodesic(user_location, location_coords).kilometers
            
            if distance <= radius:
                location_dict = self._location_to_dict(location)
                location_dict['distance'] = round(distance, 2)
                nearby_locations.append(location_dict)
        
        # Sort by distance and limit results
        nearby_locations.sort(key=lambda x: x['distance'])
        return nearby_locations[:limit]
    
    def search_locations(
        self,
        db: Session,
        query: Optional[str] = None,
        latitude: Optional[float] = None,
        longitude: Optional[float] = None,
        category: Optional[str] = None,
        amenities: Optional[List[str]] = None,
        rating_min: Optional[float] = None,
        max_distance: Optional[float] = None,
        page: int = 1,
        limit: int = 20
    ) -> Dict[str, Any]:
        """
        Search locations with various filters
        """
        db_query = db.query(PetFriendlyLocation).filter(
            PetFriendlyLocation.status == "approved"
        )
        
        # Text search
        if query:
            search_filter = or_(
                PetFriendlyLocation.name.ilike(f"%{query}%"),
                PetFriendlyLocation.address.ilike(f"%{query}%"),
                PetFriendlyLocation.description.ilike(f"%{query}%")
            )
            db_query = db_query.filter(search_filter)
        
        # Category filter
        if category:
            db_query = db_query.filter(PetFriendlyLocation.category == category)
        
        # Rating filter
        if rating_min:
            db_query = db_query.filter(PetFriendlyLocation.avg_rating >= rating_min)
        
        # Get total count before pagination
        total_count = db_query.count()
        
        # Apply pagination
        offset = (page - 1) * limit
        locations = db_query.offset(offset).limit(limit).all()
        
        # Process results
        results = []
        user_location = (latitude, longitude) if latitude and longitude else None
        
        for location in locations:
            location_dict = self._location_to_dict(location)
            
            # Calculate distance if user location provided
            if user_location:
                location_coords = (location.latitude, location.longitude)
                distance = geodesic(user_location, location_coords).kilometers
                location_dict['distance'] = round(distance, 2)
                
                # Filter by max distance if specified
                if max_distance and distance > max_distance:
                    continue
            
            # Filter by amenities if specified
            if amenities:
                location_amenities = json.loads(location.amenities or "[]")
                if not all(amenity in location_amenities for amenity in amenities):
                    continue
            
            results.append(location_dict)
        
        # Sort by distance if user location provided
        if user_location:
            results.sort(key=lambda x: x.get('distance', float('inf')))
        
        return {
            "locations": results,
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total_count,
                "pages": (total_count + limit - 1) // limit
            },
            "filters_applied": {
                "query": query,
                "category": category,
                "rating_min": rating_min,
                "max_distance": max_distance,
                "amenities": amenities
            }
        }
    
    def create_location(
        self,
        db: Session,
        user_id: str,
        name: str,
        address: str,
        latitude: float,
        longitude: float,
        category: str,
        description: Optional[str] = None,
        phone: Optional[str] = None,
        website: Optional[str] = None,
        amenities: Optional[List[str]] = None,
        photos: Optional[List[str]] = None
    ) -> PetFriendlyLocation:
        """
        Create a new pet-friendly location
        """
        location = PetFriendlyLocation(
            user_id=user_id,
            name=name,
            address=address,
            latitude=latitude,
            longitude=longitude,
            category=category,
            description=description,
            phone=phone,
            website=website,
            amenities=json.dumps(amenities or []),
            photos=json.dumps(photos or []),
            status="pending"  # Requires approval
        )
        
        db.add(location)
        db.commit()
        db.refresh(location)
        return location
    
    def get_location_by_id(self, db: Session, location_id: str) -> Optional[Dict[str, Any]]:
        """
        Get a specific location by ID with reviews
        """
        location = db.query(PetFriendlyLocation).filter(
            PetFriendlyLocation.id == location_id
        ).first()
        
        if not location:
            return None
        
        location_dict = self._location_to_dict(location)
        
        # Get recent reviews
        reviews = db.query(LocationReview).filter(
            LocationReview.location_id == location_id
        ).order_by(LocationReview.created_at.desc()).limit(10).all()
        
        location_dict['reviews'] = [
            self._review_to_dict(review, db) for review in reviews
        ]
        
        return location_dict
    
    def create_review(
        self,
        db: Session,
        location_id: str,
        user_id: str,
        rating: float,
        comment: Optional[str] = None,
        photos: Optional[List[str]] = None,
        visit_date: Optional[datetime] = None,
        pet_types: Optional[List[str]] = None
    ) -> LocationReview:
        """
        Create a review for a location
        """
        review = LocationReview(
            location_id=location_id,
            user_id=user_id,
            rating=rating,
            comment=comment,
            photos=json.dumps(photos or []),
            visit_date=visit_date,
            pet_types=json.dumps(pet_types or [])
        )
        
        db.add(review)
        db.commit()
        
        # Update location's average rating
        self._update_location_rating(db, location_id)
        
        db.refresh(review)
        return review
    
    def get_location_reviews(
        self,
        db: Session,
        location_id: str,
        page: int = 1,
        limit: int = 10,
        sort: str = "newest"
    ) -> Dict[str, Any]:
        """
        Get reviews for a specific location
        """
        query = db.query(LocationReview).filter(
            LocationReview.location_id == location_id
        )
        
        # Apply sorting
        if sort == "oldest":
            query = query.order_by(LocationReview.created_at.asc())
        elif sort == "rating_high":
            query = query.order_by(LocationReview.rating.desc())
        elif sort == "rating_low":
            query = query.order_by(LocationReview.rating.asc())
        else:  # newest (default)
            query = query.order_by(LocationReview.created_at.desc())
        
        total_count = query.count()
        
        # Apply pagination
        offset = (page - 1) * limit
        reviews = query.offset(offset).limit(limit).all()
        
        # Calculate average rating
        avg_rating = db.query(func.avg(LocationReview.rating)).filter(
            LocationReview.location_id == location_id
        ).scalar() or 0.0
        
        return {
            "reviews": [self._review_to_dict(review, db) for review in reviews],
            "pagination": {
                "page": page,
                "limit": limit,
                "total": total_count,
                "pages": (total_count + limit - 1) // limit
            },
            "average_rating": round(avg_rating, 1)
        }
    
    def geocode_address(self, address: str) -> Optional[Dict[str, float]]:
        """
        Convert address to coordinates using geocoding
        """
        try:
            location = self.geocoder.geocode(address)
            if location:
                return {
                    "latitude": location.latitude,
                    "longitude": location.longitude
                }
        except Exception as e:
            print(f"Geocoding error: {e}")
        return None
    
    def _location_to_dict(self, location: PetFriendlyLocation) -> Dict[str, Any]:
        """
        Convert location model to dictionary
        """
        return {
            "id": location.id,
            "name": location.name,
            "address": location.address,
            "coordinates": {
                "latitude": location.latitude,
                "longitude": location.longitude
            },
            "category": location.category,
            "description": location.description,
            "phone": location.phone,
            "website": location.website,
            "amenities": json.loads(location.amenities or "[]"),
            "photos": json.loads(location.photos or "[]"),
            "rating": location.avg_rating,
            "review_count": location.review_count,
            "status": location.status,
            "created_at": location.created_at.isoformat()
        }
    
    def _review_to_dict(self, review: LocationReview, db: Session) -> Dict[str, Any]:
        """
        Convert review model to dictionary
        """
        # Get reviewer name
        user = db.query(User).filter(User.id == review.user_id).first()
        reviewer_name = user.name if user else "Anonymous"
        
        return {
            "id": review.id,
            "rating": review.rating,
            "comment": review.comment,
            "photos": json.loads(review.photos or "[]"),
            "visit_date": review.visit_date.isoformat() if review.visit_date else None,
            "pet_types": json.loads(review.pet_types or "[]"),
            "created_at": review.created_at.isoformat(),
            "author": reviewer_name
        }
    
    def _update_location_rating(self, db: Session, location_id: str):
        """
        Update location's average rating and review count
        """
        # Calculate new average rating
        result = db.query(
            func.avg(LocationReview.rating),
            func.count(LocationReview.id)
        ).filter(LocationReview.location_id == location_id).first()
        
        avg_rating = result[0] or 0.0
        review_count = result[1] or 0
        
        # Update location
        db.query(PetFriendlyLocation).filter(
            PetFriendlyLocation.id == location_id
        ).update({
            "avg_rating": round(avg_rating, 1),
            "review_count": review_count
        })
        
        db.commit()

# Create service instance
location_service = LocationService()