-- =============================================
-- ISCGP Awards 2025 - Database Schema
-- Copy and run this SQL in your Supabase SQL Editor
-- =============================================

-- 1. CATEGORIES TABLE
-- Các hạng mục giải thưởng
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon VARCHAR(10),
  type VARCHAR(20) NOT NULL CHECK (type IN ('individual', 'project')),
  role_filter TEXT, -- Comma-separated: PM,BA,DEV or PROJECT or ALL
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. USERS TABLE (Nominees)
-- Thông tin người dùng/ứng viên/dự án
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('PM', 'BA', 'DEV', 'PROJECT')),
  is_admin BOOLEAN DEFAULT FALSE,
  url_avatar TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. VOTE_SESSIONS TABLE
-- Phiên bình chọn (gom nhóm các vote trong 1 lần submit)
CREATE TABLE IF NOT EXISTS vote_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  voter_email VARCHAR(255) NOT NULL,
  voter_name VARCHAR(100),
  total_categories INT NOT NULL,
  total_amount INT NOT NULL, -- VND
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. VOTES TABLE
-- Chi tiết từng phiếu bầu
CREATE TABLE IF NOT EXISTS votes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES vote_sessions(id) ON DELETE CASCADE,
  voter_email VARCHAR(255) NOT NULL,
  voter_name VARCHAR(100),
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  nominee_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount INT DEFAULT 10000,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- INDEXES
-- =============================================
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_votes_voter_email ON votes(voter_email);
CREATE INDEX IF NOT EXISTS idx_votes_category_id ON votes(category_id);
CREATE INDEX IF NOT EXISTS idx_votes_nominee_id ON votes(nominee_id);
CREATE INDEX IF NOT EXISTS idx_votes_session_id ON votes(session_id);
CREATE INDEX IF NOT EXISTS idx_vote_sessions_voter_email ON vote_sessions(voter_email);

-- =============================================
-- VIEWS
-- =============================================

-- View: Thống kê votes cho mỗi nominee theo category
CREATE OR REPLACE VIEW nominee_vote_stats AS
SELECT 
  u.id as nominee_id,
  u.user_name,
  u.role,
  u.url_avatar,
  c.id as category_id,
  c.name as category_name,
  c.icon as category_icon,
  COUNT(v.id) as total_votes,
  COALESCE(SUM(v.amount), 0) as total_amount
FROM users u
CROSS JOIN categories c
LEFT JOIN votes v ON v.nominee_id = u.id AND v.category_id = c.id
GROUP BY u.id, u.user_name, u.role, u.url_avatar, c.id, c.name, c.icon;

-- View: Tổng giá trị giải thưởng
CREATE OR REPLACE VIEW total_prize_view AS
SELECT 
  COALESCE(SUM(amount), 0) as total_prize_value,
  COUNT(*) as total_votes
FROM votes;

-- View: Leaderboard theo category
CREATE OR REPLACE VIEW category_leaderboard AS
SELECT 
  c.id as category_id,
  c.name as category_name,
  c.icon as category_icon,
  u.id as nominee_id,
  u.user_name as nominee_name,
  u.url_avatar as nominee_avatar,
  u.role as nominee_role,
  COUNT(v.id) as vote_count,
  COALESCE(SUM(v.amount), 0) as total_amount,
  RANK() OVER (PARTITION BY c.id ORDER BY COUNT(v.id) DESC) as rank
FROM categories c
CROSS JOIN users u
LEFT JOIN votes v ON v.nominee_id = u.id AND v.category_id = c.id
WHERE 
  (c.role_filter = 'ALL' OR c.role_filter LIKE '%' || u.role || '%')
GROUP BY c.id, c.name, c.icon, u.id, u.user_name, u.url_avatar, u.role
ORDER BY c.sort_order, rank;

-- =============================================
-- INSERT DEFAULT CATEGORIES
-- =============================================
INSERT INTO categories (name, description, icon, type, role_filter, sort_order) VALUES
('Star Performer', 'Nhân viên Xuất sắc - Dành cho PM, BA, DEV có hiệu suất và chất lượng công việc vượt trội', '🌟', 'individual', 'PM,BA,DEV', 1),
('The Unsung Hero', 'Người hùng Thầm lặng - Dành cho nhân tố cống hiến âm thầm, tận tụy hỗ trợ team và tập thể phòng', '🛡️', 'individual', 'ALL', 2),
('The Innovator', 'Tiên phong Đổi mới - Dành cho người có sáng kiến công nghệ/ứng dụng AI hiệu quả và truyền cảm hứng', '🚀', 'individual', 'ALL', 3),
('Peoples Choice', 'Nhân viên được yêu thích - Dành cho người mang lại năng lượng tích cực nhất', '❤️', 'individual', 'ALL', 4),
('The Dream Team', 'Dự án Xuất sắc - Hiệu quả cao, chất lượng tốt, khách hàng hài lòng', '💎', 'project', 'PROJECT', 5),
('The Challenger', 'Dự án Thách thức - Vượt khó ngoạn mục, kiên cường trước áp lực', '🔥', 'project', 'PROJECT', 6)
ON CONFLICT DO NOTHING;

