import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Star, Award, Plus, Truck, Sparkles } from 'lucide-react';
import { apiRequest, formatVND, getImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import AuraHeroSlider, { AURA_FLAVOURS } from '../components/AuraHeroSlider';
import DrinkOptionModal from '../components/DrinkOptionModal';

const PASTEL_TINTS = ['#F5F0FA', '#F2F8EA', '#FEF9E7', '#FDF0F4'];

export default function HomePage() {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [activeFlavour, setActiveFlavour] = useState(AURA_FLAVOURS[0]);
  const [featured, setFeatured] = useState([]);
  const [flashSale, setFlashSale] = useState(null);
  const [modalDrink, setModalDrink] = useState(null);
  const [modalPriceOverride, setModalPriceOverride] = useState(null);

  useEffect(() => {
    apiRequest('/menu')
      .then((data) => {
        setFeatured((data.featured || []).slice(0, 4));
        setFlashSale(data.flashSale || null);
      })
      .catch(() => {});
  }, []);

  const handleConfirmAdd = async (payload) => {
    try {
      const res = await addToCart(payload);
      showToast(res.message || 'Đã thêm vào giỏ hàng!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="bg-[#FAF8FC]">
      {/* SECTION 1: FULL-VIEWPORT BLENDY-STYLE FLAVOUR SLIDER HERO */}
      <AuraHeroSlider onFlavourChange={setActiveFlavour} />

      {/* SECTION 2: FLASH SALE BANNER (dynamically tinted by active hero flavour!) */}
      {flashSale?.item && (
        <section className="max-w-7xl mx-auto px-4 pt-14">
          <div
            className="rounded-[2rem] p-6 sm:p-8 shadow-[0_14px_40px_rgba(60,40,80,0.08)] flex flex-col md:flex-row items-center justify-between gap-6 transition-colors duration-700"
            style={{ backgroundColor: activeFlavour.bg }}
          >
            <div className="flex items-center gap-5">
              <img
                src={getImageUrl(flashSale.item.hinhAnh)}
                alt={flashSale.item.tenMon}
                className="w-24 h-24 rounded-3xl object-cover border-4 border-white/80 shadow-lg shrink-0"
              />
              <div className="text-white">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/25 backdrop-blur-sm text-white text-xs font-bold uppercase tracking-wider mb-2">
                  <Flame className="w-3.5 h-3.5" /> Flash Sale Giờ Vàng -30%
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold blendy-ui-text leading-tight">
                  {flashSale.item.tenMon}
                </h2>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-2xl font-extrabold blendy-ui-text">
                    {formatVND(flashSale.salePrice)}
                  </span>
                  <span className="text-sm text-white/80 line-through">
                    {formatVND(flashSale.item.gia)}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                setModalDrink(flashSale.item);
                setModalPriceOverride(flashSale.salePrice);
              }}
              className="rounded-full bg-white text-[#231B2E] px-7 py-3.5 text-sm font-extrabold tracking-wider uppercase shadow-lg hover:scale-105 transition shrink-0 flex items-center gap-2"
            >
              Săn Deal Ngay <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* SECTION 3: BEST SELLERS FROM NEON DB */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#8E6BBF] mb-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Aura Signature Menu
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#231B2E]">
                Món được yêu thích nhất
              </h2>
            </div>
            <Link
              to="/menu"
              className="text-sm font-bold text-[#231B2E] hover:text-[#8E6BBF] flex items-center gap-1.5 tracking-wide"
            >
              XEM TẤT CẢ THỰC ĐƠN <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((item, idx) => (
              <div
                key={item.maMon}
                className="aura-card overflow-hidden group flex flex-col p-3"
              >
                <Link
                  to={`/menu/${item.maMon}`}
                  className="h-52 rounded-2xl overflow-hidden relative block"
                  style={{ backgroundColor: PASTEL_TINTS[idx % PASTEL_TINTS.length] }}
                >
                  <img
                    src={getImageUrl(item.hinhAnh)}
                    alt={item.tenMon}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  {item.averageRating > 0 && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[#231B2E] text-xs font-bold flex items-center gap-1 shadow-sm">
                      <Star className="w-3.5 h-3.5 fill-[#F3DA8A] text-[#E6B800]" />{' '}
                      {item.averageRating}
                    </span>
                  )}
                </Link>
                <div className="p-3 pt-4 flex-1 flex flex-col">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#8E6BBF]">
                    {item.tenLoai}
                  </span>
                  <Link
                    to={`/menu/${item.maMon}`}
                    className="font-bold text-[#231B2E] text-lg mt-0.5 hover:text-[#8E6BBF] transition"
                  >
                    {item.tenMon}
                  </Link>
                  <p className="text-xs text-[#7D6B94] line-clamp-2 mt-1 flex-1">{item.moTa}</p>
                  <div className="mt-4 pt-3 border-t border-[#F1EAF8] flex items-center justify-between">
                    <span className="font-extrabold text-[#231B2E] text-base">
                      {formatVND(item.gia)}
                    </span>
                    <button
                      onClick={() => {
                        setModalDrink(item);
                        setModalPriceOverride(null);
                      }}
                      className="w-9 h-9 rounded-full bg-[#231B2E] text-white flex items-center justify-center hover:bg-[#C2B0DC] hover:text-[#231B2E] transition"
                      aria-label={`Chọn ${item.tenMon}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 4: 4 PASTEL MOOD CARDS (Blendy palette showcase) */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {AURA_FLAVOURS.map((f) => (
            <Link
              key={f.name}
              to="/menu"
              className="rounded-[2rem] p-6 text-white relative overflow-hidden group hover:-translate-y-1 transition-all duration-300 shadow-[0_12px_30px_rgba(60,40,80,0.08)]"
              style={{ backgroundColor: f.bg }}
            >
              <div className="text-xs font-bold uppercase tracking-[0.2em] opacity-90 blendy-ui-text">
                Aura Palette
              </div>
              <div className="font-display text-4xl font-extrabold mt-1 blendy-ui-text">
                {f.name}
              </div>
              <p className="text-sm text-white/95 font-medium mt-1 blendy-ui-text">{f.viLabel}</p>
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-widest mt-6 bg-white/25 backdrop-blur-sm px-3.5 py-1.5 rounded-full">
                Khám phá <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 5: MEMBERSHIP TIERS & GPS DELIVERY CTA */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 text-[#8E6BBF] text-xs font-bold uppercase tracking-[0.2em] mb-2">
            <Award className="w-4 h-4" /> Aura Membership
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#231B2E]">
            Tích Điểm Thăng Hạng — Giảm Tự Động
          </h2>
          <p className="text-[#7D6B94] text-sm mt-2">
            Mỗi 1.000đ chi tiêu tích ngay 1 điểm thưởng. Đổi 1.000 điểm = 10.000đ trực tiếp trên
            hóa đơn!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { name: 'Đồng', range: '0 – 1.000 điểm', perk: 'Tích điểm & Flash Sale', bg: '#F5F0FA', dot: '#C2B0DC' },
            { name: 'Bạc', range: '> 1.000 điểm', perk: 'Giảm tự động 2% mọi đơn', bg: '#F2F8EA', dot: '#B4D58A' },
            { name: 'Vàng', range: '> 5.000 điểm', perk: 'Giảm tự động 5% mọi đơn', bg: '#FEF9E7', dot: '#F3DA8A' },
            { name: 'Kim Cương', range: '> 15.000 điểm', perk: 'Giảm tự động 10% mọi đơn', bg: '#FDF0F4', dot: '#F2AFC0' },
          ].map((tier) => (
            <div
              key={tier.name}
              className="rounded-3xl p-6 text-center border border-[#ECE4F6] transition hover:-translate-y-1"
              style={{ backgroundColor: tier.bg }}
            >
              <div
                className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center text-white shadow-sm"
                style={{ backgroundColor: tier.dot }}
              >
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-display font-extrabold text-xl text-[#231B2E]">
                Hạng {tier.name}
              </h3>
              <p className="text-xs text-[#7D6B94] mt-1">{tier.range}</p>
              <p className="text-sm font-bold text-[#231B2E] mt-3">{tier.perk}</p>
            </div>
          ))}
        </div>

        {/* Delivery GPS CTA */}
        <div className="mt-12 rounded-[2rem] bg-[#231B2E] text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F2AFC0]">
              Giao hàng siêu tốc &amp; Định vị GPS
            </span>
            <h3 className="font-display text-3xl font-extrabold mt-1">
              Đặt tận nơi — Xem shipper di chuyển trực tiếp
            </h3>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/menu" className="aura-btn-amber px-7 py-3.5 text-sm">
              Đặt món ngay <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/tracking/latest"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white hover:text-[#231B2E] transition"
            >
              <Truck className="w-4 h-4" /> Theo dõi GPS
            </Link>
          </div>
        </div>
      </section>

      <DrinkOptionModal
        drink={modalDrink}
        basePriceOverride={modalPriceOverride}
        onClose={() => setModalDrink(null)}
        onConfirm={handleConfirmAdd}
      />
    </div>
  );
}
