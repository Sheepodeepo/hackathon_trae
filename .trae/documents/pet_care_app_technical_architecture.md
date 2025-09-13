# Pet Care App - Technical Architecture Document

## 1. Architecture Design

```mermaid
graph TD
    A[User Browser] --> B[Next.js Frontend]
    B --> C[FastAPI Backend]
    C --> D[SQLite Database]
    C --> E[OpenAI API]
    
    subgraph "Frontend Layer"
        B
        F[Tailwind CSS]
        G[Shadcn/ui Components]
        H[React Hook Form]
        I[SWR Data Fetching]
    end
    
    subgraph "Backend Layer"
        C
        J[Pydantic Validation]
        K[CORS Middleware]
    end
    
    subgraph "Data Layer"
        D
    end
    
    subgraph "External Services"
        E
    end
```

## 2. Technology Description
- Frontend: Next.js@14 + TypeScript + Tailwind CSS + Shadcn/ui + React Hook Form + SWR
- Backend: FastAPI + Python + Pydantic + CORS middleware + JWT Authentication + Passlib
- Database: SQLite (file-based)
- External Services: OpenAI API (GPT-3.5-turbo), Google Maps API (for location services)
- Authentication: JWT tokens with bcrypt password hashing
- Data Analysis: Pandas + NumPy for statistical analysis
- Charts: Chart.js integration for frontend visualization
- Geolocation: Geopy for distance calculations and location processing

## 3. Route Definitions
| Route | Purpose |
|-------|----------|
| / | Dashboard page, displays pet overview and quick actions |
| /pet/[id] | Individual pet profile with health history and AI recommendations |
| /health-log | Health logging form for food, water, and symptoms |
| /community | Community feed for sharing pet updates |
| /add-pet | Form to register a new pet |
| /ai-recommendations | Dedicated page for AI-generated pet care advice |
| /pet-map | Pet-friendly locations map with search and filtering |
| /location/[id] | Individual location details with reviews and photos |
| /add-location | Form to submit new pet-friendly locations |

## 4. API Definitions

### 4.1 Core API

**Pet Management**
```
POST /api/pets
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| name | string | true | Pet's name |
| breed | string | true | Pet's breed |
| age | number | true | Pet's age in years |
| photo_url | string | false | URL to pet's photo |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Unique pet identifier |
| name | string | Pet's name |
| breed | string | Pet's breed |
| age | number | Pet's age |
| created_at | string | Creation timestamp |

**Health Logging**
```
POST /api/health-logs
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| log_type | string | true | Type: 'food', 'water', 'symptoms' |
| description | string | true | Log description |
| date | string | true | Log date (ISO format) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Log entry identifier |
| pet_id | string | Associated pet ID |
| log_type | string | Log type |
| description | string | Log description |
| date | string | Log date |

**User Authentication**
```
POST /api/auth/register
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | true | User email address |
| password | string | true | User password (min 8 chars) |
| name | string | true | User display name |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| access_token | string | JWT access token |
| token_type | string | Token type (bearer) |
| user | object | User information |

```
POST /api/auth/login
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| email | string | true | User email |
| password | string | true | User password |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| access_token | string | JWT access token |
| token_type | string | Token type (bearer) |
| user | object | User information |

**Data Analytics**
```
GET /api/analytics/health-trends/{pet_id}
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| period | string | false | Time period: 'week', 'month', 'year' |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| trends | object | Health trend data by category |
| statistics | object | Summary statistics |
| charts | object | Chart data for visualization |

```
GET /api/analytics/dashboard/{user_id}
```
Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| total_pets | number | Total number of pets |
| recent_logs | array | Recent health log summary |
| health_score | number | Overall health score |
| alerts | array | Health alerts and reminders |

**Advanced AI Features**
```
POST /api/ai/symptom-analysis
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| symptoms | array | List of observed symptoms |
| severity | string | true | 'mild', 'moderate', 'severe' |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| analysis | object | AI symptom analysis |
| recommendations | array | Specific care recommendations |
| urgency | string | Urgency level |
| vet_required | boolean | Whether vet visit is recommended |

```
POST /api/ai/care-plan
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| goals | array | false | Specific care goals |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| plan | object | Personalized care plan |
| schedule | array | Daily/weekly care schedule |
| milestones | array | Health milestones to track |

**AI Recommendations (Enhanced)**
```
POST /api/ai/recommendations
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| question | string | false | Specific question (optional) |
| context | string | false | Additional context |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| recommendations | array | List of AI-generated advice |
| confidence | number | Confidence score (0-1) |
| sources | array | Information sources used |

