function Customers({ cartQuantity, onSubmitOrder, onBack, isSubmitting, errorMessage }) {
 async function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);

  const customer = {
    name: String(formData.get("name")).trim(),
    email: String(formData.get("email")).trim(),
    address: String(formData.get("address")).trim(),
    phone: String(formData.get("phone")).trim(),
  };

 onSubmitOrder({
  name: String(formData.get('name')),
  email: String(formData.get('email')),
  address: String(formData.get('address')),
  phone: String(formData.get('phone')),
});
}

  return (
    <section
      className="customer-section coustomers"
      id="customer-details"
      aria-labelledby="customers-title"
    >
      <form className="customer-form" onSubmit={handleSubmit}>
        <h1 id="customers-title">Save your address and place your order</h1>
        <p>Enter your contact and delivery details to submit your order.</p>
        <div className="customer-fields">
          <label htmlFor="customer-name">Name</label>
          <input type="text" id="customer-name" name="name" autoComplete="name" required />
          <label htmlFor="customer-email">Email</label>
          <input type="email" id="customer-email" name="email" autoComplete="email" required />
          <label htmlFor="customer-address">Address</label>
          <input
            type="text"
            id="customer-address"
            name="address"
            autoComplete="street-address"
            required
          />
          <label htmlFor="customer-phone">Phone</label>
          <input type="tel" id="customer-phone" name="phone" autoComplete="tel" required />
        </div>
        <p className="customer-order-quantity">Items in your order: {cartQuantity}</p>
        <div className="customer-form-actions">
          <button
            className="button"
            type="submit"
            disabled={cartQuantity < 1 || isSubmitting}
          >
            {isSubmitting ? 'Saving order...' : 'Save Address and Submit Order'}
          </button>
          <button className="customer-back-button" type="button" onClick={onBack}>
            Back to shopping
          </button>
        </div>
        {errorMessage && (
          <p className="customer-form-error" role="alert">
            {errorMessage}
          </p>
        )}
      </form>
    </section>
  );
}

export default Customers;
