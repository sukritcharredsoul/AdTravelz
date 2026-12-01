# AdTravelz project report diagrams

These editable Mermaid diagrams are based on the current frontend routes, Express API, Mongoose models, and booking flow. Paste any diagram's Mermaid source into [Mermaid Live Editor](https://mermaid.live) to render it and export it as SVG or PNG for a report. GitHub also renders Mermaid blocks in Markdown.

## 1. System context diagram

Shows the system boundary and external services.

```mermaid
flowchart LR
    Visitor[Traveler or administrator]
    Browser[Web browser]
    App[AdTravelz web application]
    Stripe[Stripe Checkout]
    Email[Email service]
    Mongo[(MongoDB)]

    Visitor -->|Uses| Browser
    Browser -->|React UI and API requests| App
    App -->|Read and write users, tours, bookings, reviews| Mongo
    App -->|Create checkout session| Stripe
    App -->|Registration and login notifications| Email
    Stripe -->|Success or cancel redirect| Browser
```

## 2. Application architecture diagram

```mermaid
flowchart TB
    subgraph Client["Frontend — React + Vite"]
        Pages[Pages and dashboards]
        Components[Reusable UI components]
        Router[React Router]
        Auth[AuthContext and localStorage]
        ApiClient[Fetch / Axios API calls]
        Pages --> Components
        Router --> Pages
        Pages --> Auth
        Pages --> ApiClient
    end

    subgraph Server["Backend — Node.js + Express"]
        Middleware[CORS, JSON, cookies]
        Routes[Auth, user, tour, review routes]
        Controllers[Controllers]
        Guards[JWT and role middleware]
        Models[Mongoose models]
        PaymentEndpoint[Stripe checkout and booking endpoints]
        Middleware --> Routes
        Routes --> Guards
        Routes --> Controllers
        Controllers --> Models
        Middleware --> PaymentEndpoint
        PaymentEndpoint --> Models
    end

    ApiClient -->|HTTP / JSON| Middleware
    ApiClient -->|HTTP / JSON| PaymentEndpoint
    Models --> Mongo[(MongoDB)]
    PaymentEndpoint --> Stripe[Stripe Checkout]
    Controllers --> Email[Email service]
```

## 3. Use-case diagram

```mermaid
flowchart LR
    Traveler([Traveler])
    Admin([Administrator])
    Auth((Register or sign in))
    Browse((Browse and search tours))
    Details((View tour details and reviews))
    Book((Book a tour and pay))
    Review((Submit a review))
    Profile((Manage own profile))
    AdminTours((Create, update, and delete tours))
    AdminBookings((View all bookings))
    AdminUsers((Manage users))

    Traveler --- Auth
    Traveler --- Browse
    Traveler --- Details
    Traveler --- Book
    Traveler --- Review
    Traveler --- Profile
    Admin --- Auth
    Admin --- Browse
    Admin --- AdminTours
    Admin --- AdminBookings
    Admin --- AdminUsers
```

## 4. Data model / ER diagram

