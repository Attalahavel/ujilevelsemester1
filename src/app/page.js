"use client"

import { 
  FaBookOpen, FaUsers, FaClock, FaAward, FaArrowRight, FaStar, 
  FaCheckCircle, FaSearch, FaBook, FaDownload, FaShieldAlt, 
  FaBell, FaGraduationCap, FaCalendarAlt, FaGlobe, FaMobileAlt, 
  FaChevronRight, FaBars, FaTimes, FaSchool, FaFileAlt, 
  FaBrain, FaCalculator, FaPalette, FaMusic, FaFlask, FaHistory, 
  FaMapMarkerAlt, FaHome, FaInfoCircle, FaPhone, FaEnvelope, 
  FaFacebook, FaTwitter, FaInstagram, FaYoutube 
} from 'react-icons/fa'
import { useState, useEffect } from 'react'

export default function LandingPage() {
  const [email, setEmail] = useState('')
  const [activeTab, setActiveTab] = useState('semua')
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    fetchBooks()
  }, [])

  const fetchBooks = async () => {
    try {
      const response = await fetch('/api/books?limit=4')
      const data = await response.json()
      if (Array.isArray(data)) {
        setBooks(data.slice(0, 4)) // Get only first 4 books for homepage
      }
    } catch (error) {
      console.error('Error fetching books:', error)
    } finally {
      setLoading(false)
    }
  }

  const features = [
    {
      icon: <FaBookOpen className="w-6 h-6" />,
      title: "Koleksi Lengkap",
      description: "Buku pelajaran, referensi, dan literatur untuk semua jenjang"
    },
    {
      icon: <FaClock className="w-6 h-6" />,
      title: "Akses 24/7",
      description: "Akses digital kapan saja untuk belajar mandiri"
    },
    {
      icon: <FaUsers className="w-6 h-6" />,
      title: "Komunitas Belajar",
      description: "Forum diskusi siswa dan guru"
    },
    {
      icon: <FaCheckCircle className="w-6 h-6" />,
      title: "Sistem Peminjaman",
      description: "Pinjam buku fisik dengan sistem online"
    }
  ]

  const schoolFeatures = [
    {
      icon: <FaCalendarAlt className="w-6 h-6" />,
      title: "Jadwal Perpustakaan",
      description: "Cek jadwal buka dan kegiatan"
    },
    {
      icon: <FaBell className="w-6 h-6" />,
      title: "Notifikasi",
      description: "Pengingat pengembalian buku"
    },
    {
      icon: <FaDownload className="w-6 h-6" />,
      title: "Materi Digital",
      description: "Download materi pembelajaran"
    },
    {
      icon: <FaShieldAlt className="w-6 h-6" />,
      title: "Konten Edukatif",
      description: "Konten aman dan sesuai kurikulum"
    }
  ]

  const stats = [
    { number: "5,000+", label: "Judul Buku", icon: <FaBook className="w-4 h-4" /> },
    { number: "2,500+", label: "Siswa Aktif", icon: <FaUsers className="w-4 h-4" /> },
    { number: "150+", label: "Guru & Staff", icon: <FaGraduationCap className="w-4 h-4" /> },
    { number: "98%", label: "Kepuasan", icon: <FaStar className="w-4 h-4" /> }
  ]

  const subjects = [
    { name: "Semua", value: "semua", icon: <FaBookOpen className="w-4 h-4" /> },
    { name: "Matematika", value: "matematika", icon: <FaCalculator className="w-4 h-4" /> },
    { name: "IPA", value: "ipa", icon: <FaFlask className="w-4 h-4" /> },
    { name: "IPS", value: "ips", icon: <FaGlobe className="w-4 h-4" /> },
    { name: "Bahasa", value: "bahasa", icon: <FaBook className="w-4 h-4" /> },
    { name: "Seni Budaya", value: "seni", icon: <FaPalette className="w-4 h-4" /> },
    { name: "Sejarah", value: "sejarah", icon: <FaHistory className="w-4 h-4" /> },
    { name: "Teknologi", value: "teknologi", icon: <FaMobileAlt className="w-4 h-4" /> }
  ]

  const popularBooks = [
    {
      title: "Matematika Kelas X",
      author: "Kementerian Pendidikan",
      cover: "bg-gradient-to-br from-blue-500 to-indigo-600",
      rating: 4.8,
      subject: "Matematika",
      grade: "Kelas 10",
      availability: "Tersedia"
    },
    {
      title: "Fisika Dasar",
      author: "Prof. Dr. Surya",
      cover: "bg-gradient-to-br from-green-500 to-emerald-600",
      rating: 4.9,
      subject: "IPA",
      grade: "Kelas 11-12",
      availability: "Dipinjam"
    },
    {
      title: "Sejarah Indonesia",
      author: "Tim Penulis Nasional",
      cover: "bg-gradient-to-br from-amber-500 to-orange-600",
      rating: 4.7,
      subject: "Sejarah",
      grade: "Semua Kelas",
      availability: "Tersedia"
    },
    {
      title: "Teknologi Informasi",
      author: "Dr. Andi Wijaya",
      cover: "bg-gradient-to-br from-purple-500 to-pink-600",
      rating: 4.6,
      subject: "Teknologi",
      grade: "Kelas 12",
      availability: "Tersedia"
    }
  ]

  const testimonials = [
    {
      name: "Budi Santoso",
      role: "Siswa Kelas 12 IPA",
      avatar: "bg-gradient-to-br from-blue-500 to-cyan-400",
      text: "Sangat membantu untuk belajar mandiri dan mencari referensi tugas sekolah.",
      rating: 5
    },
    {
      name: "Ibu Siti Rahayu",
      role: "Guru Matematika",
      avatar: "bg-gradient-to-br from-pink-500 to-rose-400",
      text: "Memudahkan siswa mengakses materi pembelajaran di luar jam sekolah.",
      rating: 5
    },
    {
      name: "Ahmad Fauzi",
      role: "Ketua OSIS",
      avatar: "bg-gradient-to-br from-emerald-500 to-teal-400",
      text: "Forum diskusinya sangat aktif, bisa bertukar pikiran dengan teman sekelas.",
      rating: 5
    }
  ]

  const learningResources = [
    {
      icon: <FaFileAlt className="w-5 h-5" />,
      title: "E-Journal",
      description: "Jurnal penelitian dan artikel edukatif"
    },
    {
      icon: <FaBookOpen className="w-5 h-5" />,
      title: "Buku Digital",
      description: "Buku pelajaran dalam format digital"
    },
    {
      icon: <FaBrain className="w-5 h-5" />,
      title: "Quiz & Latihan",
      description: "Latihan soal dan ujian online"
    },
    {
      icon: <FaGlobe className="w-5 h-5" />,
      title: "Referensi Online",
      description: "Link ke sumber belajar terpercaya"
    }
  ]

  const events = [
    { title: "Lomba Baca Puisi", date: "25 Mar 2024", time: "10.00 WIB" },
    { title: "Bedah Buku", date: "30 Mar 2024", time: "13.00 WIB" },
    { title: "Workshop Literasi", date: "5 Apr 2024", time: "09.00 WIB" },
    { title: "Pameran Buku", date: "12 Apr 2024", time: "08.00-15.00 WIB" }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-emerald-50/30">
      {/* Navigation */}
      <nav className={`fixed w-full top-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg' : 'bg-white/90'
      }`}>
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                <FaSchool className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Perpustakaan</h1>
                <p className="text-xs text-gray-600 font-medium">SMK TARUNA BHAKTI</p>
              </div>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center space-x-8">
              <a href="#home" className="text-gray-600 hover:text-blue-600 font-medium transition">
                <FaHome className="w-4 h-4 inline mr-1" />
                <span>Beranda</span>
              </a>
              <a href="#books" className="text-gray-600 hover:text-blue-600 font-medium transition">
                <FaBook className="w-4 h-4 inline mr-1" />
                <span>Koleksi</span>
              </a>
              <a href="#services" className="text-gray-600 hover:text-blue-600 font-medium transition">
                <FaBook className="w-4 h-4 inline mr-1" />
                <span>Layanan</span>
              </a>
              <a href="#events" className="text-gray-600 hover:text-blue-600 font-medium transition">
                <FaCalendarAlt className="w-4 h-4 inline mr-1" />
                <span>Kegiatan</span>
              </a>
              <a href="#about" className="text-gray-600 hover:text-blue-600 font-medium transition">
                <FaInfoCircle className="w-4 h-4 inline mr-1" />
                <span>Tentang</span>
              </a>
            </div>
            
            <div className="flex items-center space-x-4">
              <a href="/login" className="hidden md:block text-gray-600 hover:text-blue-600 font-medium px-4 py-2 rounded-lg hover:bg-blue-50 transition">
                Masuk
              </a>
              <a 
                href="/dashboard" 
                className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white px-6 py-2.5 rounded-lg hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 hover:-translate-y-0.5 flex items-center space-x-2 group"
              >
                <FaBook className="w-4 h-4" />
                <span className="font-semibold">E-Perpus</span>
              </a>
              
              {/* Mobile Menu Button */}
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition"
              >
                {mobileMenuOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
              </button>
            </div>
          </div>
          
          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 border-t border-gray-100 pt-4 animate-in slide-in-from-top duration-300">
              <div className="flex flex-col space-y-3">
                <a href="#home" className="text-gray-600 hover:text-blue-600 font-medium py-2 px-4 rounded-lg hover:bg-blue-50 transition flex items-center">
                  <FaHome className="w-4 h-4 mr-2" />
                  Beranda
                </a>
                <a href="#books" className="text-gray-600 hover:text-blue-600 font-medium py-2 px-4 rounded-lg hover:bg-blue-50 transition flex items-center">
                  <FaBook className="w-4 h-4 mr-2" />
                  Koleksi
                </a>
                <a href="#services" className="text-gray-600 hover:text-blue-600 font-medium py-2 px-4 rounded-lg hover:bg-blue-50 transition flex items-center">
                  <FaBook className="w-4 h-4 mr-2" />
                  Layanan
                </a>
                <a href="#events" className="text-gray-600 hover:text-blue-600 font-medium py-2 px-4 rounded-lg hover:bg-blue-50 transition flex items-center">
                  <FaCalendarAlt className="w-4 h-4 mr-2" />
                  Kegiatan
                </a>
                <a href="/login" className="text-gray-600 hover:text-blue-600 font-medium py-2 px-4 rounded-lg hover:bg-blue-50 transition">
                  Masuk
                </a>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="pt-28 pb-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full -translate-y-48 translate-x-48 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/5 rounded-full translate-y-48 -translate-x-48 blur-3xl"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="lg:w-1/2">
              <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-emerald-50 px-4 py-2 rounded-full mb-6 border border-blue-100">
                <FaStar className="w-4 h-4 text-blue-500" />
                <span className="text-blue-600 font-semibold text-sm">Perpustakaan Digital Sekolah</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Pusat Belajar dan
                <span className="block bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
                  Literasi Digital
                </span>
              </h1>
              
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Selamat datang di perpustakaan digital SMK TARUNA BHAKTI. 
                Akses ribuan buku pelajaran, referensi, dan materi pembelajaran 
                untuk mendukung kegiatan belajar mengajar.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <a 
                  href="/login" 
                  className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white px-8 py-3 rounded-lg hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 text-center font-semibold flex items-center justify-center space-x-2"
                >
                  <FaBookOpen className="w-5 h-5" />
                  <span>Masuk E-Perpus</span>
                </a>
                <a 
                  href="#books" 
                  className="border-2 border-blue-600 text-blue-600 px-8 py-3 rounded-lg hover:bg-blue-50 transition text-center font-semibold"
                >
                  Jelajahi Koleksi
                </a>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4 mt-12">
                {stats.map((stat, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="p-2 bg-gradient-to-br from-blue-50 to-emerald-50 rounded-lg">
                      <div className="text-blue-500">
                        {stat.icon}
                      </div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="lg:w-1/2">
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Cari Buku</h3>
                    <FaSearch className="w-5 h-5 text-gray-400" />
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Kata Kunci
                      </label>
                      <input 
                        type="text" 
                        placeholder="Judul, penulis, atau ISBN"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Kelas
                        </label>
                        <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                          <option>Semua Kelas</option>
                          <option>Kelas 10</option>
                          <option>Kelas 11</option>
                          <option>Kelas 12</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Mata Pelajaran
                        </label>
                        <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                          <option>Semua Pelajaran</option>
                          <option>Matematika</option>
                          <option>IPA</option>
                          <option>IPS</option>
                          <option>Bahasa</option>
                        </select>
                      </div>
                    </div>
                    
                    <button className="w-full bg-gradient-to-r from-blue-600 to-emerald-500 text-white py-3 rounded-lg hover:shadow-lg transition-all font-semibold mt-4">
                      Cari Buku
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subject Categories */}
      <section className="py-12 bg-gradient-to-r from-blue-50 to-emerald-50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Kategori Mata Pelajaran
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {subjects.map((subject, index) => (
              <button
                key={index}
                onClick={() => setActiveTab(subject.value)}
                className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-300 ${
                  activeTab === subject.value
                    ? 'bg-white shadow-lg border border-blue-200 transform -translate-y-1'
                    : 'bg-white/70 hover:bg-white hover:shadow-md border border-transparent'
                }`}
              >
                <div className={`p-3 rounded-lg mb-2 ${
                  activeTab === subject.value
                    ? 'bg-gradient-to-br from-blue-500 to-emerald-500 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {subject.icon}
                </div>
                <span className={`text-sm font-medium ${
                  activeTab === subject.value ? 'text-blue-600' : 'text-gray-700'
                }`}>
                  {subject.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Books Section */}
      <section id="books" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Koleksi <span className="text-blue-600">Buku Populer</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Buku-buku yang paling sering dipinjam dan direkomendasikan
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading ? (
              // Loading skeleton
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden animate-pulse">
                  <div className="h-48 bg-gray-300"></div>
                  <div className="p-6">
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-3 bg-gray-300 rounded mb-4"></div>
                    <div className="h-8 bg-gray-300 rounded"></div>
                  </div>
                </div>
              ))
            ) : (
              books.map((book, index) => (
                <div 
                  key={index} 
                  className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-500 hover:-translate-y-2 overflow-hidden border border-gray-200 group"
                >
                  <div className="relative h-48">
                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 h-full">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                      <div className="absolute top-4 left-4">
                        <span className="bg-white/90 backdrop-blur-sm text-gray-800 text-xs font-semibold px-3 py-1 rounded-full">
                          {book.kategori_nama || 'Umum'}
                        </span>
                      </div>
                      <div className="absolute bottom-4 left-4">
                        <div className="text-white">
                          <div className="text-xs opacity-90">{book.lokasi || 'Perpustakaan'}</div>
                          <div className={`text-sm font-semibold ${
                            book.tersedia > 0 ? 'text-green-300' : 'text-amber-300'
                          }`}>
                            {book.tersedia > 0 ? 'Tersedia' : 'Habis'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-blue-600 transition">
                      {book.judul || book.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">{book.penulis || book.author}</p>
                    
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-1">
                        <FaStar className="w-4 h-4 text-amber-400" />
                        <span className="text-sm font-semibold">4.5</span>
                      </div>
                      <a href="#" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        Detail <FaArrowRight className="w-3 h-3 inline ml-1" />
                      </a>
                    </div>
                    
                    <button className={`w-full py-2.5 rounded-lg font-medium transition ${
                      book.tersedia > 0
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-gray-100 text-gray-600 cursor-not-allowed'
                    }`}>
                      {book.tersedia > 0 ? 'Pinjam Buku' : 'Sedang Dipinjam'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="text-center mt-12">
            <a 
              href="/catalog" 
              className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-semibold"
            >
              <span>Lihat Katalog Lengkap</span>
              <FaArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="services" className="py-16 bg-gradient-to-b from-white to-blue-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Layanan <span className="text-blue-600">Perpustakaan</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Fasilitas dan layanan yang tersedia untuk mendukung pembelajaran
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="space-y-6">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-50 to-emerald-50 rounded-lg flex items-center justify-center text-blue-600">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg mb-2">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="space-y-6">
              {schoolFeatures.map((feature, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-50 to-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg mb-2">{feature.title}</h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Learning Resources */}
          <div className="bg-gradient-to-r from-blue-600 to-emerald-500 rounded-2xl p-8 md:p-12 text-white">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold mb-3">Sumber Belajar Digital</h3>
              <p className="text-blue-100">Akses berbagai materi pembelajaran online</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {learningResources.map((resource, index) => (
                <div key={index} className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/15 transition">
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                    {resource.icon}
                  </div>
                  <h4 className="font-bold mb-2">{resource.title}</h4>
                  <p className="text-blue-100 text-sm">{resource.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section id="events" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Kegiatan <span className="text-emerald-600">Perpustakaan</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Agenda dan acara literasi yang akan datang
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {events.map((event, index) => (
              <div key={index} className="bg-gradient-to-br from-blue-50 to-emerald-50 rounded-xl p-6 border border-blue-100 hover:shadow-lg transition">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm text-blue-600 font-semibold">{event.date}</div>
                  <FaCalendarAlt className="w-5 h-5 text-emerald-500" />
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{event.title}</h3>
                <div className="flex items-center text-gray-600 text-sm">
                  <FaClock className="w-4 h-4 mr-2" />
                  {event.time}
                </div>
                <button className="mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Info Selengkapnya <FaArrowRight className="w-3 h-3 inline ml-1" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Apa Kata <span className="text-blue-600">Warga Sekolah?</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition">
                <div className="flex items-center space-x-4 mb-6">
                  <div className={`w-14 h-14 ${testimonial.avatar} rounded-full flex items-center justify-center text-white font-bold text-xl`}>
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                    <p className="text-blue-600 text-sm font-medium">{testimonial.role}</p>
                    <div className="flex space-x-1 mt-1">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <FaStar key={i} className="w-4 h-4 text-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  {testimonial.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Access */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-emerald-500 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <FaGraduationCap className="w-12 h-12 mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Akses Cepat Perpustakaan
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
              <a href="/login" className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/15 transition group">
                <FaBookOpen className="w-8 h-8 mx-auto mb-3" />
                <div className="font-semibold">E-Perpus</div>
              </a>
              <a href="/catalog" className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/15 transition group">
                <FaSearch className="w-8 h-8 mx-auto mb-3" />
                <div className="font-semibold">Katalog</div>
              </a>
              <a href="/borrow" className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/15 transition group">
                <FaCheckCircle className="w-8 h-8 mx-auto mb-3" />
                <div className="font-semibold">Peminjaman</div>
              </a>
              <a href="/events" className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/15 transition group">
                <FaCalendarAlt className="w-8 h-8 mx-auto mb-3" />
                <div className="font-semibold">Kalender</div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-12 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-emerald-500 rounded-lg flex items-center justify-center">
                  <FaSchool className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Perpustakaan</h2>
                  <p className="text-sm text-gray-400">SMK TARUNA BHAKTI</p>
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-6">
                Jl. Pekapuran No.111, Depok<br />
                Telp: (021) 345-6789
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition">
                  <FaFacebook className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition">
                  <FaInstagram className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition">
                  <FaTwitter className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition">
                  <FaYoutube className="w-5 h-5" />
                </a>
              </div>
            </div>
            
            <div>
              <h3 className="font-bold text-lg mb-4">Jam Operasional</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex justify-between">
                  <span>Senin - Kamis</span>
                  <span className="text-white">07.00 - 16.00</span>
                </li>
                <li className="flex justify-between">
                  <span>Jumat</span>
                  <span className="text-white">07.00 - 15.00</span>
                </li>
                <li className="flex justify-between">
                  <span>Sabtu</span>
                  <span className="text-white">08.00 - 14.00</span>
                </li>
                <li className="flex justify-between">
                  <span>Minggu</span>
                  <span className="text-red-300">Tutup</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-bold text-lg mb-4">Tautan Cepat</h3>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><a href="/login" className="hover:text-white transition">E-Perpus Login</a></li>
                <li><a href="/catalog" className="hover:text-white transition">Katalog Online</a></li>
                <li><a href="/borrow" className="hover:text-white transition">Peminjaman</a></li>
                <li><a href="/guide" className="hover:text-white transition">Panduan</a></li>
                <li><a href="/rules" className="hover:text-white transition">Tata Tertib</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-bold text-lg mb-4">Kontak</h3>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="flex items-center space-x-2">
                  <FaUsers className="w-4 h-4" />
                  <span>Petugas: Bu Rina (Ext. 123)</span>
                </li>
                <li className="flex items-center space-x-2">
                  <FaBell className="w-4 h-4" />
                  <span>Pengembalian: bukukembali@sman1jkt.sch.id</span>
                </li>
                <li className="flex items-center space-x-2">
                  <FaEnvelope className="w-4 h-4" />
                  <span>Info: perpus@sman1jkt.sch.id</span>
                </li>
                <li className="flex items-center space-x-2">
                  <FaPhone className="w-4 h-4" />
                  <span>(021) 345-6789</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-400 text-sm">
              &copy; {new Date().getFullYear()} Perpustakaan SMK TARUNA BHAKTI. 
              Hak Cipta Dilindungi.
            </p>
            <p className="text-gray-500 text-xs mt-2">
              Bagian dari Program Literasi Sekolah
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}