import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductForm from '../components/products/ProductForm';

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products } = useStore();
  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="bg-white rounded-2xl border border-[#E5E2DC] p-10 text-center space-y-3">
        <p className="font-display text-lg font-bold text-[#090909]">Product not found</p>
        <button
          onClick={() => navigate('/products')}
          className="px-4 py-2 rounded-xl bg-[#FF3193] text-white text-xs font-semibold cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  return <ProductForm mode="edit" initialData={product} />;
}