This is the logical model. Booking stores user and tour identifiers as strings. Although Tour stores references to reviews, the review controller currently writes `tourId` while the Review schema declares `productId`; verify/fix that mismatch before presenting the review relationship as fully enforced.

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string username
        string email
        string password
        string photo
        string role
        datetime createdAt
    }

    TOUR {
        ObjectId _id PK
        string title
        string city
        string address
        number distance
        string photo
        string desc
        number price
        number maxGroupSize
        boolean featured
        ObjectIdArray reviews FK
        datetime createdAt
    }

    BOOKING {
        ObjectId _id PK
        string userId
        string tourId
        datetime bookingDate
        number totalPrice
        string paymentIntentId
        string username
        string tourname
        string members
        string phone
    }

    REVIEW {
        ObjectId _id PK
        ObjectId productId FK
        string username
        string reviewText
        number rating
        datetime createdAt
    }

    USER ||--o{ BOOKING : "identified by userId"
    TOUR ||--o{ BOOKING : "identified by tourId"
    TOUR ||--o{ REVIEW : "has review references"
```

## 5. Registration and login sequence diagram

```mermaid
sequenceDiagram
    actor User
    participant UI as React frontend
    participant API as Express auth routes
    participant Controller as Auth controller
    participant DB as MongoDB
    participant Email as Email service

    User->>UI: Submit registration or login form
    UI->>API: POST /api/auth/register or /api/auth/login
    API->>Controller: Handle credentials
    alt Registration
        Controller->>DB: Check whether email already exists
        DB-->>Controller: Existing user or no match
        Controller->>Controller: Hash password with bcrypt
        Controller->>DB: Save new user
        Controller-->>UI: 201 registration response
        Controller->>Email: Send welcome email
    else Login
        Controller->>DB: Find user by email
        DB-->>Controller: User record or no match
        alt Credentials are valid
            Controller->>Controller: Compare password and sign JWT
            Controller-->>UI: 200 user data, token, and role
            Controller->>Email: Send login notification
        else User not found or password invalid
            Controller-->>UI: 401 invalid credentials
        end
    end
```

## 6. Tour discovery sequence diagram

```mermaid
sequenceDiagram
    actor Traveler
    participant UI as React frontend
    participant API as Express tour routes
    participant Controller as Tour controller
    participant DB as MongoDB

    Traveler->>UI: Open tours, search, or select a tour
    UI->>API: GET /api/tour, /search, or /:id
    API->>Controller: Resolve request
    Controller->>DB: Find tours and populate reviews
    DB-->>Controller: Tour data
    Controller-->>UI: JSON response with tour data
    UI-->>Traveler: Render list, results, or tour details
```

## 7. Booking and payment sequence diagram

```mermaid
sequenceDiagram
    actor Traveler
    participant UI as Booking component
    participant API as Express server
    participant Stripe as Stripe Checkout
    participant DB as MongoDB
    participant Browser

    Traveler->>UI: Submit booking details
    UI->>UI: Check that a user is signed in
    UI->>API: POST /create-payment-intent (amount, tour, user)
    API->>Stripe: Create Checkout session
    Stripe-->>API: Checkout session URL
    API-->>UI: Return session URL
    UI->>API: POST /api/booking (booking details)
    API->>DB: Save booking document
    DB-->>API: Saved booking
    API-->>UI: Booking response
    UI->>Browser: Redirect to Stripe Checkout URL
    Browser->>Stripe: Complete or cancel payment
    Stripe-->>Browser: Redirect to /success or /booking-cancel
```

**Implementation note:** the frontend creates the booking record before redirecting the traveler to Stripe. The backend's `/create-payment-intent` endpoint creates a Checkout session, not a Stripe PaymentIntent. The report should not describe payment as confirmed at booking creation.

The backend's Stripe cancel URL is `/booking-cancel`, but the frontend router currently has no matching route.

## 8. Booking activity diagram

```mermaid
flowchart TD
    Start([Start]) --> Tour[Select tour]
    Tour --> SignIn{Signed in?}
    SignIn -->|No| Login[Sign in or register]
    Login --> Tour
    SignIn -->|Yes| Details[Enter name, phone, group size, and date]
    Details --> Submit[Submit booking]
    Submit --> Session[Request Stripe Checkout session]
    Session --> SessionOK{Session created?}
    SessionOK -->|No| Error[Show payment/session error]
    Error --> Details
    SessionOK -->|Yes| Save[POST booking to backend]
    Save --> Redirect[Redirect browser to Stripe]
    Redirect --> Payment{Traveler completes payment?}
    Payment -->|Yes| Success[Return to success page]
    Payment -->|No| Cancel[Return to cancel page]
    Success --> End([End])
    Cancel --> End
```

## 9. Authentication state diagram

```mermaid
stateDiagram-v2
    [*] --> SignedOut
    SignedOut --> SigningIn: LOGIN_START
    SigningIn --> SignedIn: LOGIN_SUCCESS
    SigningIn --> SignedOut: login fails
    SignedIn --> SignedIn: UPDATE_USER
    SignedIn --> SignedOut: LOGOUT
    SignedOut --> [*]
```

## 10. Deployment diagram

```mermaid
flowchart LR
    User[User device / web browser]
    Frontend[Frontend hosting\nVite-built React app]
    Backend[Backend hosting\nExpress API]
    Database[(MongoDB)]
    Stripe[Stripe]
    Mail[Configured email provider]

    User -->|HTTPS| Frontend
    Frontend -->|API requests, configured by VITE_API_URL| Backend
    Backend -->|MONGO_URL| Database
    Backend -->|STRIPE_SECRET_KEY| Stripe
    Backend -->|Email credentials| Mail
    Stripe -->|Redirect after Checkout| User
```

Hosting providers are intentionally shown generically: the repository includes Vercel configuration, but deployment environment values determine the actual service topology.