**Community Posts**
```
POST /api/posts
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| content | string | true | Post content |
| pet_id | string | false | Associated pet ID |
| image_url | string | false | Post image URL |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Post identifier |
| content | string | Post content |
| created_at | string | Creation timestamp |
| author | string | Post author |

**Pet-Friendly Locations**
```
GET /api/locations/nearby
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| latitude | float | true | User's current latitude |
| longitude | float | true | User's current longitude |
| radius | float | false | Search radius in kilometers (default: 5) |
| category | string | false | Location category filter |
| rating_min | float | false | Minimum rating filter (1-5) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| locations | array | List of nearby pet-friendly locations |
| total_count | number | Total number of locations found |
| search_radius | float | Actual search radius used |

```
POST /api/locations
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| name | string | true | Location name |
| address | string | true | Full address |
| latitude | float | true | Location latitude |
| longitude | float | true | Location longitude |
| category | string | true | Category: 'park', 'restaurant', 'hotel', 'store', 'vet', 'grooming' |
| description | string | false | Location description |
| phone | string | false | Contact phone number |
| website | string | false | Website URL |
| amenities | array | false | List of pet amenities |
| photos | array | false | Array of photo URLs |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Location identifier |
| name | string | Location name |
| status | string | Approval status |
| created_at | string | Creation timestamp |

```
GET /api/locations/{location_id}
```
Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Location identifier |
| name | string | Location name |
| address | string | Full address |
| coordinates | object | Latitude and longitude |
| category | string | Location category |
| description | string | Location description |
| amenities | array | Pet amenities available |
| photos | array | Location photos |
| rating | float | Average rating (1-5) |
| review_count | number | Total number of reviews |
| reviews | array | Recent reviews |

**Location Reviews**
```
POST /api/locations/{location_id}/reviews
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| rating | float | true | Rating (1-5) |
| comment | string | false | Review comment |
| photos | array | false | Review photos |
| visit_date | string | false | Date of visit |
| pet_types | array | false | Types of pets brought |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Review identifier |
| rating | float | Review rating |
| comment | string | Review comment |
| created_at | string | Creation timestamp |
| author | string | Review author name |

