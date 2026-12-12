# After School Classes – Express.js API (CST3144)

REST API for the After School Classes web app. Built with Node.js, Express.js and the native MongoDB driver. Data is stored in MongoDB Atlas, and the server is hosted on Render.

## Links

| What | Link |
|---|---|
| Vue.js app – GitHub repository | https://github.com/congee204/after-school-vue |
| Vue.js app – GitHub Pages (runs the app) | https://congee204.github.io/after-school-vue/ |
| Express.js app – GitHub repository | https://github.com/congee204/after-school-express |
| Express.js app – Render route that returns all lessons | https://m00986297-after-school.onrender.com/lessons |

Note: the server is on Render's free tier, so the first request after a period of inactivity can take up to a minute.

## Database (MongoDB Atlas, database `after-school`)

- `lesson`: `_id`, `topic`, `location`, `price`, `space`, `icon`, `image`
- `order`: `_id`, `name`, `phone`, `items` (array of `{ lessonID, spaces }`), `createdAt`

## API routes

| Method | Route | Description |
|---|---|---|
| GET | `/` | Health check message |
| GET | `/lessons` | Returns all lessons as JSON |
| GET | `/search?q=text` | Back-end search across topic, location, price and space |
| POST | `/orders` | Saves a new order to the `order` collection |
| PUT | `/lessons/:id` | Updates any attribute(s) of a lesson (e.g. `{ "space": 3 }`) |
| GET | `/enrolment/:lessonid` | Number of spaces already purchased for a lesson |
| GET | `/images/<file>` | Lesson images (static middleware); returns a JSON error if the file does not exist |

## Middleware

- **Logger:** prints `timestamp | method URL | status | duration` for every request
- **Static files:** serves images from the `images` folder, with a 404 JSON error if not found
- **Error handler:** returns a JSON 400 for invalid JSON bodies and a 500 for unexpected errors

## Run locally

1. `npm install`
2. Create a `.env` file containing `MONGODB_URI=<your Atlas connection string>`
3. `npm start` (runs on port 3000 by default)

## GenAI use

GenAI tools were used to help write short sections of the code. This is declared in the separate GenAI declaration document submitted with this work.