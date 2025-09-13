from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Base
import os

# SQLite database URL
DATABASE_URL = "sqlite:///./pet_care.db"

# Create engine
engine = create_engine(
    DATABASE_URL, 
    connect_args={"check_same_thread": False}  # Needed for SQLite
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def create_tables():
    """Create all tables in the database"""
    Base.metadata.create_all(bind=engine)

def get_db():
    """Dependency to get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """Initialize database with sample data"""
    create_tables()
    
    # Add sample data for development
    db = SessionLocal()
    try:
        from models import User, Pet, HealthLog
        from datetime import datetime
        
        # Check if sample user already exists
        existing_user = db.query(User).filter(User.email == "demo@petcare.com").first()
        if not existing_user:
            # Create sample user
            sample_user = User(
                id="user1",
                email="demo@petcare.com",
                name="Demo User",
                password_hash="hashed_password_here"
            )
            db.add(sample_user)
            
            # Create sample pet
            sample_pet = Pet(
                id="pet1",
                user_id="user1",
                name="Buddy",
                breed="Golden Retriever",
                age=3
            )
            db.add(sample_pet)
            
            # Create sample health log
            sample_log = HealthLog(
                id="log1",
                pet_id="pet1",
                log_type="food",
                description="Fed morning kibble - 2 cups",
                log_date=datetime.now()
            )
            db.add(sample_log)
            
            db.commit()
            print("Sample data created successfully!")
        else:
            print("Sample data already exists.")
            
    except Exception as e:
        print(f"Error creating sample data: {e}")
        db.rollback()
    finally:
        db.close()