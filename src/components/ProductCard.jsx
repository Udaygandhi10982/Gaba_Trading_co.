import { useState } from 'react';
import { ShoppingCart, Minus, Plus, Package } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { navigate } from '../utils/navigation';
import { getProductSlug } from '../data/products';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  
  // Default size, shape & packet options
  const sizeOptions = product.sizes && product.sizes.length > 0 ? product.sizes : [];
  const [selectedSize, setSelectedSize] = useState(sizeOptions[0] || null);

  const shapeOptions = product.shapes && product.shapes.length > 0 ? product.shapes : [];
  const [selectedShape, setSelectedShape] = useState(shapeOptions[0] || null);

  const packetOptions = product.packetSizes && product.packetSizes.length > 0 
    ? product.packetSizes 
    : [product.unit || 'Standard Pack'];
  const [selectedPacket, setSelectedPacket] = useState(packetOptions[0]);

  const handleAdd = () => {
    addItem(product, qty, selectedPacket, selectedSize, selectedShape);
    setAdded(true);
    setQty(1);
    setTimeout(() => setAdded(false), 1500);
  };

  const decQty = () => setQty(q => Math.max(1, q - 1));
  const incQty = () => setQty(q => q + 1);

  const handleCardClick = () => {
    const slug = getProductSlug(product);
    navigate(`/products/${slug}`);
  };

  const activeVariant = selectedSize && product.variantDetails ? product.variantDetails[selectedSize] : null;
  const displayImage = (activeVariant && activeVariant.image) || product.image;
  const displayBrand = (activeVariant && activeVariant.brand) || product.brand;
  const hasVariantWeights = Boolean(
    product.variantDetails && Object.values(product.variantDetails).some((v) => v && v.weight)
  );
  const displayWeight = activeVariant && activeVariant.weight;

  // Compute discount percentage if originalPrice exists
  const discountPct =
    product.originalPrice && product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col group">
      {/* Image Container with GTC Code Badge on Bottom-Right */}
      <div
        onClick={handleCardClick}
        className="relative h-48 bg-gray-50 overflow-hidden cursor-pointer flex items-center justify-center p-2"
      >
        <img
          src={displayImage}
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-sm"
          loading="lazy"
          onError={(e) => {
            e.target.src = `https://via.placeholder.com/400x300/071421/F59E0B?text=${encodeURIComponent(product.code || product.name)}`;
          }}
        />

        {/* Bottom-Right GTC Product Code Badge */}
        {product.code && (
          <span className="absolute bottom-2 right-2 bg-[#071421]/90 backdrop-blur-md text-[#FF7A00] border border-[#FF7A00]/40 text-[10px] font-mono font-black px-2 py-0.5 rounded-md shadow-md tracking-wider">
            {product.code}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-3.5 flex flex-col flex-1">
        <div onClick={handleCardClick} className="cursor-pointer flex flex-col mb-3">
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[#FF7A00] text-[10px] font-black uppercase tracking-wider truncate">
              {product.category}
            </span>
            {product.code && (
              <span className="text-gray-400 text-[10px] font-mono font-bold shrink-0">
                {product.code}
              </span>
            )}
          </div>

          <h3 className="font-black text-[#111827] text-sm leading-tight mb-1 line-clamp-2 hover:text-[#FF7A00] transition-colors">
            {product.name}
          </h3>

          {displayBrand && (
            <span className="inline-block self-start bg-[#071421]/5 text-[#071421] border border-gray-200 text-[10px] font-extrabold px-2 py-0.5 rounded mb-1.5 tracking-wide">
              Brand: {displayBrand}
            </span>
          )}

          <p className="text-gray-500 text-xs line-clamp-2 mb-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Interactive Size, Shape & Packaging Selection Chips (Amazon / Flipkart Style S/M/L Options) */}
        {(sizeOptions.length > 0 || shapeOptions.length > 0 || packetOptions.length > 0) && (
          <div className="mb-3 pt-2 border-t border-gray-100 flex flex-col gap-2">
            
            {/* Size Options */}
            {sizeOptions.length > 0 && (
              <div>
                <div className="flex items-center gap-1 mb-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    {product.variantLabel || 'Size'}:
                  </span>
                  {selectedSize && (
                    <span className="text-[10px] font-extrabold text-[#071421] truncate">{selectedSize}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {sizeOptions.map((sz) => {
                    const isSelected = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSize(sz);
                        }}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#071421] text-[#FF7A00] border-[#071421] shadow-sm'
                            : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400 hover:bg-white'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
                {hasVariantWeights && (
                  <div className="mt-1.5 flex items-center justify-between bg-gray-50 border border-gray-200 rounded-md px-2 py-1">
                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      Weight:
                    </span>
                    <span className="text-[10px] font-extrabold text-[#071421]">
                      {displayWeight || 'Not Specified'}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Packaging Options */}
            {shapeOptions.length > 0 && (
              <div>
                <div className="flex items-center gap-1 mb-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    Shape:
                  </span>
                  {selectedShape && (
                    <span className="text-[10px] font-extrabold text-[#071421] truncate">{selectedShape}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {shapeOptions.map((sh) => {
                    const isSelected = selectedShape === sh;
                    return (
                      <button
                        key={sh}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedShape(sh);
                        }}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#071421] text-[#FF7A00] border-[#071421] shadow-sm'
                            : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400 hover:bg-white'
                        }`}
                      >
                        {sh}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Packaging Options */}
            {packetOptions.length > 0 && (
              <div>
                <div className="flex items-center gap-1 mb-1">
                  <Package size={10} className="text-gray-400" />
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    Packing:
                  </span>
                  {selectedPacket && (
                    <span className="text-[10px] font-extrabold text-[#071421] truncate">{selectedPacket}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {packetOptions.map((pkt) => {
                    const isSelected = selectedPacket === pkt;
                    return (
                      <button
                        key={pkt}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPacket(pkt);
                        }}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#FF7A00] text-white border-[#FF7A00] shadow-sm'
                            : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-400 hover:bg-white'
                        }`}
                      >
                        {pkt}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          {/* Qty + Add to inquiry cart */}
          <div className="flex items-center gap-2">
            {/* Quantity control */}
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-gray-50">
              <button
                onClick={decQty}
                className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus size={11} />
              </button>
              <span className="w-7 text-center text-xs font-bold text-[#111827]">{qty}</span>
              <button
                onClick={incQty}
                className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition-colors"
                aria-label="Increase quantity"
              >
                <Plus size={11} />
              </button>
            </div>

            {/* Add to cart button */}
            <button
              id={`add-cart-${product.id}`}
              onClick={handleAdd}
              className={`flex-1 py-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer shadow-sm ${
                added
                  ? 'bg-green-600 text-white'
                  : 'bg-[#FF7A00] text-[#071421] hover:bg-[#ff881a] active:scale-95'
              }`}
            >
              <ShoppingCart size={13} />
              {added ? 'Added to List!' : 'Add to Inquiry'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
