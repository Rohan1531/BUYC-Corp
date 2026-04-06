-- users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('dealer', 'buyer')),
    phone TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- car models table (manufacturer specs)
CREATE TABLE IF NOT EXISTS car_models (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    manufacturer TEXT NOT NULL,
    model_name TEXT NOT NULL,
    year INTEGER NOT NULL,
    list_price REAL NOT NULL,
    available_colors TEXT,
    mileage_kmpl REAL,
    power_bhp REAL,
    max_speed_kmph REAL
);

-- marketplace listings by dealers
CREATE TABLE IF NOT EXISTS marketplace_inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dealer_id INTEGER NOT NULL,
    car_model_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    price REAL NOT NULL,
    kms_driven INTEGER DEFAULT 0,
    color TEXT,
    major_scratches INTEGER DEFAULT 0,
    original_paint TEXT CHECK(original_paint IN ('Yes', 'No')),
    accidents_reported INTEGER DEFAULT 0,
    previous_buyers INTEGER DEFAULT 1,
    registration_place TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (dealer_id) REFERENCES users(id),
    FOREIGN KEY (car_model_id) REFERENCES car_models(id)
);

INSERT INTO users (name, email, password_hash, role, phone) VALUES
('Rohan Kaushik', 'rohan@buycars.com', 'rohan@1561', 'dealer', '7206252352'),
('Kaushik Motors', 'kaushik@buycars.com', 'kaushik@123', 'dealer', '9999999999'),
('Test User', 'test@buycars.com', 'test@123', 'buyer', '9999999999');

INSERT INTO car_models (manufacturer, model_name, year, list_price, available_colors, mileage_kmpl, power_bhp, max_speed_kmph) VALUES
('Honda', 'City', 2015, 1200000, 'White,Silver,Black,Red', 17.4, 118, 195),
('Honda', 'City', 2020, 1500000, 'White,Silver,Black,Red,Blue', 18.0, 121, 200),
('Honda', 'Civic', 2019, 2000000, 'White,Silver,Red', 16.5, 141, 210),
('Maruti', 'Swift', 2022, 750000, 'White,Red,Blue,Orange,Silver', 22.0, 90, 180),
('Maruti', 'Baleno', 2021, 850000, 'White,Silver,Blue,Red', 22.4, 90, 180),
('Hyundai', 'Creta', 2023, 1500000, 'White,Black,Silver,Red,Blue', 17.0, 115, 185),
('Hyundai', 'i20', 2022, 900000, 'White,Red,Silver,Blue,Copper', 20.0, 120, 190),
('Toyota', 'Fortuner', 2021, 3500000, 'White,Black,Silver,Grey', 10.0, 204, 200),
('BMW', '3 Series', 2020, 4500000, 'White,Black,Blue,Grey', 15.0, 258, 250),
('Audi', 'A4', 2019, 4200000, 'White,Black,Silver,Blue', 17.0, 190, 240);

INSERT INTO marketplace_inventory (dealer_id, car_model_id, title, description, image_url, price, kms_driven, color, major_scratches, original_paint, accidents_reported, previous_buyers, registration_place) VALUES
(1, 1, 'Honda City 2015 - Single Owner', 'Well maintained, service done at Honda. All papers clear. New tyres.', 'https://images.unsplash.com/photo-1619767886558-efdc259b6e09?w=600', 650000, 45000, 'White', 0, 'Yes', 0, 1, 'Delhi'),
(1, 4, 'Maruti Swift 2022 - Barely Used', 'First owner, garage kept. Warranty still valid.', 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600', 620000, 8000, 'Red', 0, 'Yes', 0, 1, 'Delhi'),
(2, 8, 'Toyota Fortuner 2021 - 4x4 Diesel', 'Diesel auto, full service history. No accidents.', 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600', 3100000, 30000, 'White', 0, 'Yes', 0, 1, 'Mumbai'),
(2, 2, 'Honda City 2020 - CVT Auto', 'Top variant, sunroof. Second owner. Minor repaint on bonnet.', 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=600', 1100000, 25000, 'Silver', 1, 'No', 1, 2, 'Delhi');