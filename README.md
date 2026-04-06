# BUYC Corp

A second hand car marketplace built for Attryb Tech assignment.

## What this does
Dealers can list their second hand cars, buyers can browse and filter them.
Built with React on frontend and Flask + SQLite on backend.

---

## How to run

**Backend**

pip install flask flask-cors

python app.py

runs on http://localhost:5000

**Frontend**

npx create-react-app buyc-marketplace

replace src/App.js with buyc-marketplace.jsx

npm start

**Database**

just run python app.py, it will create the db automatically from schema.sql

---

## Pages (React)

- login and signup
- browse all cars with filters (price, color, mileage)
- car detail page with full specs
- add new car listing
- edit and delete listings, bulk delete also works with checkboxes

---

## Database tables

- users - stores dealers and buyers
- car_models - OEM specs like mileage, BHP, max speed, colors
- marketplace_inventory - actual second hand car listings by dealers

dummy data already added in schema.sql

---

## APIs

GET  /api/oem/count         - total car models

GET  /api/oem/search        - search by manufacturer, model, year

GET  /api/inventory         - list all cars (filter by price, color, mileage)

GET  /api/inventory/<id>    - single car

POST /api/inventory         - add car

PUT  /api/inventory/<id>    - edit car

DELETE /api/inventory/<id>  - delete car

POST /api/signup            - register

POST /api/login             - login

**test these:**

curl http://localhost:5000/api/oem/count

curl "http://localhost:5000/api/oem/search?manufacturer=Honda&model=City&year=2015"

curl "http://localhost:5000/api/inventory?max_price=1000000"
