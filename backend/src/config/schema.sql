-- ============================================================
--  SPICE ROUTE CATERING — PostgreSQL Schema
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE INDEX idx_menu_category ON menu_items(category_id);
CREATE INDEX idx_orders_customer ON orders(customer_id);

-- ── CATEGORIES ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  sort_order  INT          DEFAULT 0,
  active      BOOLEAN      DEFAULT TRUE,
  created_at  TIMESTAMPTZ  DEFAULT NOW()
);

-- ── MENU ITEMS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS menu_items (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(150)   NOT NULL,
  category_id  INT            REFERENCES categories(id) ON DELETE SET NULL,
  price        NUMERIC(10,2)  NOT NULL CHECK (price >= 0),
  unit         VARCHAR(50)    NOT NULL DEFAULT 'tray',
  badge        VARCHAR(20)    NOT NULL DEFAULT 'Veg'
                              CHECK (badge IN ('Veg','Non-Veg','Vegan')),
  description  TEXT,
  image_url    TEXT,
  active       BOOLEAN        DEFAULT TRUE,
  created_at   TIMESTAMPTZ    DEFAULT NOW(),
  updated_at   TIMESTAMPTZ    DEFAULT NOW()
);

-- ── PACKAGES ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS packages (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)   NOT NULL,
  subtitle    VARCHAR(200),
  price       NUMERIC(10,2)  NOT NULL CHECK (price >= 0),
  unit        VARCHAR(50)    DEFAULT 'per person',
  badge       VARCHAR(80),
  featured    BOOLEAN        DEFAULT FALSE,
  active      BOOLEAN        DEFAULT TRUE,
  accent_color VARCHAR(10)   DEFAULT '#E8861A',
  created_at  TIMESTAMPTZ    DEFAULT NOW(),
  updated_at  TIMESTAMPTZ    DEFAULT NOW()
);
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INT REFERENCES customers(id),
  total_amount NUMERIC(10,2),
  status VARCHAR(30) DEFAULT 'Pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INT REFERENCES orders(id) ON DELETE CASCADE,
  item_id INT REFERENCES menu_items(id),
  quantity INT,
  price NUMERIC(10,2)
);
-- ── PACKAGE INCLUSIONS ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS package_inclusions (
  id          SERIAL PRIMARY KEY,
  package_id  INT NOT NULL   REFERENCES packages(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  sort_order  INT  DEFAULT 0
);

 CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(200) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  phone VARCHAR(30),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── ENQUIRIES ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS enquiries (
  id           SERIAL PRIMARY KEY,
  name         VARCHAR(150)  NOT NULL,
  email        VARCHAR(200)  NOT NULL,
  phone        VARCHAR(30),
  event_type   VARCHAR(80)   DEFAULT 'Other',
  guests       INT,
  event_date   DATE,
  package_id   INT           REFERENCES packages(id) ON DELETE SET NULL,
  package_name VARCHAR(100),
  status       VARCHAR(30)   DEFAULT 'Pending'
                             CHECK (status IN ('Pending','In Discussion','Confirmed','Cancelled')),
  notes        TEXT,
  cart_items   JSONB,
  created_at   TIMESTAMPTZ   DEFAULT NOW(),
  updated_at   TIMESTAMPTZ   DEFAULT NOW()
);

-- ── ADMIN USERS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_users (
  id           SERIAL PRIMARY KEY,
  email        VARCHAR(200)  NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  role         VARCHAR(20)   DEFAULT 'admin'
                             CHECK (role IN ('superadmin','admin')),
  active       BOOLEAN       DEFAULT TRUE,
  last_login   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ   DEFAULT NOW()
);

-- ── SETTINGS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS settings (
  key    VARCHAR(100) PRIMARY KEY,
  value  TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── TRIGGERS: updated_at ────────────────────────────────────
-- Keep older databases in sync when tables already exist.
ALTER TABLE categories
  ADD COLUMN IF NOT EXISTS sort_order INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS unit VARCHAR(50) NOT NULL DEFAULT 'tray',
  ADD COLUMN IF NOT EXISTS badge VARCHAR(20) NOT NULL DEFAULT 'Veg',
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE packages
  ADD COLUMN IF NOT EXISTS subtitle VARCHAR(200),
  ADD COLUMN IF NOT EXISTS unit VARCHAR(50) DEFAULT 'per person',
  ADD COLUMN IF NOT EXISTS badge VARCHAR(80),
  ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS accent_color VARCHAR(10) DEFAULT '#E8861A',
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE package_inclusions
  ADD COLUMN IF NOT EXISTS sort_order INT DEFAULT 0;

ALTER TABLE enquiries
  ADD COLUMN IF NOT EXISTS package_name VARCHAR(100),
  ADD COLUMN IF NOT EXISTS status VARCHAR(30) DEFAULT 'Pending',
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS cart_items JSONB,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE admin_users
  ADD COLUMN IF NOT EXISTS email VARCHAR(200),
  ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'admin',
  ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE settings
  ADD COLUMN IF NOT EXISTS "key" VARCHAR(100),
  ADD COLUMN IF NOT EXISTS value TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE UNIQUE INDEX IF NOT EXISTS settings_key_unique_idx
  ON settings ("key");

CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at_menu_items') THEN
    CREATE TRIGGER set_updated_at_menu_items BEFORE UPDATE ON menu_items FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at_packages') THEN
    CREATE TRIGGER set_updated_at_packages BEFORE UPDATE ON packages FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at_enquiries') THEN
    CREATE TRIGGER set_updated_at_enquiries BEFORE UPDATE ON enquiries FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
  END IF;
END $$;

-- ── SEED DATA ────────────────────────────────────────────────
INSERT INTO categories (name, sort_order) VALUES
  ('Starters',       1),
  ('Veg Entrées',    2),
  ('Non-Veg Entrées',3),
  ('Biryani',        4),
  ('Breads & Rice',  5),
  ('Desserts',       6),
  ('Drinks',         7)
ON CONFLICT (name) DO NOTHING;

INSERT INTO menu_items (name, category_id, price, unit, badge, description, image_url) VALUES
  ('Punjabi Samosa',      1,  8,  'dozen',  'Veg',     'Crispy pastry filled with spiced potatoes and peas.',                   'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400&q=75'),
  ('Paneer Tikka',        1,  14, 'lb',     'Veg',     'Cottage cheese cubes marinated in yogurt and spices, grilled in a clay tandoor.', 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&q=75'),
  ('Chicken Tikka',       1,  16, 'lb',     'Non-Veg', 'Tender boneless chicken marinated overnight and cooked in a traditional clay oven.', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&q=75'),
  ('Hara Bhara Kabab',    1,  11, 'dozen',  'Vegan',   'Green patties of spinach, green peas, and spiced potato.',             'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&q=75'),
  ('Palak Paneer',        2,  22, 'tray',   'Veg',     'Cottage cheese cubes in a silky, spiced spinach gravy.',               'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=75'),
  ('Dal Makhani',         2,  18, 'tray',   'Veg',     'Black lentils slow-cooked overnight with butter, cream, and tomato.',  'https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=400&q=75'),
  ('Shahi Paneer',        2,  24, 'tray',   'Veg',     'Rich, royal-style paneer in a cashew and cream tomato sauce.',         'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=75'),
  ('Chana Masala',        2,  16, 'tray',   'Vegan',   'Hearty chickpeas simmered in a tangy tomato-onion masala.',            'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&q=75'),
  ('Butter Chicken',      3,  28, 'tray',   'Non-Veg', 'Tandoor-cooked chicken in a velvety tomato-butter sauce.',             'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=400&q=75'),
  ('Lamb Rogan Josh',     3,  34, 'tray',   'Non-Veg', 'Aromatic Kashmiri slow-cooked lamb with whole spices.',                'https://images.unsplash.com/photo-1545247181-516773cae754?w=400&q=75'),
  ('Chicken Vindaloo',    3,  26, 'tray',   'Non-Veg', 'Fiery Goan-style chicken marinated in vinegar and bold spices.',       'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&q=75'),
  ('Hyderabadi Chicken Biryani', 4, 38, 'tray', 'Non-Veg', 'Slow dum-cooked aromatic basmati with marinated chicken and saffron.', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&q=75'),
  ('Vegetable Biryani',   4,  26, 'tray',   'Vegan',   'Fragrant basmati layered with seasonal vegetables and whole spices.',  'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&q=75'),
  ('Lamb Biryani',        4,  44, 'tray',   'Non-Veg', 'Tender slow-cooked lamb layered with saffron basmati.',               'https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&q=75'),
  ('Butter Naan',         5,  18, 'dozen',  'Veg',     'Soft leavened flatbread brushed with butter, baked in a tandoor.',     'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=400&q=75'),
  ('Garlic Naan',         5,  20, 'dozen',  'Veg',     'Naan topped with minced garlic and cilantro.',                         'https://images.unsplash.com/photo-1600628421055-4d30de868b8f?w=400&q=75'),
  ('Steamed Basmati Rice',5,  14, 'tray',   'Vegan',   'Fluffy long-grain basmati steamed to perfection.',                     'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&q=75'),
  ('Gulab Jamun',         6,  16, 'tray',   'Veg',     'Milk-solid dumplings soaked in rose and cardamom sugar syrup.',        'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400&q=75'),
  ('Saffron Kheer',       6,  18, 'tray',   'Veg',     'Classic rice pudding slow-cooked with saffron and cardamom.',          'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&q=75'),
  ('Mango Lassi',         7,  24, 'gallon', 'Veg',     'Chilled yogurt drink blended with Alphonso mango pulp.',               'https://images.unsplash.com/photo-1546171753-97d7676e4602?w=400&q=75'),
  ('Masala Chai',         7,  28, 'urn',    'Veg',     'Spiced black tea brewed with ginger, cardamom, and cinnamon.',         'https://images.unsplash.com/photo-1559526324-593bc073d938?w=400&q=75')
ON CONFLICT DO NOTHING;

INSERT INTO packages (name, subtitle, price, unit, badge, featured, accent_color) VALUES
  ('Silver',   'Up to 50 guests',   12, 'per person', 'Starter',      FALSE, '#6B7280'),
  ('Gold',     '50–200 guests',     19, 'per person', 'Most Popular', TRUE,  '#D4A017'),
  ('Platinum', '200+ guests',       28, 'per person', 'Premium',      FALSE, '#7C3AED')
ON CONFLICT DO NOTHING;

DO $$ DECLARE sid INT; gid INT; pid INT; BEGIN
  SELECT id INTO sid FROM packages WHERE name='Silver';
  SELECT id INTO gid FROM packages WHERE name='Gold';
  SELECT id INTO pid FROM packages WHERE name='Platinum';

  IF NOT EXISTS (SELECT 1 FROM package_inclusions WHERE package_id=sid) THEN
    INSERT INTO package_inclusions (package_id, description, sort_order) VALUES
      (sid,'2 Starters',1),(sid,'2 Veg Entrées',2),(sid,'1 Non-Veg Entrée',3),
      (sid,'Rice & 1 Bread',4),(sid,'1 Dessert',5),(sid,'Serving Staff (2 hrs)',6);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM package_inclusions WHERE package_id=gid) THEN
    INSERT INTO package_inclusions (package_id, description, sort_order) VALUES
      (gid,'4 Starters + Live Chaat',1),(gid,'3 Veg + 2 Non-Veg Entrées',2),
      (gid,'Biryani & Raita',3),(gid,'Assorted Breads',4),
      (gid,'2 Desserts + Chai Bar',5),(gid,'Serving Staff (4 hrs)',6),(gid,'Décor Basics Included',7);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM package_inclusions WHERE package_id=pid) THEN
    INSERT INTO package_inclusions (package_id, description, sort_order) VALUES
      (pid,'Full Buffet (10+ dishes)',1),(pid,'Live Tandoor & Tawa Station',2),
      (pid,'Biryani, Breads & Rice',3),(pid,'Dessert Station + Kulfi Bar',4),
      (pid,'Dedicated Event Manager',5),(pid,'Full Setup & Cleanup',6),(pid,'Custom Menu Curation',7);
  END IF;
END $$;

-- Default admin: email=admin password=admin123 (bcrypt hash)
INSERT INTO admin_users (email,password_hash, role) VALUES
  ('admin','admin@spiceroute.com','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','superadmin')
ON CONFLICT DO NOTHING;

INSERT INTO settings (key, value) VALUES
  ('business_name',   'Spice Route Catering'),
  ('contact_email',   'hello@spiceroute.com'),
  ('contact_phone',   '+1 555 234 5678'),
  ('address',         '123 Curry Lane, Flavor Town'),
  ('currency',        'USD'),
  ('min_guests',      '25'),
  ('hero_title',      'Authentic Feasts Crafted With Soul & Spice'),
  ('hero_subtitle',   'From intimate dinners to grand banquets — meticulously prepared.')
ON CONFLICT (key) DO NOTHING;
