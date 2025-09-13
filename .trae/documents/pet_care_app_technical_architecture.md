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

**Care Reminders**
```
POST /api/reminders
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| reminder_type | string | true | Type: 'weight', 'deworming', 'bathing', 'vaccination', 'grooming' |
| title | string | true | Reminder title |
| description | string | false | Reminder description |
| frequency | string | true | 'daily', 'weekly', 'monthly', 'yearly', 'custom' |
| frequency_value | number | false | Custom frequency value (for custom type) |
| frequency_unit | string | false | Custom frequency unit: 'days', 'weeks', 'months' |
| start_date | string | true | Start date (ISO format) |
| is_active | boolean | false | Whether reminder is active (default: true) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Reminder identifier |
| pet_id | string | Associated pet ID |
| reminder_type | string | Reminder type |
| next_due_date | string | Next due date |
| is_active | boolean | Reminder status |

```
GET /api/reminders/pet/{pet_id}
```
Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| reminders | array | List of pet reminders |
| overdue | array | Overdue reminders |
| upcoming | array | Upcoming reminders (next 7 days) |

```
PUT /api/reminders/{reminder_id}/complete
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| completion_date | string | true | Completion date (ISO format) |
| notes | string | false | Completion notes |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Reminder identifier |
| next_due_date | string | Next scheduled due date |
| last_completed | string | Last completion date |

**Diet Recommendations**
```
GET /api/diet/recommendations/{pet_id}
```
Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| daily_calories | number | Recommended daily calories |
| meal_frequency | number | Recommended meals per day |
| food_types | array | Recommended food types |
| ingredients_to_avoid | array | Ingredients to avoid |
| supplements | array | Recommended supplements |
| feeding_schedule | array | Suggested feeding times |
| portion_size | object | Portion size recommendations |

```
POST /api/diet/custom-plan
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| dietary_restrictions | array | false | List of dietary restrictions |
| health_goals | array | false | Health goals: 'weight_loss', 'weight_gain', 'maintenance' |
| activity_level | string | true | 'low', 'moderate', 'high' |
| current_weight | float | true | Current weight in kg |
| target_weight | float | false | Target weight in kg |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| plan_id | string | Diet plan identifier |
| daily_calories | number | Customized daily calories |
| meal_plan | object | Detailed meal plan |
| timeline | object | Expected timeline for goals |

**Exercise Plans**
```
GET /api/exercise/recommendations/{pet_id}
```
Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| daily_exercise_minutes | number | Recommended daily exercise |
| exercise_types | array | Suitable exercise types |
| intensity_level | string | Recommended intensity |
| activities | array | Specific activity recommendations |
| restrictions | array | Exercise restrictions |

```
POST /api/exercise/plan
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| fitness_goals | array | false | Goals: 'weight_loss', 'muscle_building', 'endurance' |
| available_time | number | true | Available exercise time per day (minutes) |
| owner_activity_level | string | true | Owner's activity level: 'low', 'moderate', 'high' |
| environment | string | true | 'indoor', 'outdoor', 'both' |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| plan_id | string | Exercise plan identifier |
| weekly_schedule | array | Weekly exercise schedule |
| activities | array | Detailed activity instructions |
| progress_tracking | object | Metrics to track |

```
POST /api/exercise/log
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| activity_type | string | true | Type of exercise performed |
| duration_minutes | number | true | Exercise duration |
| intensity | string | true | 'low', 'moderate', 'high' |
| date | string | true | Exercise date (ISO format) |
| notes | string | false | Additional notes |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Exercise log identifier |
| calories_burned | number | Estimated calories burned |
| progress_update | object | Progress towards goals |

**Pet Matching**
```
GET /api/matching/compatible-pets/{pet_id}
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| radius | float | false | Search radius in km (default: 10) |
| age_range | string | false | Preferred age range: 'puppy', 'adult', 'senior', 'any' |
| size_preference | string | false | Size preference: 'small', 'medium', 'large', 'any' |
| activity_level | string | false | Activity level match: 'low', 'moderate', 'high', 'any' |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| matches | array | Compatible pet profiles |
| compatibility_score | number | Compatibility score (0-100) |
| match_reasons | array | Reasons for compatibility |
| owner_contact | object | Owner contact information (if permitted) |

```
POST /api/matching/playdate-request
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| requester_pet_id | string | true | Requesting pet ID |
| target_pet_id | string | true | Target pet ID |
| proposed_date | string | true | Proposed playdate date |
| location_preference | string | false | Preferred location |
| message | string | false | Message to other owner |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| request_id | string | Playdate request identifier |
| status | string | Request status: 'pending', 'accepted', 'declined' |
| created_at | string | Request creation time |

**Local Events**
```
GET /api/events/nearby
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| latitude | float | true | User's latitude |
| longitude | float | true | User's longitude |
| radius | float | false | Search radius in km (default: 25) |
| event_type | string | false | Event type filter |
| date_from | string | false | Start date filter |
| date_to | string | false | End date filter |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| events | array | List of nearby pet events |
| total_count | number | Total events found |
| categories | array | Available event categories |

