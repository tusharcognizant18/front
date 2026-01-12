import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';

const productDetails = {
  health: {
    title: 'Health Insurance',
    shortDesc: 'Comprehensive health coverage for you and your family',
    fullDesc: 'Our Health Insurance plans provide comprehensive coverage for hospitalization, outpatient care, diagnostic tests, and preventive health checkups. We offer flexible coverage options to suit your budget and healthcare needs.',
    features: [
      'Cashless hospitalization at 5000+ hospitals',
      'Coverage up to ₹50 lakhs',
      'No waiting period for emergency care',
      'Free annual health checkup',
      'Pre and post-hospitalization expenses covered'
    ]
  },
  life: {
    title: 'Life Insurance',
    shortDesc: 'Secure your family\'s future with our life insurance plans',
    fullDesc: 'Life Insurance plans designed to protect your family\'s financial future. Choose from term life, endowment, or whole life policies with attractive returns and guaranteed payouts.',
    features: [
      'Term coverage up to ₹1 crore',
      'Guaranteed returns and bonuses',
      'Easy claim settlement process',
      'Tax benefits under Section 80C and 10(10D)',
      'Flexible payment options (monthly, quarterly, annual)'
    ]
  },
  motor: {
    title: 'Motor Insurance',
    shortDesc: 'Complete protection for your vehicle against all risks',
    fullDesc: 'Comprehensive motor insurance coverage protecting your vehicle against accidents, theft, vandalism, and natural calamities. Third-party liability coverage as per legal requirements.',
    features: [
      'Comprehensive and third-party coverage',
      'Cashless claim settlement',
      ' 24/7 roadside assistance',
      'Personal accident cover included',
      'Zero depreciation option available'
    ]
  }
};

export default function Home() {
  const productsRef = useRef(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const closeModal = () => {
    setSelectedProduct(null);
  };

  return (
    <div>
      <Header />
      <main>
        {/* HERO SECTION */}
        <section className="bg-gradient-primary text-white py-20">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold mb-6">RiskGuard Insurance Platform</h1>
            <p className="text-xl mb-8 text-blue-100">Intelligent risk assessment and insurance underwriting</p>
            <div className="flex gap-4 justify-center">
              <Link to="/login" className="btn-primary">Get Started</Link>
              <button onClick={scrollToProducts} className="btn-secondary">Learn More</button>
            </div>
          </div>
        </section>

        {/* PRODUCTS SECTION */}
        <section ref={productsRef} className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">Our Products</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { key: 'health', icon: 'health' },
                { key: 'life', icon: 'life' },
                { key: 'motor', icon: 'motor' }
              ].map((item) => {
                const product = productDetails[item.key];
                return (
                  <div key={item.key} className="card hover:shadow-lg transition">
                    <div className="card-body">
                      <svg className="w-14 h-14 mb-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                        {item.icon === 'health' && (
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9h-3V8.5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5V11h-3c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5h3v3c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-3h3c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5z" />
                        )}
                        {item.icon === 'life' && (
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                        )}
                        {item.icon === 'motor' && (
                          <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm11 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM5 11l1.5-4.5h11L19 11H5z" />
                        )}
                      </svg>
                      <h3 className="text-xl font-bold mb-3">{product.title}</h3>
                      <p className="text-gray-600 mb-4 text-sm">{product.shortDesc}</p>
                      <ul className="text-gray-700 text-xs mb-6 space-y-1">
                        <li>✓ {product.features[0]}</li>
                        <li>✓ {product.features[1]}</li>
                        <li>✓ {product.features[2]}</li>
                      </ul>
                      <button 
                        onClick={() => setSelectedProduct(item.key)}
                        className="btn-primary btn-small w-full">
                        Learn More
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* PRODUCT DETAILS MODAL */}
        {selectedProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-8">
                {/* Close Button */}
                <button
                  onClick={closeModal}
                  className="float-right text-2xl text-gray-500 hover:text-gray-700 font-bold"
                >
                  ✕
                </button>

                {/* Product Details */}
                <div className="mt-4">
                  <h2 className="text-3xl font-bold mb-4 text-gray-800">
                    {productDetails[selectedProduct].title}
                  </h2>
                  
                  <p className="text-gray-700 mb-6 text-lg">
                    {productDetails[selectedProduct].fullDesc}
                  </p>

                  <h3 className="text-xl font-bold mb-4 text-gray-800">Key Features:</h3>
                  <ul className="space-y-3 mb-8">
                    {productDetails[selectedProduct].features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="text-green-600 text-xl">✓</span>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Login Button */}
                  <div className="border-t pt-6 flex gap-4">
                    <Link
                      to="/login"
                      className="btn-primary flex-1"
                    >
                      Login to Apply
                    </Link>
                    <button
                      onClick={closeModal}
                      className="btn-secondary flex-1"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
