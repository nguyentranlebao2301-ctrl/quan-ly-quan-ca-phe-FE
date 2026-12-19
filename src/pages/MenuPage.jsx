import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Star, Flame, Sparkles, Plus, SlidersHorizontal, Utensils, X } from 'lucide-react';
import { apiRequest, formatVND, getImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import DrinkOptionModal from '../components/DrinkOptionModal';

const CARD_TINTS = ['#F5F0FA', '#F2F8EA', '#FEF9E7', '#FDF0F4'];

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeTable, selectTable, addToCart } = useCart();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [personalizedRecs, setPersonalizedRecs] = useState([]);
  const [flashSale, setFlashSale] = useState(null);
  const [countdown, setCountdown] = useState('');

  const [keyword, setKeyword] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [sortOrder, setSortOrder] = useState('name');
  const [loading, setLoading] = useState(true);

  const [modalDrink, setModalDrink] = useState(null);
  const [modalPriceOverride, setModalPriceOverride] = useState(null);

  useEffect(() => {
    const paramBan = searchParams.get('maBan');
    if (paramBan !== null) selectTable(Number(paramBan) || 0);
  }, [searchParams, selectTable]);

  useEffect(() => {
    apiRequest('/menu/categories')
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (selectedCat) params.set('maLoai', selectedCat);
    if (sortOrder) params.set('sortOrder', sortOrder);

    apiRequest(`/menu?${params.toString()}`)
      .then((data) => {
        setItems(data.items || []);
        setFeatured(data.featured || []);
        setPersonalizedRecs(data.personalizedRecs || []);
        setFlashSale(data.flashSale || null);
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [keyword, selectedCat, sortOrder, showToast]);

  useEffect(() => {
    if (!flashSale?.endsAt) return;
    const tick = () => {
      const diff = Math.max(0, new Date(flashSale.endsAt).getTime() - Date.now());
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setCountdown(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [flashSale]);

  const openDrinkModal = (drink, priceOverride = null) => {
    setModalDrink(drink);
    setModalPriceOverride(priceOverride);
  };

  const handleConfirmAdd = async (payload) => {
    try {
      const res = await addToCart(payload);
      showToast(res.message || 'Đã thêm vào giỏ hàng!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const clearTableMode = () => {
    selectTable(0);
    searchParams.delete('maBan');
    setSearchParams(searchParams);
  };

  return (
    <div className="bg-[#FAF8FC]">
      {/* Blendy Pastel Banner */}
      <div className="bg-[#C2B0DC] text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none font-poppins font-bold text-white/15 text-[110px] sm:text-[180px] leading-none tracking-tight absolute inset-x-0 top-1/2 -translate-y-1/2 text-center whitespace-nowrap"
        >
          Aura Menu
        </div>
        <div className="max-w-7xl mx-auto px-4 py-12 relative z-10 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] blendy-ui-text opacity-95">
            Real Fruit &amp; Signature Coffee
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold mt-1 blendy-ui-text">
            Thực Đơn Aura Cafe
          </h1>
          <p className="text-sm text-white/95 max-w-xl mx-auto mt-2 blendy-ui-text">
            Tùy chọn Size S/M/L, mức Đường/Đá và Topping yêu thích cho từng ly đồ uống tươi mới.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Active POS table banner */}
        {activeTable > 0 && (
          <div className="rounded-3xl bg-[#F3DA8A]/50 border border-[#E5C255] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[#231B2E] font-semibold text-sm">
              <Utensils className="w-5 h-5 text-[#231B2E]" />
              <span>
                Đang chọn món cho <strong>Bàn #{activeTable}</strong> (Tại quán)
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/cart" className="aura-btn-primary py-1.5 px-4 text-xs">
                Xem Bill Bàn #{activeTable}
              </Link>
              <button
                onClick={clearTableMode}
                className="text-xs font-bold text-[#231B2E] hover:underline flex items-center gap-1"
              >
                <X className="w-4 h-4" /> Đổi sang Mang đi / Giao hàng
              </button>
            </div>
          </div>
        )}

        {/* Flash Sale Banner */}
        {flashSale?.item && (
          <div className="rounded-[2rem] bg-gradient-to-r from-[#F2AFC0] via-[#E5A7CC] to-[#C2B0DC] text-white p-5 sm:p-6 shadow-[0_14px_36px_rgba(142,107,191,0.22)] flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <img
                src={getImageUrl(flashSale.item.hinhAnh)}
                alt={flashSale.item.tenMon}
                className="w-20 h-20 rounded-2xl object-cover border-4 border-white/80 shrink-0 shadow-md"
              />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-white text-[#231B2E] text-xs font-extrabold">
                    <Flame className="w-3.5 h-3.5 text-rose-500" /> FLASH SALE -30%
                  </span>
                  <span className="text-xs font-mono bg-white/25 backdrop-blur-sm px-2.5 py-0.5 rounded-full text-white font-bold">
                    Còn lại: {countdown}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-extrabold mt-1 blendy-ui-text">
                  {flashSale.item.tenMon}
                </h2>
                <div className="flex items-center gap-2.5">
                  <span className="text-xl font-extrabold blendy-ui-text">
                    {formatVND(flashSale.salePrice)}
                  </span>
                  <span className="text-xs text-white/80 line-through">
                    {formatVND(flashSale.item.gia)}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => openDrinkModal(flashSale.item, flashSale.salePrice)}
              className="rounded-full bg-white text-[#231B2E] px-6 py-3 text-xs font-extrabold uppercase tracking-wider shadow-md hover:scale-105 transition shrink-0 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Đặt giá Flash Sale
            </button>
          </div>
        )}

        {/* Personalized recommendations */}
        {personalizedRecs.length > 0 && (
          <div>
            <h3 className="font-display text-xl font-extrabold text-[#231B2E] flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-[#8E6BBF]" /> Dành riêng cho bạn
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {personalizedRecs.map((item) => (
                <div key={item.maMon} className="aura-card p-3 flex items-center gap-3.5">
                  <img
                    src={getImageUrl(item.hinhAnh)}
                    alt={item.tenMon}
                    className="w-16 h-16 rounded-2xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/menu/${item.maMon}`}
                      className="font-bold text-sm text-[#231B2E] truncate block hover:text-[#8E6BBF]"
                    >
                      {item.tenMon}
                    </Link>
                    <p className="text-xs font-bold text-[#8E6BBF]">{formatVND(item.gia)}</p>
                  </div>
                  <button
                    onClick={() => openDrinkModal(item)}
                    className="w-9 h-9 rounded-full bg-[#231B2E] text-white flex items-center justify-center hover:bg-[#C2B0DC] hover:text-[#231B2E] transition shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filter & Search bar */}
        <div className="aura-card p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9A8EAD] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm kiếm cà phê, trà đào, matcha..."
              className="aura-input pl-10"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedCat('')}
              className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 transition ${
                selectedCat === ''
                  ? 'bg-[#231B2E] text-white'
                  : 'bg-[#F5F0FA] text-[#4B3D60] hover:bg-[#C2B0DC]/40'
              }`}
            >
              Tất cả
            </button>
            {categories.map((cat) => (
              <button
                key={cat.maLoai}
                onClick={() => setSelectedCat(String(cat.maLoai))}
                className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 transition ${
                  selectedCat === String(cat.maLoai)
                    ? 'bg-[#231B2E] text-white'
                    : 'bg-[#F5F0FA] text-[#4B3D60] hover:bg-[#C2B0DC]/40'
                }`}
              >
                {cat.tenLoai}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-[#7D6B94]" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="aura-input py-2 text-xs font-semibold w-auto"
            >
              <option value="name">Tên A – Z</option>
              <option value="bestseller">Bán chạy nhất</option>
              <option value="rating">Đánh giá cao</option>
              <option value="price_asc">Giá thấp → cao</option>
              <option value="price_desc">Giá cao → thấp</option>
            </select>
          </div>
        </div>

        {/* Menu Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aura-card h-80 animate-pulse bg-[#F4EFFA]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="aura-card p-12 text-center text-[#7D6B94]">
            Không tìm thấy món nào phù hợp với từ khóa "{keyword}".
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item, idx) => {
              const isFlash = flashSale?.item?.maMon === item.maMon;
              const displayPrice = isFlash ? flashSale.salePrice : item.gia;

              return (
                <div key={item.maMon} className="aura-card p-3 flex flex-col group">
                  <Link
                    to={`/menu/${item.maMon}`}
                    className="relative h-52 rounded-2xl block overflow-hidden"
                    style={{ backgroundColor: CARD_TINTS[idx % CARD_TINTS.length] }}
                  >
                    <img
                      src={getImageUrl(item.hinhAnh)}
                      alt={item.tenMon}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    {isFlash && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-rose-500 text-white text-[11px] font-bold shadow">
                        -30%
                      </span>
                    )}
                    {item.averageRating > 0 && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-[#231B2E] text-xs font-bold flex items-center gap-1 shadow-sm">
                        <Star className="w-3.5 h-3.5 fill-[#F3DA8A] text-[#E6B800]" />{' '}
                        {item.averageRating}
                      </span>
                    )}
                  </Link>

                  <div className="p-2.5 pt-4 flex-1 flex flex-col">
                    <span className="text-[11px] uppercase tracking-widest font-bold text-[#8E6BBF]">
                      {item.tenLoai}
                    </span>
                    <Link
                      to={`/menu/${item.maMon}`}
                      className="font-bold text-[#231B2E] text-base mt-0.5 hover:text-[#8E6BBF] transition"
                    >
                      {item.tenMon}
                    </Link>
                    <p className="text-xs text-[#7D6B94] line-clamp-2 mt-1 flex-1">{item.moTa}</p>

                    <div className="mt-4 pt-3 border-t border-[#F1EAF8] flex items-center justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-[#231B2E] text-base">
                          {formatVND(displayPrice)}
                        </div>
                        {isFlash && (
                          <div className="text-[11px] text-[#9A8EAD] line-through">
                            {formatVND(item.gia)}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => openDrinkModal(item, isFlash ? flashSale.salePrice : null)}
                        className="aura-btn-primary px-3.5 py-2 text-xs"
                      >
                        <Plus className="w-4 h-4" /> Chọn món
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Top featured strip */}
        {featured.length > 0 && !keyword && !selectedCat && (
          <div className="pt-4">
            <h3 className="font-display text-xl font-extrabold text-[#231B2E] mb-3">Top Nổi Bật</h3>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {featured.map((f) => (
                <Link
                  key={f.maMon}
                  to={`/menu/${f.maMon}`}
                  className="shrink-0 aura-card px-4 py-2.5 flex items-center gap-3 hover:border-[#C2B0DC]"
                >
                  <img
                    src={getImageUrl(f.hinhAnh)}
                    alt={f.tenMon}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <div className="text-xs font-bold text-[#231B2E]">{f.tenMon}</div>
                    <div className="text-[11px] text-[#8E6BBF] font-semibold">
                      {formatVND(f.gia)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      <DrinkOptionModal
        drink={modalDrink}
        basePriceOverride={modalPriceOverride}
        onClose={() => setModalDrink(null)}
        onConfirm={handleConfirmAdd}
      />
    </div>
  );
}
