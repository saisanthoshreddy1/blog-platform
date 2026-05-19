-- ============================================
-- Seed Data for Blog Platform
-- Populate tables with initial sample data
-- ============================================

-- Create some users
-- Passwords are hashed version of 'password123'
INSERT INTO users (username, email, password_hash) VALUES
('writer_jane', 'jane@demo.com', '$2b$10$7Z257gX1gG6qNqg6N6E56u9c7x8v7PZ8x1oK6T6e7K6z7E7f7T7gG'), -- password123
('blogger_bob', 'bob@demo.com', '$2b$10$7Z257gX1gG6qNqg6N6E56u9c7x8v7PZ8x1oK6T6e7K6z7E7f7T7gG'),  -- password123
('reader_rick', 'rick@demo.com', '$2b$10$7Z257gX1gG6qNqg6N6E56u9c7x8v7PZ8x1oK6T6e7K6z7E7f7T7gG'); -- password123

-- Create blog posts
INSERT INTO posts (user_id, title, content, image_url) VALUES
(1, 'Getting Started with Full-Stack Development', 'Full-stack development refers to the development of both front end (client side) and back end (server side) portions of web applications. This type of web developer can design and build applications from scratch. They understand all layers of web development, including database design, APIs, business logic, and UI design. Starting your journey might feel overwhelming, but mastering the fundamentals of HTML, CSS, JavaScript, Node.js, and SQL is the best path forward.', 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&h=450&fit=crop'),
(1, 'The Power of Raw SQL Queries', 'In the era of modern Object-Relational Mappers (ORMs) like Prisma, Sequelize, and Hibernate, developers sometimes lose touch with raw SQL. However, understanding raw SQL gives you absolute control over execution plans, indexes, and query performance. While ORMs make simple CRUD operations fast, raw SQL is unmatched when it comes to complex analytical queries, reporting, and performance-critical optimizations. Writing raw queries with the pg library is a great way to stay sharp.', 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&h=450&fit=crop'),
(2, 'Building Minimalist User Interfaces', 'Minimalist web design is more than just clean aesthetics; it is a design philosophy focused on user experience. By removing clutter and keeping layout elements simple, users can find information faster and perform tasks with less cognitive load. In this blog, we explore key design principles of minimalism: generous white space, strong typography, selective color accents, and prioritizing functional elements over purely decorative ones.', 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&h=450&fit=crop');

-- Create comments on posts
INSERT INTO comments (post_id, user_id, comment) VALUES
(1, 2, 'Great introduction to full-stack! I highly recommend focusing on databases early in the learning process.'),
(1, 3, 'Really helpful guide! Looking forward to part 2.'),
(2, 3, 'Totally agree. ORMs are great, but knowing what is happening under the hood makes you a much better engineer.'),
(3, 1, 'Awesome read. Less is definitely more when it comes to user interface design.');
