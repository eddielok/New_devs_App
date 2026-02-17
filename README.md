# Flex Living - Developer Assessment

## 1. Introduction

The **Flex Living Reviews Dashboard** is a web tool for property managers to assess property performance based on guest feedback.  
It integrates with mocked **Hostaway API data** to provide insights into reviews, ratings, and trends, while allowing managers to control which reviews appear publicly.

---

## 2. Scope of Work

### 2.1 Hostaway Integration (Mocked)

- Integrated with the **Hostaway Reviews API** (sandboxed, no live data).
- Created **mock JSON data** (`/db/properties.json` and `/db/reviews.json`) to simulate realistic property and review data.
- Normalized all responses for consistent structure:

```json
{
  "id": 7453,
  "propertyId": "12345",
  "rating": 8.5,
  "status": "published",
  "type": "guest",
  "channel": "Direct",
  "publicReview": "Great stay, loved the location!",
  "reviewCategory": [
    { "category": "cleanliness", "rating": 9 },
    { "category": "communication", "rating": 10 }
  ],
  "guestName": "Jane Doe",
  "submittedAt": "2024-09-12",
  "listingName": "City Apartment - Shoreditch"
}
```

### 2.2 Manager Dashboard

A Next.js dashboard interface built with React and TailwindCSS, allowing managers to:

- View all properties and their aggregated ratings.
- Filter or sort by:
  - Rating
  - Review category (cleanliness, communication, etc.)
  - Channel (Direct, Airbnb, etc.)
  - Date range
- Toggle review visibility (published/unpublished).
- Identify recurring guest feedback patterns and performance trends.

### 2.3 Review Display Page

Replicates a Flex Living property detail page layout.

- Dedicated “Guest Reviews” section for displaying only approved (published) reviews.
- Each review includes:
  - Guest name
  - Star rating
  - Category ratings
  - Review content
- Design consistency with Flex Living’s original property layout.

### 2.4 Google Reviews (Exploration & Findings)

After investigating the Google Places API and Google My Business API, the following conclusions were reached:

| Aspect             | Finding                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| **Feasibility**    | Possible only for verified business locations in Google Business Profile.                                                    |
| **Limitations**    | Cannot fetch arbitrary property reviews; requires OAuth2 credentials and verified ownership.                                 |
| **Implementation** | Example endpoint: `https://maps.googleapis.com/maps/api/place/details/json?place_id={PLACE_ID}&fields=reviews&key={API_KEY}` |
| **Output**         | Returns up to 5 recent reviews in a structured format.                                                                       |
| **Decision**       | Due to Flex Living’s dynamic property listings, a **mock integration** was implemented instead.                              |

---

## 3. Evaluation Criteria Alignment

| Evaluation Criteria | Implementation Summary                                                |
| ------------------- | --------------------------------------------------------------------- |
| **Data Handling**   | Normalized Hostaway and local JSON data using fallback logic          |
| **Code Clarity**    | Modular Next.js API routes and consistent error handling              |
| **UX/UI Design**    | Intuitive dashboard with responsive filtering and visibility toggling |
| **Insights**        | Property performance aggregation and visibility controls              |
| **Problem Solving** | Graceful degradation from API to local JSON fallback                  |

---

## 4. Deliverables

### ✅ Source Code Includes

- Next.js + TypeScript frontend
- Axios-based API integration
- Local fallback JSON data
- Property dashboard and review detail page

### ✅ Setup Instructions

```bash
# Clone the repository
git clone https://github.com/your-username/flex-living-dashboard.git
cd flex-living-dashboard

# Install dependencies
npm install

# Create environment variables
cp .env.local
# Add:
# HOSTAWAY_API_KEY=
# HOSTAWAY_ACCOUNT_ID=

# Run locally
npm run dev
```

### ✅ Tech Stack

- **Frontend:** Next.js, React, TailwindCSS
- **Backend:** Next.js API Routes (Node.js, Axios)
- **Data Storage:** Local JSON (`/db/properties.json`, `/db/reviews.json`)
- **Deployment:** Ready for Vercel
- **AI Tool:** GPT 4, only used for code formatting, and not code generation

---

## 5. API Documentation

**Base URL:** `http://localhost:3000/api`

| Endpoint                | Method | Description                                       |
| ----------------------- | ------ | ------------------------------------------------- |
| `/api/properties`       | GET    | Fetch all properties (Hostaway or local fallback) |
| `/api/properties/[id]`  | GET    | Fetch single property by ID and its reviews       |
| `/api/reviews`          | GET    | Fetch all reviews (Hostaway or fallback)          |
| `/api/reviews/[id]`     | GET    | Fetch reviews by property ID                      |
| `/api/reviews/update`   | POST   | Toggle review visibility (published/unpublished)  |

**API Fallback Logic:**  
Each endpoint attempts to fetch from Hostaway API.  
On failure (403, 404, or network issue), automatically loads local JSON fallback from `/db`.

---

## 6. Key Logic & Design Decisions

### Hybrid API Strategy

All endpoints use a fallback-first approach — if Hostaway fails, local data ensures uptime.

### Toggle Review Visibility

A client function `handlePublic(id)` toggles review status locally and persists via the API:

```typescript
const handlePublic = (id: string) => {
  setReviews(prev =>
    prev.map(r =>
      r.id === id
        ? { ...r, status: r.status === 'published' ? 'unpublished' : 'published' }
        : r
    )
  );
};
```

### Client-Side Routing

Property details are dynamically loaded via `window.location.pathname` to extract property IDs, avoiding dependency on NextRouter.

### Resilient UX

All UI states (loading, error, empty) are handled gracefully to ensure smooth user experience.

---

## 7. Hostaway API Example Response

```json
{
  "status": "success",
  "result": [
    {
      "id": 7453,
      "type": "host-to-guest",
      "status": "published",
      "rating": null,
      "publicReview": "Shane and family are wonderful! Would definitely host again :)",
      "reviewCategory": [
        { "category": "cleanliness", "rating": 10 },
        { "category": "communication", "rating": 10 },
        { "category": "respect_house_rules", "rating": 10 }
      ],
      "submittedAt": "2020-08-21 22:45:14",
      "guestName": "Shane Finkelstein",
      "listingName": "2B N1 A - 29 Shoreditch Heights"
    }
  ]
}
```

---

## 8. Author

**Caleb-Livingstone Emmanuel**  
Senior Software Engineer & Project Manager

🌍 [caystone.vercel.app](https://caystone.vercel.app)