-- =============================================
-- INSERT SAMPLE NOMINEES (Replace with your real data)
-- =============================================

-- PM Role
INSERT INTO users (user_name, email, role, url_avatar, description) VALUES
('Nguyễn Văn An', 'an.nguyen@company.com', 'PM', 'https://api.dicebear.com/7.x/avataaars/svg?seed=An', 'Senior Project Manager'),
('Trần Thị Bình', 'binh.tran@company.com', 'PM', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Binh', 'Project Manager'),
('Lê Văn Cường', 'cuong.le@company.com', 'PM', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Cuong', 'Technical Project Manager')
ON CONFLICT (email) DO NOTHING;

-- BA Role
INSERT INTO users (user_name, email, role, url_avatar, description) VALUES
('Phạm Thị Dung', 'dung.pham@company.com', 'BA', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Dung', 'Senior Business Analyst'),
('Hoàng Văn Em', 'em.hoang@company.com', 'BA', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Em', 'Business Analyst'),
('Vũ Thị Phượng', 'phuong.vu@company.com', 'BA', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Phuong', 'Business Analyst Lead')
ON CONFLICT (email) DO NOTHING;

-- DEV Role
INSERT INTO users (user_name, email, role, url_avatar, description) VALUES
('Đỗ Văn Giang', 'giang.do@company.com', 'DEV', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Giang', 'Senior Full-stack Developer'),
('Ngô Thị Hương', 'huong.ngo@company.com', 'DEV', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Huong', 'Frontend Developer'),
('Bùi Văn Khang', 'khang.bui@company.com', 'DEV', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Khang', 'Backend Developer'),
('Lý Thị Lan', 'lan.ly@company.com', 'DEV', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lan', 'Mobile Developer'),
('Trịnh Văn Minh', 'minh.trinh@company.com', 'DEV', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Minh', 'DevOps Engineer'),
('Đinh Thị Ngọc', 'ngoc.dinh@company.com', 'DEV', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ngoc', 'QA Engineer')
ON CONFLICT (email) DO NOTHING;

-- PROJECT Role
INSERT INTO users (user_name, email, role, url_avatar, description) VALUES
('Dự án CRM Enterprise', 'crm@company.com', 'PROJECT', 'https://api.dicebear.com/7.x/shapes/svg?seed=CRM', 'Hệ thống quản lý khách hàng doanh nghiệp'),
('Dự án E-Commerce Platform', 'ecom@company.com', 'PROJECT', 'https://api.dicebear.com/7.x/shapes/svg?seed=Ecom', 'Nền tảng thương mại điện tử B2B'),
('Dự án HR Management', 'hrm@company.com', 'PROJECT', 'https://api.dicebear.com/7.x/shapes/svg?seed=HRM', 'Hệ thống quản lý nhân sự'),
('Dự án Data Analytics', 'data@company.com', 'PROJECT', 'https://api.dicebear.com/7.x/shapes/svg?seed=Data', 'Nền tảng phân tích dữ liệu'),
('Dự án Mobile Banking', 'banking@company.com', 'PROJECT', 'https://api.dicebear.com/7.x/shapes/svg?seed=Banking', 'Ứng dụng ngân hàng di động')
ON CONFLICT (email) DO NOTHING;

-- =============================================
-- ROW LEVEL SECURITY (Optional - for production)
-- =============================================
-- Uncomment these if you want to enable RLS

-- ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE vote_sessions ENABLE ROW LEVEL SECURITY;

-- -- Everyone can read categories and users
-- CREATE POLICY "Categories are viewable by everyone" ON categories FOR SELECT USING (true);
-- CREATE POLICY "Users are viewable by everyone" ON users FOR SELECT USING (true);

-- -- Authenticated users can insert votes
-- CREATE POLICY "Authenticated users can insert votes" ON votes FOR INSERT WITH CHECK (auth.role() = 'authenticated');
-- CREATE POLICY "Users can view their own votes" ON votes FOR SELECT USING (voter_email = auth.jwt() ->> 'email');

-- -- Same for vote_sessions
-- CREATE POLICY "Authenticated users can insert vote_sessions" ON vote_sessions FOR INSERT WITH CHECK (auth.role() = 'authenticated');
-- CREATE POLICY "Users can view their own vote_sessions" ON vote_sessions FOR SELECT USING (voter_email = auth.jwt() ->> 'email');
