CREATE TYPE user_role AS ENUM (
    'user',
    'moderator',
    'Admin'
);

CREATE TYPE thread_status AS ENUM (
    'open',
    'closed'
);

CREATE TYPE respond_status AS ENUM (
    'neutral',
    'positive'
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

CREATE TABLE communities_table (
    -- Primary key
    id SERIAL PRIMARY KEY,

    -- Community basic information
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,

    -- Community picture (nullable)
    -- Not a big concern for now
    picture TEXT,

    -- Unique identifiers
    uuid UUID NOT NULL DEFAULT gen_random_uuid()
);

CREATE TABLE threads_table (
    -- Primary key
    id SERIAL PRIMARY KEY,

    -- Thread content and status
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,

    -- Thread status using the thread_status ENUM above
    status thread_status NOT NULL,

    -- Metadata and unique identifiers
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    uuid UUID NOT NULL DEFAULT gen_random_uuid(),

    -- Foreign keys referencing owners
    user_id INT NOT NULL REFERENCES users_table(id),
    community_id INT NOT NULL REFERENCES communities_table(id)
);

CREATE TABLE responds_table (
    -- Primary key
    id SERIAL PRIMARY KEY,

    -- Response content and status
    content TEXT NOT NULL,

    -- Response status using the respond_status ENUM above
    status respond_status NOT NULL,

    -- Metadata and unique identifiers
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Foreign keys referencing owners
    user_id INT NOT NULL REFERENCES users_table(id),
    thread_id INT NOT NULL REFERENCES threads_table(id)
);

CREATE TABLE comments_table (
    -- Primary key
    id SERIAL PRIMARY KEY,

    -- Comment content
    content TEXT NOT NULL,

    -- Metadata and unique identifiers
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Foreign keys referencing owners
    user_id INT NOT NULL REFERENCES users_table(id),
    respond_id INT NOT NULL REFERENCES responds_table(id)
);

CREATE TABLE follows_table (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users_table(id),
    community_id INT NOT NULL REFERENCES communities_table(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, community_id)
);

CREATE TABLE favorites_table (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users_table(id),
    thread_id INT NOT NULL REFERENCES threads_table(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, thread_id)
);
