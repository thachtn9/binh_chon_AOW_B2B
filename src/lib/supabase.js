import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Only create Supabase client if credentials are configured
// Otherwise, app runs in demo mode with localStorage
export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null

// Demo mode flag
export const isDemoMode = !supabase

// Sample data for nominees (will be replaced with real data from Supabase)
export const sampleNominees = [
  // PM Role
  { id: '1', user_name: 'Nguyễn Văn An', email: 'an.nguyen@company.com', role: 'PM', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=An', description: 'Senior Project Manager' },
  { id: '2', user_name: 'Trần Thị Bình', email: 'binh.tran@company.com', role: 'PM', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Binh', description: 'Project Manager' },
  { id: '3', user_name: 'Lê Văn Cường', email: 'cuong.le@company.com', role: 'PM', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Cuong', description: 'Technical Project Manager' },

  // BA Role
  { id: '4', user_name: 'Phạm Thị Dung', email: 'dung.pham@company.com', role: 'BA', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Dung', description: 'Senior Business Analyst' },
  { id: '5', user_name: 'Hoàng Văn Em', email: 'em.hoang@company.com', role: 'BA', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Em', description: 'Business Analyst' },
  { id: '6', user_name: 'Vũ Thị Phượng', email: 'phuong.vu@company.com', role: 'BA', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Phuong', description: 'Business Analyst Lead' },

  // DEV Role
  { id: '7', user_name: 'Đỗ Văn Giang', email: 'giang.do@company.com', role: 'DEV', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Giang', description: 'Senior Full-stack Developer' },
  { id: '8', user_name: 'Ngô Thị Hương', email: 'huong.ngo@company.com', role: 'DEV', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Huong', description: 'Frontend Developer' },
  { id: '9', user_name: 'Bùi Văn Khang', email: 'khang.bui@company.com', role: 'DEV', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Khang', description: 'Backend Developer' },
  { id: '10', user_name: 'Lý Thị Lan', email: 'lan.ly@company.com', role: 'DEV', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lan', description: 'Mobile Developer' },
  { id: '11', user_name: 'Trịnh Văn Minh', email: 'minh.trinh@company.com', role: 'DEV', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Minh', description: 'DevOps Engineer' },
  { id: '12', user_name: 'Đinh Thị Ngọc', email: 'ngoc.dinh@company.com', role: 'DEV', url_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ngoc', description: 'QA Engineer' },

  // PROJECT Role
  { id: '13', user_name: 'Dự án CRM Enterprise', email: 'crm@company.com', role: 'PROJECT', url_avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=CRM', description: 'Hệ thống quản lý khách hàng doanh nghiệp' },
  { id: '14', user_name: 'Dự án E-Commerce Platform', email: 'ecom@company.com', role: 'PROJECT', url_avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=Ecom', description: 'Nền tảng thương mại điện tử B2B' },
  { id: '15', user_name: 'Dự án HR Management', email: 'hrm@company.com', role: 'PROJECT', url_avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=HRM', description: 'Hệ thống quản lý nhân sự' },
  { id: '16', user_name: 'Dự án Data Analytics', email: 'data@company.com', role: 'PROJECT', url_avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=Data', description: 'Nền tảng phân tích dữ liệu' },
  { id: '17', user_name: 'Dự án Mobile Banking', email: 'banking@company.com', role: 'PROJECT', url_avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=Banking', description: 'Ứng dụng ngân hàng di động' },
]

// Categories data - 6 main categories, Star Performer has 3 sub-categories
export const categories = [
  {
    id: '1',
    name: 'Star Performer',
    description: 'Nhân viên Xuất sắc - Dành cho PM, BA, DEV có hiệu suất và chất lượng công việc vượt trội',
    icon: '🌟',
    type: 'individual',
    role_filter: ['PM', 'BA', 'DEV'],
    sort_order: 1,
    // Sub-categories for Star Performer
    sub_categories: [
      { id: '1-pm', name: 'PM', label: 'Project Manager', role: 'PM' },
      { id: '1-ba', name: 'BA', label: 'Business Analyst', role: 'BA' },
      { id: '1-dev', name: 'DEV', label: 'Developer', role: 'DEV' }
    ]
  },
  {
    id: '2',
    name: 'The Unsung Hero',
    description: 'Người hùng Thầm lặng - Dành cho nhân tố cống hiến âm thầm, tận tụy hỗ trợ team và tập thể phòng',
    icon: '🛡️',
    type: 'individual',
    role_filter: ['PM', 'BA', 'DEV'],
    sort_order: 2
  },
  {
    id: '3',
    name: 'The Innovator',
    description: 'Tiên phong Đổi mới - Dành cho người có sáng kiến công nghệ/ứng dụng AI hiệu quả và truyền cảm hứng',
    icon: '🚀',
    type: 'individual',
    role_filter: ['PM', 'BA', 'DEV'],
    sort_order: 3
  },
  {
    id: '4',
    name: "People's Choice",
    description: 'Nhân viên được yêu thích - Dành cho người mang lại năng lượng tích cực nhất',
    icon: '❤️',
    type: 'individual',
    role_filter: ['PM', 'BA', 'DEV'],
    sort_order: 4
  },
  {
    id: '5',
    name: 'The Dream Team',
    description: 'Dự án Xuất sắc - Hiệu quả cao, chất lượng tốt, khách hàng hài lòng',
    icon: '💎',
    type: 'project',
    role_filter: ['PROJECT'],
    sort_order: 5
  },
  {
    id: '6',
    name: 'The Challenger',
    description: 'Dự án Thách thức - Vượt khó ngoạn mục, kiên cường trước áp lực',
    icon: '🔥',
    type: 'project',
    role_filter: ['PROJECT'],
    sort_order: 6
  }
]

// Helper function to get nominees for a category or sub-category
export function getNomineesForCategory(category, subCategoryId = null) {
  // If sub-category is specified, filter by that role
  if (subCategoryId && category.sub_categories) {
    const subCat = category.sub_categories.find(s => s.id === subCategoryId)
    if (subCat) {
      return sampleNominees.filter(n => n.role === subCat.role)
    }
  }

  // Otherwise filter by category role_filter
  if (category.role_filter.includes('PROJECT')) {
    return sampleNominees.filter(n => n.role === 'PROJECT')
  }
  return sampleNominees.filter(n => category.role_filter.includes(n.role))
}

// Format currency
export function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0
  }).format(amount)
}

// Format date
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
