
import { useEffect, useRef, useState } from 'react';
import product from './products.jsx';
import About from './About.jsx';
import Contact from './contact.jsx';
import Customers from './coustomers.jsx';
import Profile from './profile.jsx';

const navigation = [
  { name: 'Home', href: '#home' },
  { name: 'Products', href: '#products' },
  { name: 'About', href: '#about' },
  { name: 'Contact', href: '#contact' },
  { name: 'Profile', href: '#profile' },
];

function App() {
  const [activePage, setActivePage] = useState('shop');
  const [cartQuantity, setCartQuantity] = useState(0);
  const [lastOrder, setLastOrder] = useState(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderSubmissionError, setOrderSubmissionError] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProductDetailsOpen, setIsProductDetailsOpen] = useState(false);

  const productImageButtonRef = useRef(null);
  const detailsCloseButtonRef = useRef(null);
  const cartTriggerButtonRef = useRef(null);
  const cartCloseButtonRef = useRef(null);
  const skipCartFocusRestoreRef = useRef(false);

  // Product details modal
  useEffect(() => {
    if (!isProductDetailsOpen) {
      return undefined;
    }

    const productImageButton = productImageButtonRef.current;
    detailsCloseButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsProductDetailsOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      productImageButton?.focus();
    };
  }, [isProductDetailsOpen]);

  // Cart modal
  useEffect(() => {
    if (!isCartOpen) {
      return undefined;
    }

    const cartTriggerButton = cartTriggerButtonRef.current;
    cartCloseButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsCartOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);

      if (!skipCartFocusRestoreRef.current) {
        cartTriggerButton?.focus();
      }

      skipCartFocusRestoreRef.current = false;
    };
  }, [isCartOpen]);

  // Submit customer order to MongoDB
  async function submitOrder(customer) {
    setIsSubmittingOrder(true);
    setOrderSubmissionError('');

    try {
      // Convert product price into a number
      const numericPrice = Number(
        String(product.price).replace(/[^\d.]/g, '')
      );

      // Prepare order data
      const orderData = {
        customer: {
          name: customer.name,
          email: customer.email,
          address: customer.address,
          phone: customer.phone,
        },

        product: {
          id: String(product.id ?? ''),
          title: String(product.title ?? ''),
          image: String(product.image ?? ''),
          price: numericPrice,
        },

        quantity: Number(cartQuantity),
      };

      // Check data before sending
      if (
        !orderData.product.id ||
        !orderData.product.title ||
        !Number.isFinite(numericPrice) ||
        numericPrice < 0 ||
        !Number.isSafeInteger(orderData.quantity) ||
        orderData.quantity < 1
      ) {
        throw new Error(
          'Product ID, title, valid price, and quantity are required.'
        );
      }

      // Send order to backend
      const response = await fetch('/api/orders', {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify(orderData),
      });

      const savedOrder = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          savedOrder?.error ||
          'Could not save your order. Please try again.'
        );
      }

      // Correctly read the order returned by server.js
      const order = savedOrder?.order;

      if (!order?.id) {
        throw new Error(
          'The server returned an invalid order response.'
        );
      }

      // Save order in React state
      setLastOrder(order);

      // Clear cart after successful order
      setCartQuantity(0);

      // Open profile page
      setActivePage('profile');

    } catch (error) {
      console.error('Order submission failed:', error);

      setOrderSubmissionError(
        error instanceof Error
          ? error.message
          : 'Could not save your order. Please try again.'
      );

    } finally {
      setIsSubmittingOrder(false);
    }
  }

  return (
    <main className="app">

      {/* Navigation */}
      <nav className="navbar" aria-label="Main navigation">

        <a
          className="brand-logo"
          href="#home"
          aria-label="Channa Spectrum home"
        >
          <img src="/1795357495336.png" alt="Channa Spectrum" />
        </a>

        <ul className="nav-links">
          {navigation.map((item) => (
            <li key={item.name}>
              <a
                href={item.href}
                onClick={(event) => {
                  if (item.name === 'Profile') {
                    event.preventDefault();
                    setActivePage('profile');
                    return;
                  }

                  setActivePage('shop');
                }}
              >
                {item.name}
              </a>
            </li>
          ))}
        </ul>

      </nav>

      {/* Shop page */}
      {activePage === 'shop' && (
        <>

          {/* Hero section */}
          <section className="hero" id="home">
            <div>
              <h1>Channa spectrum</h1>

              <p>
                Immunity food and essential nutrients by nature&apos;s best.
              </p>

              <a className="primary-button" href="#products">
                View products
              </a>
            </div>
          </section>

          {/* Products section */}
          <section
            className="products"
            id="products"
            aria-label="Our products"
          >

            <article className="product-card">

              <button
                ref={productImageButtonRef}
                className="product-image-trigger"
                type="button"
                aria-haspopup="dialog"
                aria-expanded={isProductDetailsOpen}
                aria-label={`View details for ${product.title}`}
                onClick={() => setIsProductDetailsOpen(true)}
              >
                <img
                  className="product-image"
                  src={product.image}
                  alt={`${product.title} fish food`}
                />
              </button>

              <h2 className="product-title">
                {product.title}
              </h2>

              <p className="description">
                {product.description}
              </p>

              <div className="product-actions">

                <span className="price">
                  {product.price}
                </span>

                <button
                  ref={cartTriggerButtonRef}
                  className="button"
                  type="button"
                  onClick={() => {
                    setCartQuantity((current) => current + 1);
                    setIsCartOpen(true);
                  }}
                  aria-label={`Add ${product.title} to cart`}
                >
                  Add to cart
                </button>

              </div>
            </article>

          </section>

          {/* Product details modal */}
          {isProductDetailsOpen && (
            <div
              className="product-modal-backdrop"
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  setIsProductDetailsOpen(false);
                }
              }}
            >

              <section
                className="product-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="product-modal-title"
              >

                <button
                  ref={detailsCloseButtonRef}
                  className="product-modal-close"
                  type="button"
                  aria-label="Close product details"
                  onClick={() => setIsProductDetailsOpen(false)}
                >
                  &times;
                </button>

                <img
                  className="product-modal-image"
                  src={product.image}
                  alt={`${product.title} fish food`}
                />

                <div className="product-modal-content">

                  <h2 id="product-modal-title">
                    {product.title}
                  </h2>

                  <p>{product.description}</p>

                  <p className="price">
                    {product.price}
                  </p>

                  <dl className="product-specifications">

                    <div>
                      <dt>Formula</dt>
                      <dd>{product.Formula}</dd>
                    </div>

                    <div>
                      <dt>Pellet size</dt>
                      <dd>{product.Pelletsize}</dd>
                    </div>

                    <div>
                      <dt>Net weight</dt>
                      <dd>{product.Netweight}</dd>
                    </div>

                    <div>
                      <dt>Key benefits</dt>
                      <dd>{product.Keybenefits}</dd>
                    </div>

                  </dl>

                </div>
              </section>

            </div>
          )}

          {/* Cart modal */}
          {isCartOpen && (
            <div
              className="product-modal-backdrop"
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  setIsCartOpen(false);
                }
              }}
            >

              <section
                className="product-modal cart-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cart-title"
              >

                <button
                  ref={cartCloseButtonRef}
                  className="product-modal-close"
                  type="button"
                  aria-label="Close cart"
                  onClick={() => setIsCartOpen(false)}
                >
                  &times;
                </button>

                <h2 id="cart-title">Your cart</h2>

                {cartQuantity === 0 ? (
                  <p className="cart-empty">
                    Your cart is empty.
                  </p>
                ) : (

                  <div className="cart-item">

                    <img
                      className="cart-item-image"
                      src={product.image}
                      alt=""
                    />

                    <div className="cart-item-details">

                      <h3>{product.title}</h3>

                      <p>{product.price} each</p>

                      <div className="cart-quantity">

                        <button
                          type="button"
                          aria-label="Remove one from cart"
                          onClick={() =>
                            setCartQuantity((current) =>
                              Math.max(0, current - 1)
                            )
                          }
                        >
                          -
                        </button>

                        <span>
                          Quantity: {cartQuantity}
                        </span>

                        <button
                          type="button"
                          aria-label="Add one to cart"
                          onClick={() =>
                            setCartQuantity((current) => current + 1)
                          }
                        >
                          +
                        </button>

                      </div>
                    </div>
                  </div>
                )}

                <button
                  className="button cart-continue"
                  type="button"
                  disabled={cartQuantity === 0}
                  onClick={() => {
                    skipCartFocusRestoreRef.current = true;
                    setIsCartOpen(false);
                    setActivePage('customer');
                  }}
                >
                  Continue to customer details
                </button>

              </section>
            </div>
          )}

          <About />
          <Contact />

        </>
      )}

      {/* Customer details page */}
      {activePage === 'customer' && (

        <Customers
          cartQuantity={cartQuantity}
          onSubmitOrder={submitOrder}
          onBack={() => setActivePage('shop')}
          isSubmitting={isSubmittingOrder}
          errorMessage={orderSubmissionError}
        />

      )}

      {/* Profile page */}
      {activePage === 'profile' && (

        <Profile
          order={lastOrder}
          onBack={() => setActivePage('shop')}
        />

      )}

      {/* Footer */}
      <footer className="footer">
        <p>
          &copy; 2023 Channa Spectrum. All rights reserved.
        </p>
      </footer>

    </main>
  );
}

export default App;