```
GET /api/locations/{location_id}/reviews
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| page | number | false | Page number (default: 1) |
| limit | number | false | Reviews per page (default: 10) |
| sort | string | false | Sort by: 'newest', 'oldest', 'rating_high', 'rating_low' |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| reviews | array | List of reviews |
| pagination | object | Pagination information |
| average_rating | float | Average rating for location |

**Location Search & Filtering**
```
GET /api/locations/search
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| query | string | false | Search query (name, address) |
| latitude | float | false | Center latitude for distance sorting |
| longitude | float | false | Center longitude for distance sorting |
| category | string | false | Category filter |
| amenities | array | false | Required amenities filter |
| rating_min | float | false | Minimum rating filter |
| max_distance | float | false | Maximum distance in km |
| page | number | false | Page number |
| limit | number | false | Results per page |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| locations | array | Filtered location results |
| pagination | object | Pagination information |
| filters_applied | object | Summary of applied filters |

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[Next.js Frontend] --> B[FastAPI Router]
    B --> C[JWT Middleware]
    C --> D[Pydantic Models]
    D --> E[Business Logic Layer]
    E --> F[Database Layer]
    E --> G[AI Service Layer]
    E --> H[Analytics Service]
    E --> I[Auth Service]
    E --> N[Location Service]
    F --> J[(SQLite Database)]
    G --> K[OpenAI API]
    H --> L[Pandas/NumPy]
    I --> M[JWT Tokens]
    N --> O[Google Maps API]
    N --> P[Geopy Library]
    
    subgraph "FastAPI Backend"
        B
        C
        D
        E
        F
        G
        H
        I
        N
    end
    
    subgraph "Data Processing"
        L
        P
    end
    
    subgraph "Authentication"
        M
    end
    
    subgraph "External Location Services"
        O
    end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USERS ||--o{ PETS : owns
    PETS ||--o{ HEALTH_LOGS : has
    USERS ||--o{ POSTS : creates
    PETS ||--o{ POSTS : features
    PETS ||--o{ CARE_PLANS : has
    PETS ||--o{ SYMPTOM_ANALYSES : has
    USERS ||--o{ USER_SESSIONS : has
    USERS ||--o{ PET_FRIENDLY_LOCATIONS : submits
    USERS ||--o{ LOCATION_REVIEWS : writes
    PET_FRIENDLY_LOCATIONS ||--o{ LOCATION_REVIEWS : receives
    
    USERS {
        string id PK
        string email
        string name
        string password_hash
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    USER_SESSIONS {
        string id PK
        string user_id FK
        string token_hash
        datetime expires_at
        datetime created_at
    }
    
    PETS {
        string id PK
        string user_id FK
        string name
        string breed
        integer age
        string photo_url
        float weight
        string gender
        datetime created_at
        datetime updated_at
    }
    
    HEALTH_LOGS {
        string id PK
        string pet_id FK
        string log_type
        string description
        float value
        string unit
        datetime log_date
        datetime created_at
    }
    
    CARE_PLANS {
        string id PK
        string pet_id FK
        string title
        text description
        json schedule
        json milestones
        string status
        datetime created_at
        datetime updated_at
    }
    
    SYMPTOM_ANALYSES {
        string id PK
        string pet_id FK
        json symptoms
        string severity
        text analysis
        json recommendations
        string urgency
        boolean vet_required
        datetime created_at
    }
    
    POSTS {
        string id PK
        string user_id FK
        string pet_id FK
        string content
        string image_url
        datetime created_at
    }
    
    PET_FRIENDLY_LOCATIONS {
        string id PK
        string user_id FK
        string name
        string address
        float latitude
        float longitude
        string category
        text description
        string phone
        string website
        json amenities
        json photos
        float avg_rating
        integer review_count
        string status
        datetime created_at
        datetime updated_at
    }
    
    LOCATION_REVIEWS {
        string id PK
        string location_id FK
        string user_id FK
        float rating
        text comment
        json photos
        date visit_date
        json pet_types
        datetime created_at
        datetime updated_at
    }
```

### 6.2 Data Definition Language

**Users Table (Enhanced)**
```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(is_active);
```

**User Sessions Table**
```sql
CREATE TABLE user_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_sessions_token ON user_sessions(token_hash);
CREATE INDEX idx_sessions_expires ON user_sessions(expires_at);
```

**Pets Table (Enhanced)**
```sql
CREATE TABLE pets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    breed TEXT NOT NULL,
    age INTEGER NOT NULL,
    photo_url TEXT,
    weight REAL,
    gender TEXT CHECK (gender IN ('male', 'female', 'unknown')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_pets_user_id ON pets(user_id);
CREATE INDEX idx_pets_breed ON pets(breed);
```

**Health Logs Table (Enhanced)**
```sql
CREATE TABLE health_logs (
    id TEXT PRIMARY KEY,
    pet_id TEXT NOT NULL,
    log_type TEXT NOT NULL CHECK (log_type IN ('food', 'water', 'symptoms', 'exercise', 'medication', 'weight', 'temperature')),
    description TEXT NOT NULL,
    value REAL,
    unit TEXT,
    log_date DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

CREATE INDEX idx_health_logs_pet_id ON health_logs(pet_id);
CREATE INDEX idx_health_logs_date ON health_logs(log_date DESC);
CREATE INDEX idx_health_logs_type ON health_logs(log_type);
```

**Care Plans Table**
```sql
CREATE TABLE care_plans (
    id TEXT PRIMARY KEY,
    pet_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    schedule TEXT, -- JSON string
    milestones TEXT, -- JSON string
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

CREATE INDEX idx_care_plans_pet_id ON care_plans(pet_id);
CREATE INDEX idx_care_plans_status ON care_plans(status);
```

**Symptom Analyses Table**
```sql
CREATE TABLE symptom_analyses (
    id TEXT PRIMARY KEY,
    pet_id TEXT NOT NULL,
    symptoms TEXT NOT NULL, -- JSON string
    severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe')),
    analysis TEXT,
    recommendations TEXT, -- JSON string
    urgency TEXT DEFAULT 'low' CHECK (urgency IN ('low', 'medium', 'high', 'emergency')),
    vet_required BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

CREATE INDEX idx_symptom_analyses_pet_id ON symptom_analyses(pet_id);
CREATE INDEX idx_symptom_analyses_severity ON symptom_analyses(severity);
CREATE INDEX idx_symptom_analyses_urgency ON symptom_analyses(urgency);
```

**Posts Table**
```sql
CREATE TABLE posts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    pet_id TEXT,
    content TEXT NOT NULL,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (pet_id) REFERENCES pets(id)
);

CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX idx_posts_user_id ON posts(user_id);
```

**Pet-Friendly Locations Table**
```sql
CREATE TABLE pet_friendly_locations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('park', 'restaurant', 'hotel', 'store', 'vet', 'grooming', 'beach', 'trail', 'cafe')),
    description TEXT,
    phone TEXT,
    website TEXT,
    amenities TEXT, -- JSON string: ["water_bowls", "leash_free_area", "pet_menu", "outdoor_seating"]
    photos TEXT, -- JSON string: ["url1", "url2"]
    avg_rating REAL DEFAULT 0.0,
    review_count INTEGER DEFAULT 0,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_locations_coordinates ON pet_friendly_locations(latitude, longitude);
CREATE INDEX idx_locations_category ON pet_friendly_locations(category);
CREATE INDEX idx_locations_rating ON pet_friendly_locations(avg_rating DESC);
CREATE INDEX idx_locations_status ON pet_friendly_locations(status);
CREATE INDEX idx_locations_user_id ON pet_friendly_locations(user_id);
```

**Location Reviews Table**
```sql
CREATE TABLE location_reviews (
    id TEXT PRIMARY KEY,
    location_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    rating REAL NOT NULL CHECK (rating >= 1.0 AND rating <= 5.0),
    comment TEXT,
    photos TEXT, -- JSON string: ["url1", "url2"]
    visit_date DATE,
    pet_types TEXT, -- JSON string: ["dog", "cat"]
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (location_id) REFERENCES pet_friendly_locations(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(location_id, user_id) -- One review per user per location
);

CREATE INDEX idx_reviews_location_id ON location_reviews(location_id);
CREATE INDEX idx_reviews_user_id ON location_reviews(user_id);
CREATE INDEX idx_reviews_rating ON location_reviews(rating DESC);
CREATE INDEX idx_reviews_created_at ON location_reviews(created_at DESC);
```

**Triggers for Rating Updates**
```sql
-- Trigger to update average rating when review is added
CREATE TRIGGER update_location_rating_insert
AFTER INSERT ON location_reviews
BEGIN
    UPDATE pet_friendly_locations 
    SET avg_rating = (
        SELECT AVG(rating) 
        FROM location_reviews 
        WHERE location_id = NEW.location_id
    ),
    review_count = (
        SELECT COUNT(*) 
        FROM location_reviews 
        WHERE location_id = NEW.location_id
    ),
    updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.location_id;
END;

-- Trigger to update average rating when review is updated
CREATE TRIGGER update_location_rating_update
AFTER UPDATE ON location_reviews
BEGIN
    UPDATE pet_friendly_locations 
    SET avg_rating = (
        SELECT AVG(rating) 
        FROM location_reviews 
        WHERE location_id = NEW.location_id
    ),
    updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.location_id;
END;

-- Trigger to update average rating when review is deleted
CREATE TRIGGER update_location_rating_delete
AFTER DELETE ON location_reviews
BEGIN
    UPDATE pet_friendly_locations 
    SET avg_rating = COALESCE((
        SELECT AVG(rating) 
        FROM location_reviews 
        WHERE location_id = OLD.location_id
    ), 0.0),
    review_count = (
        SELECT COUNT(*) 
        FROM location_reviews 
        WHERE location_id = OLD.location_id
    ),
    updated_at = CURRENT_TIMESTAMP
    WHERE id = OLD.location_id;
END;
```

**Initial Data**
```sql
-- Sample user for testing
INSERT INTO users (id, email, name, password_hash) 
VALUES ('user1', 'demo@petcare.com', 'Demo User', 'hashed_password_here');

-- Sample pet
INSERT INTO pets (id, user_id, name, breed, age) 
VALUES ('pet1', 'user1', 'Buddy', 'Golden Retriever', 3);

-- Sample health log
INSERT INTO health_logs (id, pet_id, log_type, description, log_date) 
VALUES ('log1', 'pet1', 'food', 'Fed morning kibble - 2 cups', datetime('now'));

-- Sample pet-friendly locations
INSERT INTO pet_friendly_locations (id, user_id, name, address, latitude, longitude, category, description, amenities, status) 
VALUES 
('loc1', 'user1', 'Central Park Dog Run', '840 5th Ave, New York, NY 10065', 40.7829, -73.9654, 'park', 'Large off-leash dog area with separate sections for large and small dogs', '["leash_free_area", "water_bowls", "waste_bags"]', 'approved'),
('loc2', 'user1', 'The Dog Cafe', '123 Pet Street, San Francisco, CA', 37.7749, -122.4194, 'cafe', 'Pet-friendly cafe with special dog menu and outdoor seating', '["pet_menu", "outdoor_seating", "water_bowls"]', 'approved'),
('loc3', 'user1', 'Happy Tails Veterinary Clinic', '456 Animal Ave, Los Angeles, CA', 34.0522, -118.2437, 'vet', 'Full-service veterinary clinic with emergency care', '["emergency_care", "parking", "grooming"]', 'approved');

-- Sample reviews
INSERT INTO location_reviews (id, location_id, user_id, rating, comment, visit_date, pet_types) 
VALUES 
('rev1', 'loc1', 'user1', 4.5, 'Great place for dogs to run and play. Very clean and well-maintained.', '2024-01-15', '["dog"]'),
('rev2', 'loc2', 'user1', 5.0, 'Amazing pet-friendly cafe! My dog loved the special treats.', '2024-01-10', '["dog"]');
```
