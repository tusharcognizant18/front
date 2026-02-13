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
    <div className="bg-white">
      <Header />
      <main>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-16 sm:py-24 md:py-32">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '2s'}}></div>
          </div>
          
          <div className="relative max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
            <div className="text-center">
              <div className="inline-block mb-4 sm:mb-6">
                <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs sm:text-sm font-semibold tracking-wider">Intelligent Insurance Solutions</span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 tracking-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400">Smart Risk Assessment</span>
                <br />
                <span className="text-white">Insurance Platform</span>
              </h1>
              
              <p className="text-lg sm:text-xl text-slate-300 mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed">
                Experience intelligent insurance underwriting with advanced risk analytics and seamless digital processing
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/login" className="px-8 py-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white hover:text-white font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/50 active:scale-95 text-center">
                  Get Started
                </Link>
                <button 
                  onClick={scrollToProducts} 
                  className="px-8 py-3.5 rounded-lg border-2 border-slate-400 hover:border-indigo-400 text-slate-200 hover:text-white font-semibold transition-all duration-200 bg-transparent hover:bg-indigo-600/20"
                >
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* PRODUCTS SECTION */}
        <section ref={productsRef} className="py-16 sm:py-20 md:py-24 bg-white">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">Our Insurance Products</h2>
              <p className="text-lg text-slate-600 max-w-2xl mx-auto">Comprehensive coverage options designed for your needs</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {[
                { key: 'health', icon: 'health' },
                { key: 'life', icon: 'life' },
                { key: 'motor', icon: 'motor' }
              ].map((item) => {
                const product = productDetails[item.key];
                return (
                  <div 
                    key={item.key} 
                    className="group relative bg-white rounded-lg border border-slate-200 overflow-hidden hover:border-slate-300 transition-all duration-300 hover:shadow-lg"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 to-blue-500/0 group-hover:from-indigo-500/5 group-hover:to-blue-500/5 transition-all duration-300"></div>
                    
                    <div className="relative p-6 sm:p-8">
                      <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center mb-4 group-hover:bg-indigo-200 transition-colors duration-300">
                        <svg className="w-6 h-6 text-indigo-600" fill="currentColor" viewBox="0 0 24 24">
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
                      </div>
                      
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">{product.title}</h3>
                      <p className="text-slate-600 text-sm sm:text-base mb-6">{product.shortDesc}</p>
                      
                      <ul className="space-y-2 mb-8">
                        {product.features.slice(0, 3).map((feature, idx) => (
                          <li key={idx} className="text-slate-700 text-xs sm:text-sm flex items-start gap-2">
                            <span className="text-indigo-600 font-bold mt-0.5">✓</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      
                      <button 
                        onClick={() => setSelectedProduct(item.key)}
                        className="w-full px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all duration-200 hover:shadow-md active:scale-95"
                      >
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
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slideInRight">
              <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white p-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold">{productDetails[selectedProduct].title}</h2>
                <button
                  onClick={closeModal}
                  className="text-white hover:text-slate-200 transition-colors p-1 hover:bg-white/20 rounded-lg"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="p-6 sm:p-8">
                <p className="text-slate-700 mb-6 text-base leading-relaxed">
                  {productDetails[selectedProduct].fullDesc}
                </p>

                <h3 className="text-xl font-bold text-slate-900 mb-4">Key Features</h3>
                <ul className="space-y-3 mb-8">
                  {productDetails[selectedProduct].features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="text-indigo-600 font-bold mt-0.5">✓</span>
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row gap-4">
                  <Link
                    to="/login"
                    className="flex-1 px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white hover:text-white font-semibold transition-all duration-200 hover:shadow-md text-center"
                  >
                    Get This Plan
                  </Link>
                  <button
                    onClick={closeModal}
                    className="flex-1 px-6 py-3 rounded-lg border-2 border-slate-300 hover:border-slate-400 text-slate-700 hover:text-slate-900 font-semibold transition-all duration-200"
                  >
                    Close
                  </button>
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
