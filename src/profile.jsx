function Profile({ order, onBack }) {
  return (
    <section className="profile-page" id="profile" aria-labelledby="profile-title">
      <header className="profile-header">
        <p className="profile-eyebrow">Your account</p>
        <h1 id="profile-title">My Profile</h1>
      </header>

      {order ? (
        <div className="profile-content">
          <section className="profile-panel" aria-labelledby="saved-address-title">
            <h2 id="saved-address-title">Saved address</h2>
            <dl className="profile-details">
              <div>
                <dt>Name</dt>
                <dd>{order.customer.name}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{order.customer.email}</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>{order.customer.address}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{order.customer.phone}</dd>
              </div>
            </dl>
          </section>

          <section className="profile-panel" aria-labelledby="order-history-title">
            <h2 id="order-history-title">Your order</h2>
            <article className="profile-order">
              <img src={order.product.image} alt="" />
              <div>
                <h3>{order.product.title}</h3>
                <p>Quantity: {order.quantity}</p>
                <p>{order.product.price} each</p>
              </div>
            </article>
          </section>
        </div>
      ) : (
        <p className="profile-empty">
          You have not submitted an order yet. Your order details will appear here.
        </p>
      )}

      <button className="button profile-back" type="button" onClick={onBack}>
        Back to shop
      </button>
    </section>
  );
}

export default Profile;
