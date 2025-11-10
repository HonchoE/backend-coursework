# API Documentation

## Base URL
`http://localhost:3000/api`

## Endpoints

### Lessons

#### GET /api/lessons
Get all lessons from the database.

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "subject": "Mathematics",
    "location": "London",
    "price": 50,
    "spaces": 5,
    "icon": "fas fa-calculator",
    "image": "/images/mathematics.jpg",
    "description": "Master fundamental and advanced mathematical concepts..."
  }
]
```

#### GET /api/lessons/:id
Get a specific lesson by ID.

#### PUT /api/lessons/:id
Update a lesson (used for space management).

**Request Body:**
```json
{
  "subject": "Mathematics",
  "location": "London",
  "price": 50,
  "spaces": 4
}
```

#### POST /api/lessons
Create a new lesson.

#### DELETE /api/lessons/:id
Delete a lesson by ID.

### Orders

#### POST /api/orders
Create a new order.

**Request Body:**
```json
{
  "name": "John Doe",
  "phone": "1234567890",
  "lessons": [...],
  "total": 100,
  "date": "2025-01-01T00:00:00.000Z"
}
```

#### GET /api/orders
Get all orders.

## Error Handling
All endpoints return appropriate HTTP status codes:
- 200: Success
- 201: Created
- 404: Not Found
- 500: Server Error
