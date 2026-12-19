import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, ShoppingBag, MessageSquare } from 'lucide-react';
import { apiRequest, formatVND, getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import DrinkOptionModal from '../components/DrinkOptionModal';

export default function DrinkDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [drink, setDrink] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [soSao, setSoSao] = useState(5);
  const [noiDung, setNoiDung] = useState('');
  const [sendingReview, setSendingReview] = useState(false);

  const loadDrink = async () => {
    try {
      const data = await apiRequest(`/menu/${id}`);
      setDrink(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrink();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Bạn cần đăng nhập để gửi đánh giá!', 'error');
      return;
    }
    setSendingReview(true);
    try {
      const res = await apiRequest('/reviews', {
        method: 'POST',
        body: { maMon: Number(id), soSao, noiDung },
      });
      showToast(res.message, 'success');
      setNoiDung('');
      setSoSao(5);
      await loadDrink();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSendingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-[#7D6B94]">
        Đang tải thông tin món...
      </div>
    );
  }

  if (!drink) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <p className="text-[#4B3D60] mb-4">Không tìm thấy món này.</p>
        <Link to="/menu" className="aura-btn-primary">
          Quay lại thực đơn
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <Link
        to="/menu"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#4B3D60] hover:text-[#8E6BBF]"
      >
        <ArrowLeft className="w-4 h-4" /> Quay lại thực đơn
      </Link>

      <div className="aura-card overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="bg-[#F5F0FA] h-80 md:h-auto p-6 flex items-center justify-center">
          <img
            src={getImageUrl(drink.hinhAnh)}
            alt={drink.tenMon}
            className="w-full h-full max-h-96 object-cover rounded-3xl shadow-md"
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#C2B0DC]/40 text-[#231B2E] text-xs font-bold uppercase tracking-wider">
              {drink.tenLoai || 'Aura Signature'}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#231B2E]">
              {drink.tenMon}
            </h1>
            <div className="flex items-center gap-2 text-sm">
              <div className="flex items-center gap-0.5 text-[#E6B800]">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(drink.averageRating) ? 'fill-[#F3DA8A]' : 'text-[#E4D8F2]'
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-[#231B2E]">{drink.averageRating || 'Mới'}</span>
              <span className="text-[#7D6B94]">({drink.reviewCount} đánh giá)</span>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <p className="text-3xl font-extrabold text-[#8E6BBF]">
                {formatVND(drink.isFlashSale ? drink.flashSalePrice : drink.gia)}
              </p>
              {drink.isFlashSale && (
                <>
                  <span className="text-base text-[#9A8EAD] line-through">
                    {formatVND(drink.gia)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-xs font-bold">
                    FLASH SALE -30%
                  </span>
                </>
              )}
            </div>
            <p className="text-[#4B3D60] text-sm leading-relaxed">
              {drink.moTa || 'Hương vị pha chế thủ công tươi mới chuẩn vị Aura Cafe.'}
            </p>
          </div>

          <button onClick={() => setShowModal(true)} className="aura-btn-primary py-3.5 text-base">
            <ShoppingBag className="w-5 h-5" /> Tùy chọn Size / Topping &amp; Thêm vào giỏ
          </button>
        </div>
      </div>

      {/* Reviews section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="aura-card p-6 lg:col-span-1 h-fit">
          <h3 className="font-display font-extrabold text-xl text-[#231B2E] mb-3 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#8E6BBF]" /> Viết đánh giá
          </h3>
          {user ? (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#7D6B94] block mb-1.5">Chọn số sao</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} type="button" onClick={() => setSoSao(s)} className="p-1">
                      <Star
                        className={`w-7 h-7 transition ${
                          s <= soSao ? 'fill-[#F3DA8A] text-[#E6B800]' : 'text-[#E4D8F2]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-[#7D6B94] block mb-1.5">
                  Cảm nhận của bạn
                </label>
                <textarea
                  rows={3}
                  value={noiDung}
                  onChange={(e) => setNoiDung(e.target.value)}
                  placeholder="Chia sẻ hương vị món này..."
                  className="aura-input"
                  required
                />
              </div>
              <button type="submit" disabled={sendingReview} className="aura-btn-primary w-full">
                {sendingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
              </button>
            </form>
          ) : (
            <div className="text-sm text-[#4B3D60] space-y-3">
              <p>Đăng nhập để chia sẻ đánh giá của bạn về món này nhé!</p>
              <Link to="/login" className="aura-btn-amber w-full">
                Đăng nhập ngay
              </Link>
            </div>
          )}
        </div>

        <div className="aura-card p-6 lg:col-span-2 space-y-4">
          <h3 className="font-display font-extrabold text-xl text-[#231B2E]">
            Đánh giá từ khách hàng ({drink.reviews?.length || 0})
          </h3>
          {!drink.reviews || drink.reviews.length === 0 ? (
            <p className="text-sm text-[#7D6B94] py-6 text-center">
              Chưa có đánh giá nào. Hãy là người đầu tiên nhận xét món này!
            </p>
          ) : (
            <div className="space-y-4">
              {drink.reviews.map((rv) => (
                <div
                  key={rv.maDG}
                  className="border-b border-[#F1EAF8] pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#231B2E]">{rv.tenDangNhap}</span>
                    <span className="text-xs text-[#9A8EAD]">
                      {new Date(rv.ngayDanhGia).toLocaleString('vi-VN')}
                    </span>
                  </div>
                  <div className="flex gap-0.5 text-[#E6B800] my-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rv.soSao ? 'fill-[#F3DA8A]' : 'text-[#E4D8F2]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#4B3D60]">{rv.noiDung}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <DrinkOptionModal
          drink={drink}
          basePriceOverride={drink.isFlashSale ? drink.flashSalePrice : null}
          onClose={() => setShowModal(false)}
          onConfirm={async (payload) => {
            const res = await addToCart(payload);
            showToast(res.message, 'success');
          }}
        />
      )}
    </div>
  );
}
