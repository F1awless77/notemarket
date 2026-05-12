CREATE TYPE user_role AS ENUM (
    'user',
    'moderator',
    'Admin'
);

CREATE TABLE users_table (
    -- Primary key
    id SERIAL PRIMARY KEY,

    -- User credentials and info
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_crypted TEXT NOT NULL,
    
    -- User role using the user_role ENUM above
    role user_role NOT NULL,
    
    -- Profile picture (nullable)
    -- Not a big concern for now
    pfp TEXT,

    -- Metadata and unique identifiers
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    uuid UUID NOT NULL DEFAULT gen_random_uuid()
);