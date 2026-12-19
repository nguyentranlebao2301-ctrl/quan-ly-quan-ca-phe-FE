import { useState } from 'react';
import { X, Plus, Minus, ShoppingBag } from 'lucide-react';
import { formatVND, getImageUrl } from '../services/api';

const SIZES = [
  { label: 'S', extra: 0 },
  { label: 'M', extra: 5000 },
  { label: 'L', extra: 10000 },
];
const SUGARS = ['100%', '70%', '50%', '30%', 'Không đường'];
const ICES = ['100%', '50%', 'Ít đá', 'Không đá'];
const TOPPINGS = [
  { name: 'Trân châu trắng', price: 10000 },
  { name: 'Thạch cà phê', price: 10000 },
  { name: 'Kem cheese', price: 10000 },
  { name: 'Đào miếng', price: 10000 },
];

export default function DrinkOptionModal({ drink, basePriceOverride, onClose, onConfirm }) {
  const [size, setSize] = useState('M');
  const [duong, setDuong] = useState('100%');
  const [da, setDa] = useState('100%');
  const [selectedToppings, setSelectedToppings] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  if (!drink) return null;

  const basePrice = basePriceOverride ?? Number(drink.gia);
  const sizeExtra = SIZES.find((s) => s.label === size)?.extra || 0;
  const toppingExtra = selectedToppings.length * 10000;
  const unitPrice = basePrice + sizeExtra + toppingExtra;
  const totalPrice = unitPrice * quantity;

  const toggleTopping = (name) => {
    setSelectedToppings((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await onConfirm({
        maMon: drink.maMon,
        price: unitPrice,
        size,
        duong,
        da,
        topping: selectedToppings.join(', '),
        quantity,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#231B2E]/50 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-[2rem] max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#ECE4F6]">
        <div className="relative h-48 bg-[#C2B0DC]">
          <img
            src={getImageUrl(drink.hinhAnh)}
            alt={drink.tenMon}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/85 text-[#231B2E] flex items-center justify-center hover:bg-white shadow"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#231B2E]/85 to-transparent p-5 text-white">
            <h3 className="font-display text-2xl font-extrabold leading-tight">{drink.tenMon}</h3>
            <p className="text-sm text-[#F3DA8A] font-bold">Giá gốc: {formatVND(basePrice)}</p>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-[#7D6B94] block mb-2">
              Chọn Size
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {SIZES.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSize(s.label)}
                  className={`py-2.5 rounded-2xl border text-sm font-bold transition ${
                    size === s.label
                      ? 'bg-[#231B2E] text-white border-[#231B2E]'
                      : 'bg-[#FAF8FC] text-[#231B2E] border-[#E4D8F2] hover:border-[#C2B0DC]'
                  }`}
                >
                  Size {s.label}
                  <span className="block text-[11px] opacity-80 font-medium">
                    {s.extra > 0 ? `+${formatVND(s.extra)}` : 'Chuẩn'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-[#7D6B94] block mb-2">
              Mức Đường
            </label>
            <div className="flex flex-wrap gap-2">
              {SUGARS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDuong(opt)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                    duong === opt
                      ? 'bg-[#C2B0DC] text-[#231B2E] border-[#C2B0DC]'
                      : 'bg-white border-[#E4D8F2] text-[#4B3D60] hover:border-[#C2B0DC]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-[#7D6B94] block mb-2">
              Mức Đá
            </label>
            <div className="flex flex-wrap gap-2">
              {ICES.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDa(opt)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                    da === opt
                      ? 'bg-[#B4D58A] text-[#231B2E] border-[#B4D58A]'
                      : 'bg-white border-[#E4D8F2] text-[#4B3D60] hover:border-[#B4D58A]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-[#7D6B94] block mb-2">
              Thêm Topping (+10.000đ/món)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TOPPINGS.map((t) => {
                const active = selectedToppings.includes(t.name);
                return (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => toggleTopping(t.name)}
                    className={`px-3.5 py-2.5 rounded-2xl border text-left text-xs font-bold transition flex items-center justify-between ${
                      active
                        ? 'bg-[#FDF0F4] border-[#F2AFC0] text-[#231B2E]'
                        : 'bg-white border-[#E4D8F2] text-[#4B3D60] hover:border-[#F2AFC0]'
                    }`}
                  >
                    <span>{t.name}</span>
                    <span className="text-[#8E6BBF]">+10k</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#F1EAF8] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 bg-[#F5F0FA] rounded-full p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-[#C2B0DC]/40"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-bold text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-[#C2B0DC]/40"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="flex-1 aura-btn-primary py-3"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Thêm • {formatVND(totalPrice)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