```
POST /api/events
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| title | string | true | Event title |
| description | string | true | Event description |
| event_type | string | true | Type: 'meetup', 'training', 'competition', 'adoption', 'social' |
| date_time | string | true | Event date and time |
| location_name | string | true | Location name |
| address | string | true | Event address |
| latitude | float | true | Event latitude |
| longitude | float | true | Event longitude |
| max_participants | number | false | Maximum participants |
| entry_fee | float | false | Entry fee (0 for free) |
| pet_requirements | array | false | Pet requirements |
| contact_info | object | true | Organizer contact information |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| event_id | string | Event identifier |
| status | string | Event status |
| registration_url | string | Registration link |

```
POST /api/events/{event_id}/register
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_ids | array | true | List of participating pet IDs |
| participant_count | number | true | Number of human participants |
| special_requirements | string | false | Special requirements or notes |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| registration_id | string | Registration identifier |
| confirmation_code | string | Event confirmation code |
| status | string | Registration status |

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
    PETS ||--o{ CARE_REMINDERS : has
    PETS ||--o{ DIET_PLANS : has
    PETS ||--o{ EXERCISE_PLANS : has
    PETS ||--o{ EXERCISE_LOGS : has
    PETS ||--o{ PET_MATCHES : participates
    PETS ||--o{ PLAYDATE_REQUESTS : requests
    USERS ||--o{ USER_SESSIONS : has
    USERS ||--o{ PET_FRIENDLY_LOCATIONS : submits
    USERS ||--o{ LOCATION_REVIEWS : writes
    USERS ||--o{ PET_EVENTS : organizes
    USERS ||--o{ EVENT_REGISTRATIONS : makes
    PET_FRIENDLY_LOCATIONS ||--o{ LOCATION_REVIEWS : receives
    PET_EVENTS ||--o{ EVENT_REGISTRATIONS : receives
    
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
    
    CARE_REMINDERS {
        string id PK
        string pet_id FK
        string reminder_type
        string title
        string description
        string frequency
        int frequency_value
        string frequency_unit
        date start_date
        date next_due_date
        date last_completed
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }
    
    DIET_PLANS {
        string id PK
        string pet_id FK
        int daily_calories
        int meal_frequency
        json food_types
        json ingredients_to_avoid
        json supplements
        json feeding_schedule
        json portion_size
        string activity_level
        float current_weight
        float target_weight
        json health_goals
        timestamp created_at
        timestamp updated_at
    }
    
    EXERCISE_PLANS {
        string id PK
        string pet_id FK
        int daily_exercise_minutes
        json exercise_types
        string intensity_level
        json activities
        json restrictions
        json fitness_goals
        int available_time
        string owner_activity_level
        string environment
        json weekly_schedule
        timestamp created_at
        timestamp updated_at
    }
    
    EXERCISE_LOGS {
        string id PK
        string pet_id FK
        string activity_type
        int duration_minutes
        string intensity
        date exercise_date
        int calories_burned
        string notes
        timestamp created_at
    }
    
    PET_MATCHES {
        string id PK
        string pet_id FK
        string matched_pet_id FK
        int compatibility_score
        json match_reasons
        string status
        timestamp created_at
    }
    
    PLAYDATE_REQUESTS {
        string id PK
        string requester_pet_id FK
        string target_pet_id FK
        date proposed_date
        string location_preference
        string message
        string status
        timestamp created_at
        timestamp updated_at
    }
    
    PET_EVENTS {
        string id PK
        string organizer_id FK
        string title
        string description
        string event_type
        timestamp date_time
        string location_name
        string address
        float latitude
        float longitude
        int max_participants
        float entry_fee
        json pet_requirements
        json contact_info
        string status
        timestamp created_at
        timestamp updated_at
    }
    
    EVENT_REGISTRATIONS {
        string id PK
        string event_id FK
        string user_id FK
        json pet_ids
        int participant_count
        string special_requirements
        string confirmation_code
        string status
        timestamp created_at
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

**Care Reminders Table**
```sql
CREATE TABLE care_reminders (
    id TEXT PRIMARY KEY,
    pet_id TEXT NOT NULL,
    reminder_type TEXT NOT NULL CHECK (reminder_type IN ('weight', 'deworming', 'bathing', 'vaccination', 'grooming')),
    title TEXT NOT NULL,
    description TEXT,
    frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly', 'custom')),
    frequency_value INTEGER,
    frequency_unit TEXT CHECK (frequency_unit IN ('days', 'weeks', 'months')),
    start_date DATE NOT NULL,
    next_due_date DATE NOT NULL,
    last_completed DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

CREATE INDEX idx_care_reminders_pet_id ON care_reminders(pet_id);
CREATE INDEX idx_care_reminders_next_due_date ON care_reminders(next_due_date);
CREATE INDEX idx_care_reminders_type ON care_reminders(reminder_type);
```

**Diet Plans Table**
```sql
CREATE TABLE diet_plans (
    id TEXT PRIMARY KEY,
    pet_id TEXT NOT NULL,
    daily_calories INTEGER NOT NULL,
    meal_frequency INTEGER NOT NULL DEFAULT 2,
    food_types TEXT, -- JSON string
    ingredients_to_avoid TEXT, -- JSON string
    supplements TEXT, -- JSON string
    feeding_schedule TEXT, -- JSON string
    portion_size TEXT, -- JSON string
    activity_level TEXT CHECK (activity_level IN ('low', 'moderate', 'high')),
    current_weight REAL,
    target_weight REAL,
    health_goals TEXT, -- JSON string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

CREATE INDEX idx_diet_plans_pet_id ON diet_plans(pet_id);
```

**Exercise Plans Table**
```sql
CREATE TABLE exercise_plans (
    id TEXT PRIMARY KEY,
    pet_id TEXT NOT NULL,
    daily_exercise_minutes INTEGER NOT NULL,
    exercise_types TEXT, -- JSON string
    intensity_level TEXT CHECK (intensity_level IN ('low', 'moderate', 'high')),
    activities TEXT, -- JSON string
    restrictions TEXT, -- JSON string
    fitness_goals TEXT, -- JSON string
    available_time INTEGER NOT NULL,
    owner_activity_level TEXT CHECK (owner_activity_level IN ('low', 'moderate', 'high')),
    environment TEXT CHECK (environment IN ('indoor', 'outdoor', 'both')),
    weekly_schedule TEXT, -- JSON string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

CREATE INDEX idx_exercise_plans_pet_id ON exercise_plans(pet_id);
```

**Exercise Logs Table**
```sql
CREATE TABLE exercise_logs (
    id TEXT PRIMARY KEY,
    pet_id TEXT NOT NULL,
    activity_type TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL,
    intensity TEXT CHECK (intensity IN ('low', 'moderate', 'high')),
    exercise_date DATE NOT NULL,
    calories_burned INTEGER,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

CREATE INDEX idx_exercise_logs_pet_id ON exercise_logs(pet_id);
CREATE INDEX idx_exercise_logs_date ON exercise_logs(exercise_date DESC);
```

**Pet Matches Table**
```sql
CREATE TABLE pet_matches (
    id TEXT PRIMARY KEY,
    pet_id TEXT NOT NULL,
    matched_pet_id TEXT NOT NULL,
    compatibility_score INTEGER CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
    match_reasons TEXT, -- JSON string
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'blocked')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE,
    FOREIGN KEY (matched_pet_id) REFERENCES pets(id) ON DELETE CASCADE,
    UNIQUE(pet_id, matched_pet_id)
);

CREATE INDEX idx_pet_matches_pet_id ON pet_matches(pet_id);
CREATE INDEX idx_pet_matches_matched_pet_id ON pet_matches(matched_pet_id);
```

**Playdate Requests Table**
```sql
CREATE TABLE playdate_requests (
    id TEXT PRIMARY KEY,
    requester_pet_id TEXT NOT NULL,
    target_pet_id TEXT NOT NULL,
    proposed_date DATE NOT NULL,
    location_preference TEXT,
    message TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (requester_pet_id) REFERENCES pets(id) ON DELETE CASCADE,
    FOREIGN KEY (target_pet_id) REFERENCES pets(id) ON DELETE CASCADE
);

CREATE INDEX idx_playdate_requests_requester ON playdate_requests(requester_pet_id);
CREATE INDEX idx_playdate_requests_target ON playdate_requests(target_pet_id);
CREATE INDEX idx_playdate_requests_status ON playdate_requests(status);
```

**Pet Events Table**
```sql
CREATE TABLE pet_events (
    id TEXT PRIMARY KEY,
    organizer_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    event_type TEXT NOT NULL CHECK (event_type IN ('meetup', 'training', 'competition', 'adoption', 'social')),
    date_time DATETIME NOT NULL,
    location_name TEXT NOT NULL,
    address TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    max_participants INTEGER,
    entry_fee REAL DEFAULT 0,
    pet_requirements TEXT, -- JSON string
    contact_info TEXT NOT NULL, -- JSON string
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'completed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_pet_events_organizer ON pet_events(organizer_id);
CREATE INDEX idx_pet_events_date_time ON pet_events(date_time);
CREATE INDEX idx_pet_events_coordinates ON pet_events(latitude, longitude);
```

**Event Registrations Table**
```sql
CREATE TABLE event_registrations (
    id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    pet_ids TEXT NOT NULL, -- JSON string
    participant_count INTEGER NOT NULL DEFAULT 1,
    special_requirements TEXT,
    confirmation_code TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'attended')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES pet_events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE(event_id, user_id)
);

CREATE INDEX idx_event_registrations_event ON event_registrations(event_id);
CREATE INDEX idx_event_registrations_user ON event_registrations(user_id);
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

-- Sample care reminders
INSERT INTO care_reminders (id, pet_id, reminder_type, title, frequency, start_date, next_due_date, is_active) VALUES
('rem1', 'pet1', 'vaccination', 'Annual Vaccination', 'yearly', '2024-01-15', '2025-01-15', true),
('rem2', 'pet1', 'deworming', 'Quarterly Deworming', 'custom', '2024-01-01', '2024-04-01', true),
('rem3', 'pet2', 'bathing', 'Monthly Bath', 'monthly', '2024-01-01', '2024-02-01', true),
('rem4', 'pet3', 'weight', 'Weekly Weight Check', 'weekly', '2024-01-01', '2024-01-08', true);

-- Sample diet plans
INSERT INTO diet_plans (id, pet_id, daily_calories, meal_frequency, activity_level, current_weight, target_weight) VALUES
('diet1', 'pet1', 1200, 2, 'moderate', 25.5, 23.0),
('diet2', 'pet2', 800, 3, 'high', 8.2, 8.5),
('diet3', 'pet3', 600, 2, 'low', 4.1, 4.0);

-- Sample exercise plans
INSERT INTO exercise_plans (id, pet_id, daily_exercise_minutes, intensity_level, available_time, owner_activity_level, environment) VALUES
('ex1', 'pet1', 60, 'moderate', 90, 'moderate', 'both'),
('ex2', 'pet2', 45, 'high', 60, 'high', 'outdoor'),
('ex3', 'pet3', 20, 'low', 30, 'low', 'indoor');

-- Sample exercise logs
INSERT INTO exercise_logs (id, pet_id, activity_type, duration_minutes, intensity, exercise_date, calories_burned) VALUES
('log1', 'pet1', 'Walking', 30, 'moderate', '2024-01-15', 150),
('log2', 'pet1', 'Playing fetch', 20, 'high', '2024-01-15', 120),
('log3', 'pet2', 'Running', 25, 'high', '2024-01-15', 200),
('log4', 'pet3', 'Indoor play', 15, 'low', '2024-01-15', 50);

-- Sample pet matches
INSERT INTO pet_matches (id, pet_id, matched_pet_id, compatibility_score, status) VALUES
('match1', 'pet1', 'pet2', 85, 'active'),
('match2', 'pet2', 'pet3', 70, 'active'),
('match3', 'pet1', 'pet3', 60, 'active');

-- Sample playdate requests
INSERT INTO playdate_requests (id, requester_pet_id, target_pet_id, proposed_date, location_preference, message, status) VALUES
('req1', 'pet1', 'pet2', '2024-01-20', 'Central Park', 'Would love to have our dogs play together!', 'pending'),
('req2', 'pet2', 'pet3', '2024-01-22', 'Local dog park', 'My dog is very friendly and loves to play.', 'accepted');

-- Sample pet events
INSERT INTO pet_events (id, organizer_id, title, description, event_type, date_time, location_name, address, latitude, longitude, max_participants, entry_fee, status) VALUES
('event1', 'user1', 'Weekend Dog Meetup', 'Casual meetup for dogs and their owners', 'meetup', '2024-01-27 14:00:00', 'Riverside Park', '123 Park Ave, City', 40.7829, -73.9654, 20, 0, 'active'),
('event2', 'user2', 'Basic Obedience Training', 'Learn basic commands and training techniques', 'training', '2024-02-03 10:00:00', 'Pet Training Center', '456 Main St, City', 40.7589, -73.9851, 10, 25.00, 'active'),
('event3', 'user3', 'Annual Pet Adoption Fair', 'Find your new best friend!', 'adoption', '2024-02-10 11:00:00', 'Community Center', '789 Community Blvd, City', 40.7505, -73.9934, 100, 0, 'active');

-- Sample event registrations
INSERT INTO event_registrations (id, event_id, user_id, pet_ids, participant_count, confirmation_code, status) VALUES
('reg1', 'event1', 'user2', '["pet2"]', 1, 'CONF001', 'confirmed'),
('reg2', 'event1', 'user3', '["pet3"]', 1, 'CONF002', 'confirmed'),
('reg3', 'event2', 'user1', '["pet1"]', 1, 'CONF003', 'confirmed'),
('reg4', 'event3', 'user1', '[]', 2, 'CONF004', 'confirmed');
```
