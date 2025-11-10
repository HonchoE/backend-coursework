# After School Classes - Express.js API

RESTful API for the After School Classes booking system built with Express.js and MongoDB.

## Features

- ✅ RESTful API with Express.js
- ✅ MongoDB Atlas integration with native driver
- ✅ CRUD operations for lessons
- ✅ Order management
- ✅ Full-text search functionality
- ✅ CORS enabled
- ✅ Error handling and logging

## API Endpoints

### Lessons
- `GET /api/lessons` - Get all lessons
- `GET /api/lessons/:id` - Get lesson by ID
- `GET /api/lessons/search/:query` - Search lessons
- `POST /api/lessons` - Create new lesson
- `PUT /api/lessons/:id` - Update lesson
- `DELETE /api/lessons/:id` - Delete lesson

### Orders
- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create new order

## Setup Instructions

See SETUP_INSTRUCTIONS.txt in the root folder for detailed setup steps.

## Technologies

- Node.js
- Express.js
- MongoDB Atlas (native driver)
- CORS

## License

ISC
