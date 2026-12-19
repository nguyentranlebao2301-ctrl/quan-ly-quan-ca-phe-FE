import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#231B2E] text-[#D7CDE4] mt-20 relative overflow-hidden">
      {/* Pastel 4-flavour top ribbon */}
      <div className="h-2 w-full grid grid-cols-4">
        <div className="bg-[#C2B0DC]" />
        <div className="bg-[#B4D58A]" />
        <div className="bg-[#F3DA8A]" />
        <div className="bg-[#F2AFC0]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="font-display text-4xl font-extrabold text-white tracking-tight mb-3">
            Aura Cafe
          </div>
          <p className="text-sm text-[#B7A9CB] leading-relaxed">
            Thức uống trái cây tươi mát, cà phê rang mộc và trà đặc sản pha chế mỗi ngày. Đặt tại
            bàn, mang đi hay giao tận nơi mượt mà trong vài chạm.
          </p>
        </div>

        <div>
          <h4 className="text-white font-bold uppercase tracking-widest text-xs mb-4">Khám phá</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/" className="hover:text-[#F2AFC0] transition">
                Trang chủ
              </Link>
            </li>
            <li>
              <Link to="/menu" className="hover:text-[#B4D58A] transition">
                Thực đơn &amp; Flash Sale
              </Link>
            </li>
            <li>
              <Link to="/orders" className="hover:text-[#F3DA8A] transition">
                Lịch sử đơn hàng
              </Link>
            </li>
            <li>
              <Link to="/tracking/latest" className="hover:text-[#C2B0DC] transition">
                Theo dõi giao hàng GPS
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold uppercase tracking-widest text-xs mb-4">Liên hệ</h4>
          <ul className="space-y-2.5 text-sm text-[#B7A9CB]">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#F2AFC0] shrink-0 mt-0.5" />
              <span>123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#B4D58A] shrink-0" />
              <span>1900 6868 (07:00 – 22:30)</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#F3DA8A] shrink-0" />
              <span>hello@auracafe.vn</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold uppercase tracking-widest text-xs mb-4">
            Hạng Thành Viên
          </h4>
          <div className="space-y-2 text-xs text-[#B7A9CB]">
            <p className="flex items-center gap-2 text-[#F3DA8A] font-semibold">
              <Clock className="w-4 h-4" />
              <span>Flash Sale -30% đổi món mỗi giờ</span>
            </p>
            <p>🥈 Hạng Bạc (&gt;1.000 điểm): Giảm 2%</p>
            <p>🥇 Hạng Vàng (&gt;5.000 điểm): Giảm 5%</p>
            <p>💎 Hạng Kim Cương (&gt;15.000 điểm): Giảm 10%</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-[#9182A8]">
        © {new Date().getFullYear()} Aura Cafe — React + Express.js + Socket.IO + Neon PostgreSQL.
      </div>
    </footer>
  );
}
