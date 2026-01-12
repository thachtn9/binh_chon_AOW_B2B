import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { categories as defaultCategories, sampleNominees, formatCurrency, formatDate } from "../lib/supabase";
import { useVote } from "../context/VoteContext";

// Tabs
const TABS = {
  DASHBOARD: "dashboard",
  CATEGORIES: "categories",
  NOMINEES: "nominees",
  SETTINGS: "settings",
  VOTES: "votes",
};

// Role options
const ROLES = ["PM", "BA", "DEV", "PROJECT"];

// Category types
const CATEGORY_TYPES = ["individual", "project"];

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const { totalPrize, totalVotes, voteHistory } = useVote();

  const [activeTab, setActiveTab] = useState(TABS.DASHBOARD);
  const [categories, setCategories] = useState(() => {
    const savedCategories = localStorage.getItem("adminCategories");
    if (savedCategories) {
      try {
        return JSON.parse(savedCategories);
      } catch {
        return defaultCategories;
      }
    }
    return defaultCategories;
  });
  const [nominees, setNominees] = useState(() => {
    const savedNominees = localStorage.getItem("adminNominees");
    if (savedNominees) {
      try {
        return JSON.parse(savedNominees);
      } catch {
        return sampleNominees;
      }
    }
    return sampleNominees;
  });
  const [settings, setSettings] = useState(() => {
    const savedSettings = localStorage.getItem("adminSettings");
    const defaultSettings = {
      voteCost: 10000,
      votingStartDate: "",
      votingEndDate: "",
      allowMultipleVotes: false,
      maxVotesPerUser: 1,
      isVotingEnabled: true,
    };
    if (savedSettings) {
      try {
        return { ...defaultSettings, ...JSON.parse(savedSettings) };
      } catch {
        return defaultSettings;
      }
    }
    return defaultSettings;
  });

  // Modal states
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showNomineeModal, setShowNomineeModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingNominee, setEditingNominee] = useState(null);

  // Form states
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
    icon: "",
    type: "individual",
    role_filter: [],
    sort_order: 0,
  });

  const [nomineeForm, setNomineeForm] = useState({
    user_name: "",
    email: "",
    role: "DEV",
    url_avatar: "",
    description: "",
  });

  // Save data to localStorage
  const saveCategories = (newCategories) => {
    setCategories(newCategories);
    localStorage.setItem("adminCategories", JSON.stringify(newCategories));
  };

  const saveNominees = (newNominees) => {
    setNominees(newNominees);
    localStorage.setItem("adminNominees", JSON.stringify(newNominees));
  };

  const saveSettings = (newSettings) => {
    setSettings(newSettings);
    localStorage.setItem("adminSettings", JSON.stringify(newSettings));
  };

  // Category CRUD
  const openCategoryModal = (category = null) => {
    if (category) {
      setEditingCategory(category);
      setCategoryForm({
        name: category.name,
        description: category.description || "",
        icon: category.icon,
        type: category.type,
        role_filter: category.role_filter || [],
        sort_order: category.sort_order || 0,
      });
    } else {
      setEditingCategory(null);
      setCategoryForm({
        name: "",
        description: "",
        icon: "🏆",
        type: "individual",
        role_filter: [],
        sort_order: categories.length + 1,
      });
    }
    setShowCategoryModal(true);
  };

  const handleSaveCategory = () => {
    if (!categoryForm.name.trim()) {
      alert("Vui lòng nhập tên hạng mục");
      return;
    }

    if (editingCategory) {
      // Update existing
      const updated = categories.map((c) => (c.id === editingCategory.id ? { ...c, ...categoryForm } : c));
      saveCategories(updated);
    } else {
      // Add new
      const newCategory = {
        id: Date.now().toString(),
        ...categoryForm,
      };
      saveCategories([...categories, newCategory]);
    }
    setShowCategoryModal(false);
  };

  const handleDeleteCategory = (categoryId) => {
    if (confirm("Bạn có chắc muốn xóa hạng mục này?")) {
      saveCategories(categories.filter((c) => c.id !== categoryId));
    }
  };

  // Nominee CRUD
  const openNomineeModal = (nominee = null) => {
    if (nominee) {
      setEditingNominee(nominee);
      setNomineeForm({
        user_name: nominee.user_name,
        email: nominee.email,
        role: nominee.role,
        url_avatar: nominee.url_avatar || "",
        description: nominee.description || "",
      });
    } else {
      setEditingNominee(null);
      setNomineeForm({
        user_name: "",
        email: "",
        role: "DEV",
        url_avatar: "",
        description: "",
      });
    }
    setShowNomineeModal(true);
  };

  const handleSaveNominee = () => {
    if (!nomineeForm.user_name.trim() || !nomineeForm.email.trim()) {
      alert("Vui lòng nhập tên và email");
      return;
    }

    // Auto-generate avatar if not provided
    const avatar = nomineeForm.url_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${nomineeForm.user_name}`;

    if (editingNominee) {
      // Update existing
      const updated = nominees.map((n) => (n.id === editingNominee.id ? { ...n, ...nomineeForm, url_avatar: avatar } : n));
      saveNominees(updated);
    } else {
      // Add new
      const newNominee = {
        id: Date.now().toString(),
        ...nomineeForm,
        url_avatar: avatar,
      };
      saveNominees([...nominees, newNominee]);
    }
    setShowNomineeModal(false);
  };

  const handleDeleteNominee = (nomineeId) => {
    if (confirm("Bạn có chắc muốn xóa ứng viên này?")) {
      saveNominees(nominees.filter((n) => n.id !== nomineeId));
    }
  };

  // Handle settings change
  const handleSettingsChange = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    saveSettings(newSettings);
  };

  // Check if user is admin (for demo, everyone can access)
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">🔒 Truy cập bị từ chối</h1>
          <p className="text-gray-600">Vui lòng đăng nhập để truy cập trang quản trị.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-6">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-2xl font-bold">🔧 Trang Quản Trị</h1>
          <p className="text-indigo-200 mt-1">Quản lý hệ thống bình chọn AOW B2B</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex space-x-1 overflow-x-auto py-2">
            {[
              { id: TABS.DASHBOARD, label: "📊 Tổng quan", icon: "📊" },
              { id: TABS.CATEGORIES, label: "📁 Hạng mục", icon: "📁" },
              { id: TABS.NOMINEES, label: "👥 Ứng viên", icon: "👥" },
              { id: TABS.SETTINGS, label: "⚙️ Cài đặt", icon: "⚙️" },
              { id: TABS.VOTES, label: "🗳️ Phiếu bầu", icon: "🗳️" },
            ].map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${activeTab === tab.id ? "bg-indigo-100 text-indigo-700" : "text-gray-600 hover:bg-gray-100"}`}>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Dashboard Tab */}
        {activeTab === TABS.DASHBOARD && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Tổng giải thưởng</p>
                    <p className="text-2xl font-bold text-green-600">{formatCurrency(totalPrize)}</p>
                  </div>
                  <div className="text-4xl">💰</div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Tổng số vote</p>
                    <p className="text-2xl font-bold text-blue-600">{totalVotes}</p>
                  </div>
                  <div className="text-4xl">🗳️</div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Số hạng mục</p>
                    <p className="text-2xl font-bold text-purple-600">{categories.length}</p>
                  </div>
                  <div className="text-4xl">📁</div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Số ứng viên</p>
                    <p className="text-2xl font-bold text-amber-600">{nominees.length}</p>
                  </div>
                  <div className="text-4xl">👥</div>
                </div>
              </div>
            </div>

            {/* Quick Stats by Role */}
            <div className="bg-white rounded-xl p-6 shadow-sm border">
              <h3 className="text-lg font-semibold mb-4">Phân bố ứng viên theo vai trò</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {ROLES.map((role) => {
                  const count = nominees.filter((n) => n.role === role).length;
                  const colors = {
                    PM: "bg-blue-100 text-blue-800",
                    BA: "bg-green-100 text-green-800",
                    DEV: "bg-purple-100 text-purple-800",
                    PROJECT: "bg-amber-100 text-amber-800",
                  };
                  return (
                    <div key={role} className={`rounded-lg p-4 ${colors[role]}`}>
                      <p className="font-bold text-xl">{count}</p>
                      <p className="text-sm opacity-75">{role}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Votes */}
            <div className="bg-white rounded-xl p-6 shadow-sm border">
              <h3 className="text-lg font-semibold mb-4">Lịch sử bình chọn gần đây</h3>
              {voteHistory.length > 0 ? (
                <div className="space-y-3">
                  {voteHistory.slice(0, 5).map((session, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{session.voterEmail}</p>
                        <p className="text-sm text-gray-500">
                          {session.votes?.length || 0} phiếu • {formatDate(session.timestamp)}
                        </p>
                      </div>
                      <span className="text-green-600 font-medium">{formatCurrency(session.totalAmount || 10000)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">Chưa có lượt bình chọn nào</p>
              )}
            </div>
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === TABS.CATEGORIES && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Quản lý hạng mục</h2>
              <button onClick={() => openCategoryModal()} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                ➕ Thêm hạng mục
              </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Icon</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Tên hạng mục</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Mô tả</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Loại</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Role</th>
                    <th className="px-4 py-3 text-center text-sm font-medium text-gray-600">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {categories.map((category) => (
                    <tr key={category.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-2xl">{category.icon}</td>
                      <td className="px-4 py-3 font-medium">{category.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">{category.description}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${category.type === "individual" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"}`}>{category.type === "individual" ? "Cá nhân" : "Dự án"}</span>
                      </td>
                      <td className="px-4 py-3 text-sm">{Array.isArray(category.role_filter) ? category.role_filter.join(", ") : category.role_filter}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-2">
                          <button onClick={() => openCategoryModal(category)} className="text-blue-600 hover:text-blue-800 p-1" title="Sửa">
                            ✏️
                          </button>
                          <button onClick={() => handleDeleteCategory(category.id)} className="text-red-600 hover:text-red-800 p-1" title="Xóa">
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Nominees Tab */}
        {activeTab === TABS.NOMINEES && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Quản lý ứng viên</h2>
              <button onClick={() => openNomineeModal()} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                ➕ Thêm ứng viên
              </button>
            </div>

            {/* Filter by Role */}
            <div className="flex gap-2 flex-wrap">
              {["ALL", ...ROLES].map((role) => (
                <button key={role} className="px-3 py-1 rounded-full text-sm bg-gray-100 hover:bg-gray-200 transition-colors">
                  {role === "ALL" ? "Tất cả" : role}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {nominees.map((nominee) => (
                <div key={nominee.id} className="bg-white rounded-xl p-4 shadow-sm border hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3">
                    <img src={nominee.url_avatar} alt={nominee.user_name} className="w-12 h-12 rounded-full bg-gray-100" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{nominee.user_name}</h3>
                      <p className="text-sm text-gray-500 truncate">{nominee.email}</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${nominee.role === "PM" ? "bg-blue-100 text-blue-800" : nominee.role === "BA" ? "bg-green-100 text-green-800" : nominee.role === "DEV" ? "bg-purple-100 text-purple-800" : "bg-amber-100 text-amber-800"}`}>{nominee.role}</span>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => openNomineeModal(nominee)} className="text-blue-600 hover:text-blue-800 p-1" title="Sửa">
                        ✏️
                      </button>
                      <button onClick={() => handleDeleteNominee(nominee.id)} className="text-red-600 hover:text-red-800 p-1" title="Xóa">
                        🗑️
                      </button>
                    </div>
                  </div>
                  {nominee.description && <p className="mt-2 text-sm text-gray-600 line-clamp-2">{nominee.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === TABS.SETTINGS && (
          <div className="max-w-2xl space-y-6">
            <h2 className="text-xl font-bold">Cài đặt bình chọn</h2>

            <div className="bg-white rounded-xl p-6 shadow-sm border space-y-6">
              {/* Vote Cost */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">💰 Giá mỗi phiếu bầu (VND)</label>
                <input type="number" value={settings.voteCost} onChange={(e) => handleSettingsChange("voteCost", parseInt(e.target.value) || 0)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" step="1000" min="0" />
                <p className="mt-1 text-sm text-gray-500">Hiện tại: {formatCurrency(settings.voteCost)}</p>
              </div>

              {/* Voting Period */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">📅 Ngày bắt đầu</label>
                  <input type="datetime-local" value={settings.votingStartDate} onChange={(e) => handleSettingsChange("votingStartDate", e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">📅 Ngày kết thúc</label>
                  <input type="datetime-local" value={settings.votingEndDate} onChange={(e) => handleSettingsChange("votingEndDate", e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
                </div>
              </div>

              {/* Max Votes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">🔢 Số lần vote tối đa / người</label>
                <input type="number" value={settings.maxVotesPerUser} onChange={(e) => handleSettingsChange("maxVotesPerUser", parseInt(e.target.value) || 1)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" min="1" />
              </div>

              {/* Toggles */}
              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={settings.isVotingEnabled} onChange={(e) => handleSettingsChange("isVotingEnabled", e.target.checked)} className="w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500" />
                  <span className="font-medium">🟢 Cho phép bình chọn</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={settings.allowMultipleVotes} onChange={(e) => handleSettingsChange("allowMultipleVotes", e.target.checked)} className="w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500" />
                  <span className="font-medium">🔄 Cho phép vote nhiều lần</span>
                </label>
              </div>

              {/* Status */}
              <div className="pt-4 border-t">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${settings.isVotingEnabled ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                  <span className={`w-2 h-2 rounded-full ${settings.isVotingEnabled ? "bg-green-500" : "bg-red-500"}`}></span>
                  <span className="font-medium">{settings.isVotingEnabled ? "Đang mở bình chọn" : "Đã đóng bình chọn"}</span>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-50 rounded-xl p-6 border border-red-200">
              <h3 className="text-lg font-semibold text-red-800 mb-4">⚠️ Vùng nguy hiểm</h3>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    if (confirm("Bạn có chắc muốn reset tất cả phiếu bầu?")) {
                      localStorage.removeItem("voteHistory");
                      localStorage.removeItem("totalPrize");
                      localStorage.removeItem("totalVotes");
                      window.location.reload();
                    }
                  }}
                  className="w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                  🗑️ Reset tất cả phiếu bầu
                </button>
                <button
                  onClick={() => {
                    if (confirm("Bạn có chắc muốn reset về dữ liệu mặc định?")) {
                      localStorage.removeItem("adminCategories");
                      localStorage.removeItem("adminNominees");
                      localStorage.removeItem("adminSettings");
                      window.location.reload();
                    }
                  }}
                  className="w-full bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  🔄 Reset về dữ liệu mặc định
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Votes Tab */}
        {activeTab === TABS.VOTES && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Danh sách phiếu bầu</h2>
              <div className="text-sm text-gray-500">Tổng: {voteHistory.length} phiên bình chọn</div>
            </div>

            {voteHistory.length > 0 ? (
              <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Thời gian</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Người vote</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Số phiếu</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Số tiền</th>
                      <th className="px-4 py-3 text-center text-sm font-medium text-gray-600">Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {voteHistory.map((session, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">{formatDate(session.timestamp)}</td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium">{session.voterName || "N/A"}</p>
                            <p className="text-sm text-gray-500">{session.voterEmail}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm">{session.votes?.length || 0} phiếu</td>
                        <td className="px-4 py-3 text-sm font-medium text-green-600">{formatCurrency(session.totalAmount || 10000)}</td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => {
                              alert(JSON.stringify(session.votes, null, 2));
                            }}
                            className="text-indigo-600 hover:text-indigo-800 text-sm"
                          >
                            Xem chi tiết
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-white rounded-xl p-12 shadow-sm border text-center">
                <div className="text-6xl mb-4">🗳️</div>
                <p className="text-gray-500">Chưa có phiếu bầu nào</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <h3 className="text-lg font-bold">{editingCategory ? "✏️ Sửa hạng mục" : "➕ Thêm hạng mục"}</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
                <input type="text" value={categoryForm.icon} onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="🏆" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên hạng mục *</label>
                <input type="text" value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="Star Performer" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <textarea value={categoryForm.description} onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500" rows={3} placeholder="Mô tả hạng mục..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loại</label>
                <select value={categoryForm.type} onChange={(e) => setCategoryForm({ ...categoryForm, type: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                  {CATEGORY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type === "individual" ? "Cá nhân" : "Dự án"}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Role áp dụng</label>
                <div className="flex flex-wrap gap-2">
                  {ROLES.map((role) => (
                    <label key={role} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={categoryForm.role_filter.includes(role)}
                        onChange={(e) => {
                          const newRoles = e.target.checked ? [...categoryForm.role_filter, role] : categoryForm.role_filter.filter((r) => r !== role);
                          setCategoryForm({ ...categoryForm, role_filter: newRoles });
                        }}
                        className="rounded text-indigo-600"
                      />
                      <span>{role}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Thứ tự sắp xếp</label>
                <input type="number" value={categoryForm.sort_order} onChange={(e) => setCategoryForm({ ...categoryForm, sort_order: parseInt(e.target.value) || 0 })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500" min="0" />
              </div>
            </div>
            <div className="p-6 border-t flex justify-end gap-3">
              <button onClick={() => setShowCategoryModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                Hủy
              </button>
              <button onClick={handleSaveCategory} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                {editingCategory ? "Cập nhật" : "Thêm mới"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nominee Modal */}
      {showNomineeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <h3 className="text-lg font-bold">{editingNominee ? "✏️ Sửa ứng viên" : "➕ Thêm ứng viên"}</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tên *</label>
                <input type="text" value={nomineeForm.user_name} onChange={(e) => setNomineeForm({ ...nomineeForm, user_name: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="Nguyễn Văn A" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input type="email" value={nomineeForm.email} onChange={(e) => setNomineeForm({ ...nomineeForm, email: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="email@company.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select value={nomineeForm.role} onChange={(e) => setNomineeForm({ ...nomineeForm, role: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500">
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Avatar URL</label>
                <input type="url" value={nomineeForm.url_avatar} onChange={(e) => setNomineeForm({ ...nomineeForm, url_avatar: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="https://..." />
                <p className="mt-1 text-xs text-gray-500">Để trống để tự động tạo avatar</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <textarea value={nomineeForm.description} onChange={(e) => setNomineeForm({ ...nomineeForm, description: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500" rows={3} placeholder="Mô tả ngắn..." />
              </div>
            </div>
            <div className="p-6 border-t flex justify-end gap-3">
              <button onClick={() => setShowNomineeModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                Hủy
              </button>
              <button onClick={handleSaveNominee} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                {editingNominee ? "Cập nhật" : "Thêm mới"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
