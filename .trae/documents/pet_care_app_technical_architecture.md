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
- Backend: FastAPI + Python + Pydantic + CORS middleware
- Database: SQLite (file-based)
- External Services: OpenAI API (GPT-3.5-turbo)

## 3. Route Definitions
| Route | Purpose |
|-------|----------|
| / | Dashboard page with health overview cards showing vaccinations, medications, appointments, and health scores |
| /pet/[id] | Individual pet profile with comprehensive health metrics, weight tracking, and status indicators |
| /vaccinations | Vaccination tracker with schedule management and due date reminders |
| /medications | Medication manager with active medications and dosage schedules |
| /appointments | Appointment scheduler for vet visits and health checkups |
| /health-scoring | Health assessment page with scoring system and trend analysis |
| /add-pet | Detailed pet registration form with health baseline setup |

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
| weight | number | true | Pet's weight |
| photo_url | string | false | URL to pet's photo |
| last_checkup | string | false | Last vet checkup date |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Unique pet identifier |
| name | string | Pet's name |
| breed | string | Pet's breed |
| age | number | Pet's age |
| weight | number | Pet's weight |
| health_score | number | Calculated health score (0-100) |
| created_at | string | Creation timestamp |

**Vaccination Management**
```
POST /api/vaccinations
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| vaccine_name | string | true | Vaccination name (e.g., 'Rabies booster') |
| due_date | string | true | Due date (ISO format) |
| status | string | true | Status: 'due', 'completed', 'overdue' |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Vaccination record identifier |
| pet_id | string | Associated pet ID |
| vaccine_name | string | Vaccination name |
| due_date | string | Due date |
| status | string | Current status |

**Medication Management**
```
POST /api/medications
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| medication_name | string | true | Medication name |
| dosage | string | true | Dosage information |
| frequency | string | true | Frequency (e.g., 'twice daily') |
| next_dose | string | true | Next dose time |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Medication record identifier |
| pet_id | string | Associated pet ID |
| medication_name | string | Medication name |
| dosage | string | Dosage information |
| next_dose | string | Next scheduled dose |

**Appointment Management**
```
POST /api/appointments
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| appointment_date | string | true | Appointment date and time |
| vet_name | string | true | Veterinarian name |
| purpose | string | true | Appointment purpose |
| status | string | true | Status: 'scheduled', 'completed', 'cancelled' |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| id | string | Appointment identifier |
| pet_id | string | Associated pet ID |
| appointment_date | string | Scheduled date and time |
| vet_name | string | Veterinarian name |
| purpose | string | Appointment purpose |

**AI Recommendations**
```
POST /api/ai/recommendations
```
Request:
| Param Name | Param Type | isRequired | Description |
|------------|------------|------------|-------------|
| pet_id | string | true | Pet identifier |
| question | string | false | Specific question (optional) |

Response:
| Param Name | Param Type | Description |
|------------|------------|-------------|
| recommendations | array | List of AI-generated advice |
| confidence | number | Confidence score (0-1) |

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

## 5. Server Architecture Diagram

```mermaid
graph TD
    A[Next.js Frontend] --> B[FastAPI Router]
    B --> C[Pydantic Models]
    C --> D[Business Logic Layer]
    D --> E[Database Layer]
    D --> F[AI Service Layer]
    E --> G[(SQLite Database)]
    F --> H[OpenAI API]
    
    subgraph "FastAPI Backend"
        B
        C
        D
        E
        F
    end
```

## 6. Data Model

### 6.1 Data Model Definition

```mermaid
erDiagram
    USERS ||--o{ PETS : owns
    PETS ||--o{ VACCINATIONS : has
    PETS ||--o{ MEDICATIONS : has
    PETS ||--o{ APPOINTMENTS : has
    PETS ||--o{ HEALTH_SCORES : has
    
    USERS {
        string id PK
        string email
        string name
        string password_hash
        datetime created_at
    }
    
    PETS {
        string id PK
        string user_id FK
        string name
        string breed
        integer age
        float weight
        string photo_url
        datetime last_checkup
        integer health_score
        datetime created_at
    }
    
    VACCINATIONS {
        string id PK
        string pet_id FK
        string vaccine_name
        datetime due_date
        string status
        datetime created_at
    }
    
    MEDICATIONS {
        string id PK
        string pet_id FK
        string medication_name
        string dosage
        string frequency
        datetime next_dose
        string status
        datetime created_at
    }
    
    APPOINTMENTS {
        string id PK
        string pet_id FK
        datetime appointment_date
        string vet_name
        string purpose
        string status
        datetime created_at
    }
    
    HEALTH_SCORES {
        string id PK
        string pet_id FK
        integer score
        string assessment
        datetime recorded_at
    }
```

### 6.2 Data Definition Language

**Users Table**
```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
```

**Pets Table**
```sql
CREATE TABLE pets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    breed TEXT NOT NULL,
    age INTEGER NOT NULL,
    photo_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX idx_pets_user_id ON pets(user_id);
```

**Health Logs Table**
```sql
CREATE TABLE health_logs (
    id TEXT PRIMARY KEY,
    pet_id TEXT NOT NULL,
    log_type TEXT NOT NULL CHECK (log_type IN ('food', 'water', 'symptoms')),
    description TEXT NOT NULL,
    log_date DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id)
);

CREATE INDEX idx_health_logs_pet_id ON health_logs(pet_id);
CREATE INDEX idx_health_logs_date ON health_logs(log_date DESC);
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
```